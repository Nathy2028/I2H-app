// Datos fijos del campus para el mapa (spec 04): edificios de OpenStreetMap y la red de caminos dibujada
// a mano en geojson.io. Los GeoJSON van en [lng, lat]; aquí todo es { lat, lng }.
import datosCaminos from './campus-caminos.json';
import datosEdificios from './campus-edificios.json';
import { esLugar, type Lugar } from './lugares';

export type LatLng = { lat: number; lng: number };
export type TipoTramo = 'camino' | 'gradas' | 'rampa' | 'puente';
export type Nodo = LatLng & { id: number; alt: number | null; referencia: string | null };
export type Tramo = { desde: number; hasta: number; tipo: TipoTramo; largo: number };
export type Grafo = {
  nodos: Nodo[];
  tramos: Tramo[];
  vecinos: Map<number, { nodo: number; tramo: Tramo }[]>;
  entradas: Partial<Record<Lugar, number>>;
  principal: number | null;
};
export type Edificio = {
  id: string;
  nombre: string | null;
  altura: number;
  contornos: { exterior: LatLng[]; huecos: LatLng[][] }[];
};

export const UNION_M = 3; // dos vértices a menos de esto son el mismo nodo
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
const numero = (valor: unknown) => (typeof valor === 'number' ? valor : null);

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
  let principal: number | null = null;

  // ponytail: O(n²), índice espacial si pasa de ~2000 vértices
  const masCercano = (p: LatLng) => {
    let mejor = -1;
    let menor = Infinity;
    for (const n of nodos) {
      const d = distancia(n, p);
      if (d < menor) [mejor, menor] = [n.id, d];
    }
    return { id: mejor, distancia: menor };
  };
  const nodoPara = (p: LatLng, alt: number | null) => {
    const cerca = masCercano(p);
    if (cerca.distancia < UNION_M) {
      const n = nodos[cerca.id];
      if (n.alt === null) n.alt = alt;
      return n.id;
    }
    nodos.push({ ...p, id: nodos.length, alt, referencia: null });
    return nodos.length - 1;
  };
  const unir = (desde: number, hasta: number, tipo: TipoTramo) => {
    if (desde === hasta) return;
    const tramo = { desde, hasta, tipo, largo: distancia(nodos[desde], nodos[hasta]) };
    tramos.push(tramo);
    for (const [a, b] of [[desde, hasta], [hasta, desde]]) {
      if (!vecinos.has(a)) vecinos.set(a, []);
      vecinos.get(a)!.push({ nodo: b, tramo });
    }
  };

  const todos = rasgos(caminos);
  for (const f of todos) {
    if (f.geometry?.type !== 'LineString') continue;
    const puntos = (f.geometry.coordinates as Posicion[]).map(aLatLng);
    const tipo = (['camino', 'gradas', 'rampa', 'puente'] as const).find((t) => t === f.properties?.tipo) ?? 'camino';
    const inicio = numero(f.properties?.altInicio);
    const fin = numero(f.properties?.altFin);
    const acumulado = puntos.map((_, i) => (i === 0 ? 0 : distancia(puntos[i - 1], puntos[i])));
    for (let i = 1; i < acumulado.length; i++) acumulado[i] += acumulado[i - 1];
    const total = acumulado[acumulado.length - 1] || 1;
    const ids = puntos.map((p, i) =>
      nodoPara(p, inicio !== null && fin !== null ? inicio + ((fin - inicio) * acumulado[i]) / total : null),
    );
    for (let i = 1; i < ids.length; i++) unir(ids[i - 1], ids[i], tipo);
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

  for (const f of todos) {
    if (f.geometry?.type !== 'Point' || nodos.length === 0) continue;
    const id = masCercano(aLatLng(f.geometry.coordinates as Posicion)).id;
    if (esLugar(f.properties?.lugar)) entradas[f.properties.lugar] = id;
    if (f.properties?.principal === true) principal = id;
  }

  return { nodos, tramos, vecinos, entradas, principal };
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
