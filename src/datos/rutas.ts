// Ruta a pie, pasos y origen según el GPS (spec 04). Funciones puras: las prueba rutas.prueba.ts.
import { AJUSTE_GPS, DESNIVEL, distancia, FUERA_M, PRECISION_MALA_M, type Edificio, type Grafo, type LatLng, type Tramo } from './campus';
import { infoLugares, type Lugar } from './lugares';

export type Ubicacion = LatLng & { precision: number | null };
export type Aviso = 'sinUbicacion' | 'fueraDelCampus' | 'aproximada' | null;

const VELOCIDAD_M_S = 1.2;
const FACTOR_GRADAS = 2;
const GIRO_GRADOS = 35;
const SIMPLIFICAR_M = 8; // desvíos menores que esto no son un giro (por debajo del error del GPS)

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

/** El aviso que ve la persona: primero el permiso; con permiso pero sin lectura, que se está buscando. */
export function avisoPantalla(
  permiso: 'sinPedir' | 'negado' | 'activo',
  aviso: Aviso,
): 'pedir' | 'negado' | 'buscando' | Exclude<Aviso, 'sinUbicacion'> {
  if (permiso === 'sinPedir') return 'pedir';
  if (permiso === 'negado') return 'negado';
  return aviso === 'sinUbicacion' ? 'buscando' : aviso;
}

type Segmento = { desde: number; hasta: number; tramo: Tramo };
type Vector = { este: number; norte: number };

function segmentos(g: Grafo, camino: number[]): Segmento[] {
  return camino.slice(1).map((hasta, i) => {
    const desde = camino[i];
    return { desde, hasta, tramo: g.vecinos.get(desde)!.find((v) => v.nodo === hasta)!.tramo };
  });
}

// Metros (este, norte) de un nodo respecto de otro.
function enMetros(g: Grafo, base: number, nodo: number): Vector {
  const a = g.nodos[base];
  const b = g.nodos[nodo];
  return { este: (b.lng - a.lng) * Math.cos((a.lat * Math.PI) / 180) * 111320, norte: (b.lat - a.lat) * 110574 };
}

const entre = (a: Vector, b: Vector): Vector => ({ este: b.este - a.este, norte: b.norte - a.norte });

// Grados del giro de a hacia b: positivo a la izquierda, negativo a la derecha.
function giro(a: Vector, b: Vector): number {
  const cruz = a.este * b.norte - a.norte * b.este;
  const punto = a.este * b.este + a.norte * b.norte;
  return (Math.atan2(cruz, punto) * 180) / Math.PI;
}

// Douglas-Peucker: índices de los puntos que quedan al simplificar la línea con la tolerancia dada.
function simplificar(puntos: Vector[], tolerancia: number, i = 0, j = puntos.length - 1): number[] {
  const a = puntos[i];
  const ab = entre(a, puntos[j]);
  const largo = Math.hypot(ab.este, ab.norte) || 1;
  let lejos = -1;
  let maxima = tolerancia;
  for (let k = i + 1; k < j; k++) {
    const ak = entre(a, puntos[k]);
    const distancia = Math.abs(ab.este * ak.norte - ab.norte * ak.este) / largo;
    if (distancia > maxima) [lejos, maxima] = [k, distancia];
  }
  if (lejos < 0) return [i, j];
  return [...simplificar(puntos, tolerancia, i, lejos), ...simplificar(puntos, tolerancia, lejos, j).slice(1)];
}

// Un trozo de la ruta que se dice en un solo paso.
type Pieza = { tipo: Tramo['tipo']; desde: number; hasta: number; largo: number; entrada: Vector; salida: Vector };

function piezas(g: Grafo, camino: number[]): Pieza[] {
  const grupos: Segmento[][] = [];
  for (const s of segmentos(g, camino)) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo[0].tramo.tipo === s.tramo.tipo) ultimo.push(s);
    else grupos.push([s]);
  }
  const base = camino[0];
  const todas = grupos.flatMap((grupo) => {
    const nodos = [grupo[0].desde, ...grupo.map((s) => s.hasta)];
    const puntos = nodos.map((n) => enMetros(g, base, n));
    const largos = grupo.map((s) => s.tramo.largo);
    // Los senderos zigzaguean: en los caminos, solo cuenta como giro lo que sobrevive a la simplificación.
    const cortes = grupo[0].tramo.tipo === 'camino' ? simplificar(puntos, SIMPLIFICAR_M) : [0, nodos.length - 1];
    return cortes.slice(1).map((fin, k) => {
      const inicio = cortes[k];
      const tramoRecto = entre(puntos[inicio], puntos[fin]);
      const esCamino = grupo[0].tramo.tipo === 'camino';
      return {
        tipo: grupo[0].tramo.tipo,
        desde: nodos[inicio],
        hasta: nodos[fin],
        largo: largos.slice(inicio, fin).reduce((s, x) => s + x, 0),
        entrada: esCamino ? tramoRecto : entre(puntos[0], puntos[1]),
        salida: esCamino ? tramoRecto : entre(puntos[puntos.length - 2], puntos[puntos.length - 1]),
      };
    });
  });
  // Dos trozos de camino seguidos sin un giro entre ellos se dicen en un solo paso.
  const unidas: Pieza[] = [];
  for (const p of todas) {
    const previa = unidas[unidas.length - 1];
    if (previa?.tipo === 'camino' && p.tipo === 'camino' && Math.abs(giro(previa.salida, p.entrada)) <= GIRO_GRADOS) {
      unidas[unidas.length - 1] = { ...previa, hasta: p.hasta, largo: previa.largo + p.largo, salida: p.salida };
    } else {
      unidas.push(p);
    }
  }
  return unidas;
}

export function pasos(g: Grafo, camino: number[], destino: Lugar): string[] {
  const frases: string[] = [];
  piezas(g, camino).forEach((pieza, i, todas) => {
    if (i > 0) {
      const angulo = giro(todas[i - 1].salida, pieza.entrada);
      if (Math.abs(angulo) > GIRO_GRADOS) frases.push(angulo > 0 ? 'Gira a la izquierda' : 'Gira a la derecha');
    }
    const { tipo } = pieza;
    const final = g.nodos[pieza.hasta];
    const inicial = g.nodos[pieza.desde];
    const ref = final.referencia;
    if (tipo === 'puente') {
      frases.push('Cruza el puente');
    } else if (tipo === 'camino') {
      const metros = Math.max(10, Math.round(pieza.largo / 10) * 10);
      frases.push(ref ? `Camina ${metros} m hasta ${ref}` : `Camina ${metros} m`);
    } else {
      const desnivel = final.alt - inicial.alt;
      const verbo = desnivel > DESNIVEL ? 'Sube' : desnivel < -DESNIVEL ? 'Baja' : 'Toma';
      const objeto = tipo === 'gradas' ? 'las gradas' : 'la rampa';
      frases.push(`${verbo} ${objeto}${ref ? ` junto a ${ref}` : ''}`);
    }
  });
  frases.push(infoLugares[destino].llegada);
  return frases;
}

/** Una flecha por cada escalera o rampa seguida de la ruta, del inicio al fin en el sentido de la ruta. */
export function flechas(g: Grafo, camino: number[]): { desde: number; hasta: number; sube: boolean }[] {
  const grupos: { desde: number; hasta: number; tipo: string }[] = [];
  for (const s of segmentos(g, camino)) {
    if (s.tramo.tipo !== 'gradas' && s.tramo.tipo !== 'rampa') continue;
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.hasta === s.desde && ultimo.tipo === s.tramo.tipo) ultimo.hasta = s.hasta;
    else grupos.push({ desde: s.desde, hasta: s.hasta, tipo: s.tramo.tipo });
  }
  return grupos.map(({ desde, hasta }) => ({ desde, hasta, sube: g.nodos[hasta].alt > g.nodos[desde].alt }));
}

/** Nivel en que se apoya un edificio: el del nodo de la red más cercano al centro de su contorno. */
export function baseEdificio(e: Edificio, g: Grafo): number {
  const anillo = e.contornos[0]?.exterior ?? [];
  if (anillo.length === 0 || g.nodos.length === 0) return 0;
  const centro = {
    lat: anillo.reduce((s, p) => s + p.lat, 0) / anillo.length,
    lng: anillo.reduce((s, p) => s + p.lng, 0) / anillo.length,
  };
  // El puente pasa por encima: nunca es el suelo de un edificio.
  let [alt, menor] = [0, Infinity];
  for (const n of g.nodos) {
    const d = distancia(n, centro);
    if (d < menor && !(g.vecinos.get(n.id) ?? []).some((v) => v.tramo.tipo === 'puente')) [alt, menor] = [n.alt, d];
  }
  return alt;
}

export function minutosAPie(g: Grafo, camino: number[]): number {
  if (camino.length <= 1) return 0;
  const segundos = segmentos(g, camino).reduce(
    (s, { tramo }) => s + (tramo.largo / VELOCIDAD_M_S) * (tramo.tipo === 'gradas' ? FACTOR_GRADAS : 1),
    0,
  );
  return Math.max(1, Math.ceil(segundos / 60));
}
