// Ruta a pie, pasos y origen según el GPS (spec 04). Funciones puras: las prueba rutas.prueba.ts.
import { AJUSTE_GPS, distancia, FUERA_M, PRECISION_MALA_M, type Grafo, type LatLng, type Tramo } from './campus';
import { infoLugares, type Lugar } from './lugares';

export type Ubicacion = LatLng & { precision: number | null };
export type Aviso = 'sinUbicacion' | 'fueraDelCampus' | 'aproximada' | null;

const VELOCIDAD_M_S = 1.2;
const FACTOR_GRADAS = 2;
const GIRO_GRADOS = 35;
const DESNIVEL_M = 0.5;

// Dijkstra con el largo de cada tramo como costo. ponytail: cola lineal, O(n²); un montículo si la red crece mucho.
export function ruta(g: Grafo, desde: number, hasta: number): number[] | null {
  if (desde === hasta) return [desde];
  const costo = new Map<number, number>([[desde, 0]]);
  const previo = new Map<number, number>();
  const abiertos = new Set([desde]);
  while (abiertos.size) {
    let actual = -1;
    for (const n of abiertos) if (actual < 0 || costo.get(n)! < costo.get(actual)!) actual = n;
    abiertos.delete(actual);
    if (actual === hasta) break;
    for (const { nodo, tramo } of g.vecinos.get(actual) ?? []) {
      const nuevo = costo.get(actual)! + tramo.largo;
      if (nuevo < (costo.get(nodo) ?? Infinity)) {
        costo.set(nodo, nuevo);
        previo.set(nodo, actual);
        abiertos.add(nodo);
      }
    }
  }
  if (!previo.has(hasta)) return null;
  const camino = [hasta];
  while (camino[0] !== desde) camino.unshift(previo.get(camino[0])!);
  return camino;
}

export function nodoMasCercano(g: Grafo, p: LatLng): { nodo: number; distancia: number } {
  let mejor = { nodo: -1, distancia: Infinity };
  for (const n of g.nodos) {
    const d = distancia(n, p);
    if (d < mejor.distancia) mejor = { nodo: n.id, distancia: d };
  }
  return mejor;
}

export function origenRuta(g: Grafo, u: Ubicacion | null): { nodo: number; aviso: Aviso } {
  const principal = () => {
    if (g.principal === null) throw new Error('Falta la entrada principal en campus-caminos.json');
    return g.principal;
  };
  if (!u) return { nodo: principal(), aviso: 'sinUbicacion' };
  const cerca = nodoMasCercano(g, { lat: u.lat + AJUSTE_GPS.dLat, lng: u.lng + AJUSTE_GPS.dLng });
  if (cerca.distancia > FUERA_M) return { nodo: principal(), aviso: 'fueraDelCampus' };
  if (u.precision === null || u.precision > PRECISION_MALA_M) return { nodo: cerca.nodo, aviso: 'aproximada' };
  return { nodo: cerca.nodo, aviso: null };
}

type Segmento = { desde: number; hasta: number; tramo: Tramo; este: number; norte: number };

function segmentos(g: Grafo, camino: number[]): Segmento[] {
  return camino.slice(1).map((hasta, i) => {
    const desde = camino[i];
    const tramo = g.vecinos.get(desde)!.find((v) => v.nodo === hasta)!.tramo;
    const a = g.nodos[desde];
    const b = g.nodos[hasta];
    return {
      desde,
      hasta,
      tramo,
      este: (b.lng - a.lng) * Math.cos((a.lat * Math.PI) / 180),
      norte: b.lat - a.lat,
    };
  });
}

// Grados del giro de a hacia b: positivo a la izquierda, negativo a la derecha.
function giro(a: Segmento, b: Segmento): number {
  const cruz = a.este * b.norte - a.norte * b.este;
  const punto = a.este * b.este + a.norte * b.norte;
  return (Math.atan2(cruz, punto) * 180) / Math.PI;
}

export function pasos(g: Grafo, camino: number[], destino: Lugar): string[] {
  const grupos: Segmento[][] = [];
  for (const s of segmentos(g, camino)) {
    const ultimo = grupos[grupos.length - 1];
    const previo = ultimo?.[ultimo.length - 1];
    const sigue = previo && previo.tramo.tipo === s.tramo.tipo && (s.tramo.tipo !== 'camino' || Math.abs(giro(previo, s)) <= GIRO_GRADOS);
    if (sigue) ultimo.push(s);
    else grupos.push([s]);
  }

  const frases: string[] = [];
  grupos.forEach((grupo, i) => {
    if (i > 0) {
      const anterior = grupos[i - 1];
      const angulo = giro(anterior[anterior.length - 1], grupo[0]);
      if (Math.abs(angulo) > GIRO_GRADOS) frases.push(angulo > 0 ? 'Gira a la izquierda' : 'Gira a la derecha');
    }
    const tipo = grupo[0].tramo.tipo;
    const final = g.nodos[grupo[grupo.length - 1].hasta];
    const inicial = g.nodos[grupo[0].desde];
    const ref = final.referencia;
    if (tipo === 'puente') {
      frases.push('Cruza el puente');
    } else if (tipo === 'camino') {
      const largo = grupo.reduce((s, x) => s + x.tramo.largo, 0);
      const metros = Math.max(10, Math.round(largo / 10) * 10);
      frases.push(ref ? `Camina ${metros} m hasta ${ref}` : `Camina ${metros} m`);
    } else {
      const desnivel = final.alt !== null && inicial.alt !== null ? final.alt - inicial.alt : 0;
      const verbo = desnivel > DESNIVEL_M ? 'Sube' : desnivel < -DESNIVEL_M ? 'Baja' : 'Toma';
      const objeto = tipo === 'gradas' ? 'las gradas' : 'la rampa';
      frases.push(`${verbo} ${objeto}${ref ? ` junto a ${ref}` : ''}`);
    }
  });
  frases.push(infoLugares[destino].llegada);
  return frases;
}

export function minutosAPie(g: Grafo, camino: number[]): number {
  if (camino.length <= 1) return 0;
  const segundos = segmentos(g, camino).reduce(
    (s, { tramo }) => s + (tramo.largo / VELOCIDAD_M_S) * (tramo.tipo === 'gradas' ? FACTOR_GRADAS : 1),
    0,
  );
  return Math.max(1, Math.ceil(segundos / 60));
}
