// Exporta una sola vez los edificios del campus desde OpenStreetMap (spec 04). La app no consulta OSM en vivo.
//   node scripts/exportar-osm.cjs
// Escribe src/datos/campus-edificios.json (siempre) y src/datos/campus-caminos.json (solo si no existe:
// es la plantilla que se completa a mano en geojson.io, y no se debe pisar).
// Datos © colaboradores de OpenStreetMap, licencia ODbL.
const fs = require('fs');
const path = require('path');

const servidores = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
const centro = '-0.1975,-78.4357';
const radio = 700;

// Edificios por id (los del evento) y por nombre exacto (los de referencia para las rutas).
const porId = { way: [395849376, 395848713, 395848711, 395848709, 1049493937], relation: [8744168] };
const porNombre = new Set([
  'Galileo', 'Newton', 'Einstein', 'Hall Principal', 'Cicerón', 'Miguel de Santiago (MS)', 'Maxwell',
  'Paseo San Francisco', 'Epicuro', 'Sócrates', 'Aristóteles (A)', 'Mozart', 'Lao Zi', 'Coliseo Alexandros', 'Pagoda',
]);
const teatros = { 7173786978: 'Teatro Calderón de la Barca', 7173786979: 'Teatro William Shakespear' };
const puente = 390625920;

// Entradas provisionales de los lugares: la persona las mueve a la puerta real en geojson.io.
const lugares = [
  ['Casa Blanca', -0.196702, -78.435275],
  ['Salón Azul', -0.196409, -78.435337],
  ['Patio interno del Da Vinci', -0.19596, -78.435207],
  ['Calderón de la Barca', -0.195993, -78.436075],
  ['Shakespeare', -0.19906, -78.435692],
];

const consulta = `[out:json][timeout:90];
(
  way(id:${porId.way.join(',')});
  relation(id:${porId.relation.join(',')});
  way["building"]["name"](around:${radio},${centro});
  way["highway"~"^(footway|pedestrian|steps)$"](around:${radio},${centro});
  node(id:${Object.keys(teatros).join(',')});
);
out geom;`;

async function pedir() {
  for (const url of [...servidores, ...servidores]) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'User-Agent': 'generic-client', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(consulta),
      });
      if (r.ok) return (await r.json()).elements;
      console.warn(`${url}: HTTP ${r.status}`);
    } catch (e) {
      console.warn(`${url}: ${e.message}`);
    }
  }
  throw new Error('Ningún servidor de Overpass respondió. Prueba otra vez en unos minutos.');
}

const punto = (g) => [g.lon, g.lat];
const mismo = (a, b) => a[0] === b[0] && a[1] === b[1];

// Une los tramos de un multipolígono en anillos cerrados (OSM puede partir un anillo en varias vías).
function anillos(tramos) {
  const pendientes = tramos.map((t) => t.map(punto));
  const listos = [];
  while (pendientes.length) {
    let anillo = pendientes.shift();
    while (!mismo(anillo[0], anillo[anillo.length - 1])) {
      const fin = anillo[anillo.length - 1];
      const i = pendientes.findIndex((t) => mismo(t[0], fin) || mismo(t[t.length - 1], fin));
      if (i < 0) throw new Error('Anillo abierto en un multipolígono');
      const [t] = pendientes.splice(i, 1);
      anillo = anillo.concat((mismo(t[0], fin) ? t : t.reverse()).slice(1));
    }
    listos.push(anillo);
  }
  return listos;
}

function dentro([x, y], anillo) {
  let si = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, yi] = anillo[i];
    const [xj, yj] = anillo[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) si = !si;
  }
  return si;
}

function altura(t) {
  if (t.height) return parseFloat(t.height);
  if (t['building:levels']) return parseFloat(t['building:levels']) * 3.5;
  return 7;
}

async function main() {
  const elementos = await pedir();
  const edificios = [];
  for (const e of elementos) {
    const t = e.tags || {};
    const id = `${e.type}/${e.id}`;
    const elegido = (porId[e.type] || []).includes(e.id) || (e.type === 'way' && t.building && porNombre.has(t.name));
    if (!elegido) continue;
    let geometry;
    if (e.type === 'way') {
      geometry = { type: 'Polygon', coordinates: [e.geometry.map(punto)] };
    } else {
      const exteriores = anillos(e.members.filter((m) => m.role === 'outer').map((m) => m.geometry));
      const interiores = anillos(e.members.filter((m) => m.role === 'inner').map((m) => m.geometry));
      const poligonos = exteriores.map((ext) => [ext, ...interiores.filter((h) => dentro(h[0], ext))]);
      geometry = poligonos.length === 1 ? { type: 'Polygon', coordinates: poligonos[0] } : { type: 'MultiPolygon', coordinates: poligonos };
    }
    edificios.push({ type: 'Feature', properties: { id, nombre: t.name || null, altura: altura(t) }, geometry });
  }

  const exteriores = (f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map((p) => p[0]));
  for (const n of elementos.filter((e) => e.type === 'node' && teatros[e.id])) {
    const casa = edificios.filter((f) => exteriores(f).some((a) => dentro([n.lon, n.lat], a)));
    console.log(`${teatros[n.id]} está dentro de: ${casa.map((f) => `${f.properties.id} (${f.properties.nombre})`).join(', ') || 'ninguno de los exportados'}`);
  }

  const datos = path.join(__dirname, '..', 'src', 'datos');
  fs.writeFileSync(
    path.join(datos, 'campus-edificios.json'),
    JSON.stringify({ type: 'FeatureCollection', features: edificios }, null, 1) + '\n',
  );
  const huecos = edificios.reduce((n, f) => n + (f.geometry.type === 'Polygon' ? f.geometry.coordinates.length - 1 : 0), 0);
  console.log(`campus-edificios.json: ${edificios.length} edificios, ${huecos} huecos`);

  const archivoCaminos = path.join(datos, 'campus-caminos.json');
  if (fs.existsSync(archivoCaminos)) {
    console.log('campus-caminos.json ya existe: no se toca.');
    return;
  }
  const caminos = elementos
    .filter((e) => e.type === 'way' && e.tags && /^(footway|pedestrian|steps)$/.test(e.tags.highway))
    .map((e) => ({
      type: 'Feature',
      properties: { tipo: e.tags.highway === 'steps' ? 'gradas' : e.tags.bridge === 'yes' || e.id === puente ? 'puente' : 'camino' },
      geometry: { type: 'LineString', coordinates: e.geometry.map(punto) },
    }));
  const ms = edificios.find((f) => f.properties.nombre === 'Miguel de Santiago (MS)');
  const anilloMs = ms.geometry.coordinates[0];
  const centroMs = [0, 1].map((k) => anilloMs.reduce((s, p) => s + p[k], 0) / anilloMs.length);
  const puntos = [
    ...lugares.map(([lugar, lat, lng]) => ({ type: 'Feature', properties: { lugar }, geometry: { type: 'Point', coordinates: [lng, lat] } })),
    { type: 'Feature', properties: { principal: true }, geometry: { type: 'Point', coordinates: centroMs } },
  ];
  fs.writeFileSync(archivoCaminos, JSON.stringify({ type: 'FeatureCollection', features: [...caminos, ...puntos] }, null, 1) + '\n');
  console.log(`campus-caminos.json: ${caminos.length} caminos de OSM y ${puntos.length} puntos (plantilla para geojson.io)`);
}

main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
