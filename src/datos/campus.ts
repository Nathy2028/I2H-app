// Datos fijos del campus para el mapa (spec 04): edificios de OpenStreetMap y la red de caminos dibujada
// a mano en geojson.io. Los GeoJSON van en [lng, lat]; aquí todo es { lat, lng }.
import datosCaminos from './campus-caminos.json';
import datosEdificios from './campus-edificios.json';
import { esLugar, type Lugar } from './lugares';

export type LatLng = { lat: number; lng: number };
export type TipoTramo = 'camino' | 'gradas' | 'rampa' | 'puente';
export type Marca = { tipo: 'escalera' | 'rampa' | null; direccion: number | null };
// alt es el nivel (0 = entrada principal). fijo: el nivel vino de una marca, una línea, un lugar o el puente;
// si no, se interpoló entre los vecinos.
export type Nodo = LatLng & { id: number; alt: number; fijo: boolean; marca: Marca | null; referencia: string | null };
export type Tramo = { desde: number; hasta: number; tipo: TipoTramo; largo: number };
export type Grafo = {
  nodos: Nodo[];
  tramos: Tramo[];
  vecinos: Map<number, { nodo: number; tramo: Tramo }[]>;
  entradas: Partial<Record<Lugar, number>>;
  principal: number | null;
  problemas: string[]; // marcas que no se pudieron ubicar sobre un camino
};
export type Edificio = {
  id: string;
  nombre: string | null;
  altura: number;
  contornos: { exterior: LatLng[]; huecos: LatLng[][] }[];
};

export const UNION_M = 0.5; // dos vértices a menos de esto son el mismo nodo
// Un extremo suelto de línea se pega al vértice de otra línea a menos de esto. Los vértices intermedios nunca se
// pegan: arriba y abajo de una escalera en zigzag quedan a menos de 2 m en planta y no deben unirse.
export const EXTREMO_M = 3;
export const MARCA_M = 3; // una marca de nivel más lejos que esto de todo camino es un error del dato
export const NIVEL_PUENTE = 3;
export const ALTO_NIVEL_M = 3; // metros por nivel, para dibujar y para la pendiente; se ajusta a ojo
// Un camino sin marca con menos pendiente que esto es caminar, aunque cambie de nivel; con más, es rampa
// (8 %: el máximo de una rampa accesible). Cerca de una marca manda la marca, no la pendiente.
export const PENDIENTE_RAMPA = 0.08;
export const DESNIVEL = 0.01; // menos que esto (en niveles) no es subir ni bajar
export const REFERENCIA_M = 30; // un nodo toma el nombre del edificio con nombre más cercano a menos de esto
export const FUERA_M = 150; // más lejos que esto de la red = fuera del campus
export const PRECISION_MALA_M = 30; // precisión del GPS peor que esto = ubicación aproximada
// Calibración: se ajusta caminando el campus si el punto del GPS se corre siempre hacia el mismo lado.
export const AJUSTE_GPS = { dLat: 0, dLng: 0 };

const M_POR_GRADO_LAT = 110574;
const M_POR_GRADO_LNG = 111320;
const radianes = (grados: number) => (grados * Math.PI) / 180;

export function distancia(a: LatLng, b: LatLng): number {
  const este = (b.lng - a.lng) * Math.cos(radianes((a.lat + b.lat) / 2)) * M_POR_GRADO_LNG;
  const norte = (b.lat - a.lat) * M_POR_GRADO_LAT;
  return Math.hypot(este, norte);
}

// Metros locales para three.js: x hacia el este, z hacia el sur (−z es el norte).
export function aLocal(p: LatLng, origen: LatLng): { x: number; z: number } {
  return {
    x: (p.lng - origen.lng) * Math.cos(radianes(origen.lat)) * M_POR_GRADO_LNG,
    z: -(p.lat - origen.lat) * M_POR_GRADO_LAT,
  };
}

type Posicion = [number, number];
type Rasgo = { properties?: Record<string, unknown> | null; geometry?: { type: string; coordinates: unknown } | null };
const rasgos = (geo: unknown): Rasgo[] => ((geo as { features?: Rasgo[] })?.features ?? []);
const aLatLng = ([lng, lat]: Posicion): LatLng => ({ lat, lng });
// Números y textos numéricos ("-1", como sale a veces de geojson.io); lo demás no es un número.
const numero = (valor: unknown) => {
  const n = typeof valor === 'number' ? valor : typeof valor === 'string' && valor.trim() !== '' ? Number(valor) : NaN;
  return Number.isFinite(n) ? n : null;
};

export function leerEdificios(geo: unknown): Edificio[] {
  return rasgos(geo).flatMap((f) => {
    const g = f.geometry;
    if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) return [];
    const poligonos = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as Posicion[][][];
    return [
      {
        id: String(f.properties?.id),
        nombre: typeof f.properties?.nombre === 'string' ? f.properties.nombre : null,
        altura: numero(f.properties?.altura) ?? 7,
        contornos: poligonos.map(([exterior, ...huecos]) => ({
          exterior: exterior.map(aLatLng),
          huecos: huecos.map((h) => h.map(aLatLng)),
        })),
      },
    ];
  });
}

export function construirGrafo(caminos: unknown, edificios: Edificio[]): Grafo {
  const nodos: Nodo[] = [];
  const tramos: Tramo[] = [];
  const vecinos: Grafo['vecinos'] = new Map();
  const entradas: Grafo['entradas'] = {};
  const problemas: string[] = [];
  let principal: number | null = null;

  // ponytail: O(n²), índice espacial si pasa de ~2000 vértices
  const masCercano = (p: LatLng, sirve: (n: Nodo) => boolean = () => true) => {
    let mejor = -1;
    let menor = Infinity;
    for (const n of nodos) {
      if (!sirve(n)) continue;
      const d = distancia(n, p);
      if (d < menor) [mejor, menor] = [n.id, d];
    }
    return { id: mejor, distancia: menor };
  };
  const fijar = (id: number, alt: number) => Object.assign(nodos[id], { alt, fijo: true });

  const todos = rasgos(caminos);
  const lineas = todos.filter((f) => f.geometry?.type === 'LineString');

  // 1. Vértices: se funden los que están prácticamente en el mismo sitio.
  const lineasDe = new Map<number, Set<number>>();
  const ady = new Map<number, Set<number>>();
  const enLinea = (id: number) => lineasDe.get(id) ?? lineasDe.set(id, new Set()).get(id)!;
  const vecinosDe = (id: number) => ady.get(id) ?? ady.set(id, new Set()).get(id)!;
  const ids = lineas.map((f, li) =>
    (f.geometry!.coordinates as Posicion[]).map(aLatLng).map((p) => {
      const cerca = masCercano(p);
      const id =
        cerca.distancia < UNION_M
          ? cerca.id
          : nodos.push({ ...p, id: nodos.length, alt: 0, fijo: false, marca: null, referencia: null }) - 1;
      enLinea(id).add(li);
      return id;
    }),
  );
  ids.forEach((lista) =>
    lista.slice(1).forEach((b, i) => {
      if (lista[i] === b) return;
      vecinosDe(lista[i]).add(b);
      vecinosDe(b).add(lista[i]);
    }),
  );

  // 2. Extremos sueltos: se pegan al vértice más cercano de otra línea.
  ids.forEach((lista, li) => {
    for (const k of [0, lista.length - 1]) {
      const viejo = lista[k];
      if (vecinosDe(viejo).size !== 1) continue;
      const cerca = masCercano(nodos[viejo], (n) => n.id !== viejo && (lineasDe.get(n.id)?.size ?? 0) > 0 && !enLinea(n.id).has(li));
      if (cerca.distancia >= EXTREMO_M) continue;
      const [unico] = vecinosDe(viejo);
      vecinosDe(unico).delete(viejo);
      vecinosDe(unico).add(cerca.id);
      vecinosDe(cerca.id).add(unico);
      ady.delete(viejo);
      enLinea(viejo).delete(li);
      enLinea(cerca.id).add(li);
      lista[k] = cerca.id;
    }
  });

  // Se descartan los vértices que quedaron sin línea y se renumera.
  const nuevoId = new Map<number, number>();
  const usados = nodos.filter((n) => (lineasDe.get(n.id)?.size ?? 0) > 0);
  usados.forEach((n, i) => nuevoId.set(n.id, i));
  nodos.length = 0;
  usados.forEach((n, i) => nodos.push({ ...n, id: i }));

  // 3. Tramos y niveles de línea: primero todo el puente en su nivel y después las líneas con altura, que mandan
  // sobre eso sin importar el orden del archivo.
  const listas = ids.map((lista) => lista.map((id) => nuevoId.get(id)!));
  const tipos = lineas.map((f) => (['camino', 'gradas', 'rampa', 'puente'] as const).find((t) => t === f.properties?.tipo) ?? 'camino');
  listas.forEach((lista, li) => tipos[li] === 'puente' && lista.forEach((id) => fijar(id, NIVEL_PUENTE)));
  lineas.forEach((f, li) => {
    const altura = numero(f.properties?.altura);
    if (altura !== null) for (const id of listas[li]) fijar(id, altura);
  });
  listas.forEach((lista, li) => {
    const tipo = tipos[li];
    lista.slice(1).forEach((hasta, i) => {
      if (lista[i] !== hasta) tramos.push({ desde: lista[i], hasta, tipo, largo: distancia(nodos[lista[i]], nodos[hasta]) });
    });
  });

  // 4. Marcas de nivel: se proyectan sobre el tramo más cercano y lo cortan ahí.
  const puntos = todos.filter((f) => f.geometry?.type === 'Point');
  for (const f of puntos) {
    const props = f.properties ?? {};
    if (esLugar(props.lugar) || props.principal === true) continue;
    const altura = numero(props.altura);
    const direccion = numero(props.direccion);
    if (altura === null && direccion === null) continue;
    const p = aLatLng(f.geometry!.coordinates as Posicion);
    let mejor = { i: -1, t: 0, d: Infinity };
    tramos.forEach((tr, i) => {
      const a = aLocal(nodos[tr.desde], p);
      const b = aLocal(nodos[tr.hasta], p);
      const [dx, dz] = [b.x - a.x, b.z - a.z];
      const t = Math.min(1, Math.max(0, -(a.x * dx + a.z * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(a.x + t * dx, a.z + t * dz);
      if (d < mejor.d) mejor = { i, t, d };
    });
    if (mejor.d > MARCA_M) {
      problemas.push(`La marca ${JSON.stringify(props)} en ${p.lat.toFixed(6)}, ${p.lng.toFixed(6)} está a ${mejor.d.toFixed(1)} m del camino más cercano`);
      continue;
    }
    const tr = tramos[mejor.i];
    const [a, b] = [nodos[tr.desde], nodos[tr.hasta]];
    const sobre = { lat: a.lat + (b.lat - a.lat) * mejor.t, lng: a.lng + (b.lng - a.lng) * mejor.t };
    let id: number;
    if (distancia(sobre, a) < UNION_M) id = a.id;
    else if (distancia(sobre, b) < UNION_M) id = b.id;
    else {
      id = nodos.push({ ...sobre, id: nodos.length, alt: 0, fijo: false, marca: null, referencia: null }) - 1;
      tramos[mejor.i] = { ...tr, hasta: id, largo: distancia(a, sobre) };
      tramos.push({ ...tr, desde: id, largo: distancia(sobre, b) });
    }
    if (altura !== null) fijar(id, altura);
    nodos[id].marca = { tipo: props.tipo === 'escalera' || props.tipo === 'rampa' ? props.tipo : null, direccion };
  }

  for (const tramo of tramos)
    for (const [a, b] of [[tramo.desde, tramo.hasta], [tramo.hasta, tramo.desde]]) {
      if (!vecinos.has(a)) vecinos.set(a, []);
      vecinos.get(a)!.push({ nodo: b, tramo });
    }

  // 5. Lugares y entrada principal (con altura, mandan sobre la línea; la principal es 0 si nada dice otra cosa).
  for (const f of puntos) {
    if (nodos.length === 0) break;
    const props = f.properties ?? {};
    if (!esLugar(props.lugar) && props.principal !== true) continue;
    const id = masCercano(aLatLng(f.geometry!.coordinates as Posicion)).id;
    const altura = numero(props.altura);
    if (altura !== null) fijar(id, altura);
    if (esLugar(props.lugar)) entradas[props.lugar] = id;
    if (props.principal === true) {
      principal = id;
      if (!nodos[id].fijo) fijar(id, 0);
    }
  }

  // 6. Interpolación: cada nodo sin nivel toma el promedio de sus vecinos pesado por 1 / largo (Gauss-Seidel).
  // En un tramo recto eso reparte el nivel en proporción a la distancia. Sin nada fijo, queda en 0.
  // ponytail: itera sobre todo el grafo; con menos de ~2000 nodos sobra
  const libres = nodos.filter((n) => !n.fijo);
  for (let vuelta = 0; vuelta < 5000; vuelta++) {
    let cambio = 0;
    for (const n of libres) {
      let [suma, peso] = [0, 0];
      for (const v of vecinos.get(n.id) ?? []) {
        const w = 1 / Math.max(v.tramo.largo, 0.01);
        [suma, peso] = [suma + w * nodos[v.nodo].alt, peso + w];
      }
      if (peso === 0) continue;
      cambio = Math.max(cambio, Math.abs(suma / peso - n.alt));
      n.alt = suma / peso;
    }
    if (cambio < 1e-6) break;
  }

  // 7. Un camino que cambia de nivel hacia donde apunta una marca de sus puntas es lo que la marca dice (escalera o
  // rampa), sea cual sea su pendiente. Sin marca que apunte hacia él: rampa si es empinado, camino si no.
  const punta = (desde: number, hacia: number) => {
    let [previo, actual] = [desde, hacia];
    for (let pasosDados = 0; !nodos[actual].fijo && pasosDados < nodos.length; pasosDados++) {
      const siguientes = (vecinos.get(actual) ?? []).filter((v) => v.nodo !== previo);
      if (siguientes.length !== 1) break;
      [previo, actual] = [actual, siguientes[0].nodo];
    }
    return nodos[actual];
  };
  const haciaOtra = (e: Nodo, otra: Nodo) => {
    const m = e.marca;
    if (!m?.tipo || m.direccion === null) return null;
    const lado = Math.sign(otra.alt - e.alt);
    return lado !== 0 && lado === Math.sign(m.direccion - e.alt) ? m.tipo : null;
  };
  for (const tramo of tramos) {
    const desnivel = Math.abs(nodos[tramo.desde].alt - nodos[tramo.hasta].alt);
    if (tramo.tipo !== 'camino' || desnivel <= DESNIVEL) continue;
    const [a, b] = [punta(tramo.hasta, tramo.desde), punta(tramo.desde, tramo.hasta)];
    const marca = haciaOtra(a, b) ?? haciaOtra(b, a);
    if (marca) tramo.tipo = marca === 'escalera' ? 'gradas' : 'rampa';
    else if ((desnivel * ALTO_NIVEL_M) / Math.max(tramo.largo, 0.01) > PENDIENTE_RAMPA) tramo.tipo = 'rampa';
  }

  const conNombre = edificios.filter((e) => e.nombre);
  for (const n of nodos) {
    let menor = REFERENCIA_M;
    for (const e of conNombre)
      for (const c of e.contornos)
        for (const v of c.exterior) {
          const d = distancia(n, v);
          if (d < menor) [menor, n.referencia] = [d, e.nombre];
        }
  }

  return { nodos, tramos, vecinos, entradas, principal, problemas };
}

/** Marcas cuya `direccion` no se alcanza por el camino: desde la marca hasta los primeros nodos con nivel fijo. */
export function revisarDirecciones(g: Grafo): string[] {
  return g.nodos.flatMap((n) => {
    const d = n.marca?.direccion;
    if (d === null || d === undefined || d === n.alt) return [];
    const vistos = new Set([n.id]);
    const cola = [n.id];
    while (cola.length) {
      for (const v of g.vecinos.get(cola.shift()!) ?? []) {
        if (vistos.has(v.nodo)) continue;
        vistos.add(v.nodo);
        const m = g.nodos[v.nodo];
        if (!m.fijo) cola.push(v.nodo);
        else if (m.alt === d) return [];
      }
    }
    return [`La marca en ${n.lat.toFixed(6)}, ${n.lng.toFixed(6)} dice que lleva al nivel ${d}, pero el camino no llega ahí`];
  });
}

export const edificios = leerEdificios(datosEdificios);
export const grafo = construirGrafo(datosCaminos, edificios);

// Centro de la caja que envuelve a los edificios: origen de las coordenadas locales del plano.
const vertices = edificios.flatMap((e) => e.contornos.flatMap((c) => c.exterior));
const lats = vertices.map((v) => v.lat);
const lngs = vertices.map((v) => v.lng);
export const origen: LatLng = {
  lat: (Math.min(...lats) + Math.max(...lats)) / 2,
  lng: (Math.min(...lngs) + Math.max(...lngs)) / 2,
};
