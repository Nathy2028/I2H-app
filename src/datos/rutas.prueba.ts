// Autoprueba de las rutas del mapa (spec 04).  npm run prueba:mapa
// Sin framework: cada caso lanza un error si falla y al final imprime cuántos pasaron.
import { construirGrafo, edificios, grafo, leerEdificios, revisarDirecciones, type Grafo } from './campus';
import { esLugar, infoLugares, lugares } from './lugares';
import { avisoPantalla, baseEdificio, flechas, minutosAPie, nodoMasCercano, origenRuta, pasos, ruta } from './rutas';

let casos = 0;
function afirmar(condicion: boolean, mensaje: string) {
  if (!condicion) throw new Error(mensaje);
  casos++;
}
const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// Grafo sintético en metros (este, norte) desde una base fija.
const base = { lat: -0.2, lng: -78.43 };
const enGrados = (este: number, norte: number): [number, number] => [
  base.lng + este / (111320 * Math.cos((base.lat * Math.PI) / 180)),
  base.lat + norte / 110574,
];
const linea = (props: object, ...puntos: [number, number][]) => ({
  type: 'Feature',
  properties: props,
  geometry: { type: 'LineString', coordinates: puntos.map(([e, n]) => enGrados(e, n)) },
});
const punto = (props: object, e: number, n: number) => ({
  type: 'Feature',
  properties: props,
  geometry: { type: 'Point', coordinates: enGrados(e, n) },
});
const cuadrado = (nombre: string, e: number, n: number) => ({
  type: 'Feature',
  properties: { id: `prueba/${nombre}`, nombre, altura: 10 },
  geometry: {
    type: 'Polygon',
    coordinates: [[enGrados(e - 1, n - 1), enGrados(e + 1, n - 1), enGrados(e + 1, n + 1), enGrados(e - 1, n + 1), enGrados(e - 1, n - 1)]],
  },
});

// A (0,0) → B (0,50) → C (30,50) caminando en el nivel 0; gradas C → D (50,50) hasta el puente (nivel 3); puente D → E (90,50).
const edificiosPrueba = leerEdificios({ type: 'FeatureCollection', features: [cuadrado('Galileo', 25, 25)] });
const g: Grafo = construirGrafo(
  {
    type: 'FeatureCollection',
    features: [
      linea({ tipo: 'camino' }, [0, 0], [0, 50], [30, 50]),
      linea({ tipo: 'gradas' }, [30, 50], [50, 50]),
      linea({ tipo: 'puente' }, [50, 50], [90, 50]),
      punto({ altura: 0, direccion: 3, tipo: 'escalera' }, 30, 50),
      punto({ lugar: 'Shakespeare' }, 90, 50),
      punto({ principal: true }, 0, 0),
    ],
  },
  edificiosPrueba,
);
const nodoEn = (e: number, n: number) => {
  const [lng, lat] = enGrados(e, n);
  return nodoMasCercano(g, { lat, lng }).nodo;
};
const [A, B, C, D, E] = [nodoEn(0, 0), nodoEn(0, 50), nodoEn(30, 50), nodoEn(50, 50), nodoEn(90, 50)];

afirmar(g.principal === A && g.entradas.Shakespeare === E, 'los puntos se unen a sus nodos');
afirmar(igual(ruta(g, A, E), [A, B, C, D, E]), 'ruta A → E');

const ida = pasos(g, [A, B, C, D, E], 'Shakespeare');
afirmar(
  igual(ida, ['Camina 50 m', 'Gira a la derecha', 'Camina 30 m hasta Galileo', 'Sube las gradas', 'Cruza el puente', 'Llegaste al Shakespeare']),
  `pasos de ida: ${JSON.stringify(ida)}`,
);
const vuelta = pasos(g, [E, D, C, B, A], 'Shakespeare');
afirmar(vuelta.some((p) => p.startsWith('Baja las gradas')), `pasos de vuelta: ${JSON.stringify(vuelta)}`);

// Revisión 1: ya estás en el lugar.
afirmar(minutosAPie(g, [E]) === 0, 'cero minutos si ya llegaste');
afirmar(igual(pasos(g, [E], 'Shakespeare'), ['Llegaste al Shakespeare']), 'solo la llegada si ya llegaste');
// (80 m caminando + 20 m de gradas × 2 + 40 m de puente) / 1,2 m/s ≈ 133 s → 3 min.
afirmar(minutosAPie(g, [A, B, C, D, E]) === 3, `minutos a pie: ${minutosAPie(g, [A, B, C, D, E])}`);

// Flechas ▲/▼: una por escalera o rampa de la ruta, en el sentido en que vas.
afirmar(igual(flechas(g, [A, B, C, D, E]), [{ desde: C, hasta: D, sube: true }]), `flechas de ida: ${JSON.stringify(flechas(g, [A, B, C, D, E]))}`);
afirmar(igual(flechas(g, [E, D, C, B, A]), [{ desde: D, hasta: C, sube: false }]), 'flechas de vuelta: bajas');
afirmar(igual(flechas(g, [A, B, C]), []), 'sin gradas no hay flechas');
// Un edificio se apoya en el nivel del nodo más cercano a su centro, sin contar el puente (nunca es el suelo):
// la Torre está junto a D (puente, 3) pero se apoya en C (0).
const [torre] = leerEdificios({ type: 'FeatureCollection', features: [cuadrado('Torre', 50, 45)] });
afirmar(baseEdificio(torre, g) === 0, `base del edificio junto al puente: ${baseEdificio(torre, g)}`);

// Origen de la ruta según el GPS.
const [lngB, latB] = enGrados(1, 50);
const [lngLejos, latLejos] = enGrados(500, 500);
afirmar(igual(origenRuta(g, null), { nodo: A, aviso: 'sinUbicacion' }), 'sin ubicación sale de la principal');
afirmar(igual(origenRuta(g, { lat: latLejos, lng: lngLejos, precision: 5 }), { nodo: A, aviso: 'fueraDelCampus' }), 'fuera del campus');
// Revisión 2: el GPS no da precisión.
afirmar(igual(origenRuta(g, { lat: latB, lng: lngB, precision: null }), { nodo: B, aviso: 'aproximada' }), 'precisión nula');
afirmar(igual(origenRuta(g, { lat: latB, lng: lngB, precision: 50 }), { nodo: B, aviso: 'aproximada' }), 'precisión mala');
afirmar(igual(origenRuta(g, { lat: latB, lng: lngB, precision: 5 }), { nodo: B, aviso: null }), 'precisión buena');

// Revisión 3: dos islas sin unir.
const islas = construirGrafo(
  { type: 'FeatureCollection', features: [linea({ tipo: 'camino' }, [0, 0], [10, 0]), linea({ tipo: 'camino' }, [0, 100], [10, 100])] },
  [],
);
afirmar(ruta(islas, 0, islas.nodos.length - 1) === null, 'sin camino entre islas');

// Revisión 4: el parámetro lugar puede venir con cualquier cosa.
afirmar(esLugar('Shakespeare') && !esLugar('Aula 5') && !esLugar(undefined), 'esLugar');

// Extremos a 2 m se unen en un solo nodo.
const unidas = construirGrafo(
  { type: 'FeatureCollection', features: [linea({ tipo: 'camino' }, [0, 0], [10, 0]), linea({ tipo: 'camino' }, [12, 0], [20, 0])] },
  [],
);
afirmar(unidas.nodos.length === 3, `nodos unidos: ${unidas.nodos.length}`);

// Los senderos de OSM zigzaguean: un zigzag de 10 m que avanza en diagonal no son seis giros.
const zigzag = construirGrafo(
  {
    type: 'FeatureCollection',
    features: [
      linea({ tipo: 'camino' }, [0, 0], [10, 0], [10, 10], [20, 10], [20, 20], [30, 20], [30, 30]),
      punto({ lugar: 'Shakespeare' }, 30, 30),
    ],
  },
  [],
);
const pasosZigzag = pasos(zigzag, ruta(zigzag, 0, zigzag.entradas.Shakespeare!)!, 'Shakespeare');
afirmar(igual(pasosZigzag, ['Camina 60 m', 'Llegaste al Shakespeare']), `zigzag: ${JSON.stringify(pasosZigzag)}`);

// Una curva suave (unos 22°) no es un giro: dos tramos de camino seguidos se dicen en un solo paso.
const curva = construirGrafo(
  {
    type: 'FeatureCollection',
    features: [linea({ tipo: 'camino' }, [0, 0], [0, 50], [20, 100]), punto({ lugar: 'Shakespeare' }, 20, 100)],
  },
  [],
);
const pasosCurva = pasos(curva, ruta(curva, 0, curva.entradas.Shakespeare!)!, 'Shakespeare');
afirmar(igual(pasosCurva, ['Camina 100 m', 'Llegaste al Shakespeare']), `curva: ${JSON.stringify(pasosCurva)}`);

// Niveles (esquema de Mateo): puntos con altura/direccion/tipo, líneas con altura, puente = 3.
const red = (...features: object[]) => construirGrafo({ type: 'FeatureCollection', features }, []);
const en = (gr: Grafo, e: number, n: number) => {
  const [lng, lat] = enGrados(e, n);
  return nodoMasCercano(gr, { lat, lng });
};
const nivel = (gr: Grafo, e: number, n: number) => gr.nodos[en(gr, e, n).nodo].alt;
const tipoEntre = (gr: Grafo, a: [number, number], b: [number, number]) => {
  const [x, y] = [en(gr, ...a).nodo, en(gr, ...b).nodo];
  return gr.tramos.find((t) => (t.desde === x && t.hasta === y) || (t.desde === y && t.hasta === x))?.tipo;
};

// Una marca a mitad de tramo corta el camino justo ahí.
const cortada = red(linea({}, [0, 0], [0, 100]), punto({ altura: 1 }, 0.5, 40));
afirmar(en(cortada, 0, 40).distancia < 0.1, 'la marca crea un nodo sobre el camino');
afirmar(nivel(cortada, 0, 40) === 1 && cortada.nodos[en(cortada, 0, 40).nodo].fijo, 'el nodo de la marca toma su nivel');
afirmar(cortada.tramos.length === 2, `la línea queda en dos tramos: ${cortada.tramos.length}`);
// Una marca lejos de todo camino no se pega a cualquier sitio: queda como problema.
const lejana = red(linea({}, [0, 0], [0, 100]), punto({ altura: 1 }, 10, 40));
afirmar(lejana.problemas.length === 1 && lejana.nodos.length === 2, `marca lejos: ${JSON.stringify(lejana.problemas)}`);
// Entre dos niveles conocidos, el nivel se reparte según la distancia.
const reparto = red(linea({}, [0, 0], [0, 50], [0, 100]), punto({ principal: true, altura: 0 }, 0, 0), punto({ altura: 2 }, 0, 100));
afirmar(Math.abs(nivel(reparto, 0, 50) - 1) < 0.01 && !reparto.nodos[en(reparto, 0, 50).nodo].fijo, `reparto: ${nivel(reparto, 0, 50)}`);
// Un camino largo que sube un nivel (3 m en 100 m, 3 %) es caminar, no una rampa.
const suave = red(linea({}, [0, 0], [0, 50], [0, 100]), punto({ principal: true, altura: 0 }, 0, 0), punto({ altura: 1 }, 0, 100));
afirmar(suave.tramos.every((t) => t.tipo === 'camino'), `subida suave: ${suave.tramos.map((t) => t.tipo)}`);
// Sin ninguna marca, todo queda en 0.
afirmar(red(linea({}, [0, 0], [0, 50])).nodos.every((n) => n.alt === 0), 'sin marcas queda en 0');
// Una línea con altura deja toda la línea en ese nivel.
afirmar(red(linea({ altura: 1 }, [0, 0], [0, 20], [0, 40])).nodos.every((n) => n.alt === 1 && n.fijo), 'línea con altura');
// La altura puede venir como texto ("-1"); la basura se ignora.
afirmar(nivel(red(linea({}, [0, 0], [0, 100]), punto({ altura: '-1' }, 0, 40)), 0, 40) === -1, 'altura como texto');
const basura = red(linea({}, [0, 0], [0, 100]), punto({ altura: 'abc' }, 0, 40));
afirmar(basura.nodos.every((n) => !n.fijo), 'altura basura no fija nada');
// Un lugar con altura manda sobre la línea con altura.
const precedencia = red(linea({ altura: 1 }, [0, 0], [0, 20]), punto({ lugar: 'Shakespeare', altura: 2 }, 0, 20));
afirmar(precedencia.nodos[precedencia.entradas.Shakespeare!].alt === 2, 'el lugar manda sobre la línea');
// Escalera en zigzag: arriba y abajo quedan a menos de 2 m en planta, pero no se unen.
const zigzagGradas = red(
  linea({ tipo: 'puente' }, [0, 30], [0, 0]),
  linea({}, [0, 0], [-10, 0], [1.5, 1]),
  linea({}, [1.5, 1], [20, 1]),
  punto({ altura: 0, direccion: -1, tipo: 'escalera' }, -10, 0),
);
afirmar(zigzagGradas.nodos.length === 5, `zigzag: ${zigzagGradas.nodos.length} nodos`);
const porLaEscalera = ruta(zigzagGradas, en(zigzagGradas, 0, 30).nodo, en(zigzagGradas, 20, 1).nodo);
afirmar(!!porLaEscalera?.includes(en(zigzagGradas, -10, 0).nodo), 'la ruta del zigzag pasa por la escalera');
// El tipo del cambio de nivel sale de las marcas de sus extremos.
const cambio = (tipo: string | undefined, direccion = 1) =>
  red(
    linea({}, [0, 0], [0, 10], [0, 20], [0, 30]),
    punto(tipo ? { altura: 0, direccion, tipo } : { altura: 0, direccion }, 0, 10),
    punto({ altura: 1 }, 0, 20),
  );
afirmar(tipoEntre(cambio('escalera'), [0, 10], [0, 20]) === 'gradas', 'escalera marcada');
afirmar(tipoEntre(cambio('escalera'), [0, 0], [0, 10]) === 'camino', 'antes de la escalera sigue camino');
afirmar(tipoEntre(cambio('escalera'), [0, 20], [0, 30]) === 'camino', 'después de la escalera sigue camino');
afirmar(tipoEntre(cambio('rampa'), [0, 10], [0, 20]) === 'rampa', 'rampa marcada');
afirmar(tipoEntre(cambio(undefined), [0, 10], [0, 20]) === 'rampa', 'sin tipo es subida suave');
// El tipo de una marca vale hacia su direccion aunque la escalera quede larga y suave en el dato (falta su pie)…
const escaleraLarga = red(
  linea({}, [0, 0], [0, 80]),
  punto({ altura: 0, direccion: -1, tipo: 'escalera' }, 0, 0),
  punto({ lugar: 'Shakespeare', altura: -1 }, 0, 80),
);
afirmar(escaleraLarga.tramos.every((t) => t.tipo === 'gradas'), `escalera hacia su direccion: ${escaleraLarga.tramos.map((t) => t.tipo)}`);
// …y solo hacia ese lado: del otro lado de la marca, una subida suave sigue siendo camino.
const dosLados = red(
  linea({}, [0, 0], [0, 50], [0, 55]),
  punto({ principal: true, altura: 0 }, 0, 0),
  punto({ altura: 1, direccion: 2, tipo: 'escalera' }, 0, 50),
  punto({ lugar: 'Shakespeare', altura: 2 }, 0, 55),
);
afirmar(tipoEntre(dosLados, [0, 0], [0, 50]) === 'camino', `lado contrario a la direccion: ${tipoEntre(dosLados, [0, 0], [0, 50])}`);
afirmar(tipoEntre(dosLados, [0, 50], [0, 55]) === 'gradas', 'lado de la direccion');
// Una rampa que sube menos de medio nivel también se dice «Sube» (como su flecha ▲).
const rampita = red(
  linea({}, [0, 0], [0, 10]),
  punto({ principal: true, altura: 0 }, 0, 0),
  punto({ altura: 0, direccion: 0.3, tipo: 'rampa' }, 0, 0),
  punto({ lugar: 'Shakespeare', altura: 0.3 }, 0, 10),
);
const pasosRampita = pasos(rampita, ruta(rampita, rampita.principal!, rampita.entradas.Shakespeare!)!, 'Shakespeare');
afirmar(pasosRampita[0] === 'Sube la rampa', `rampa pequeña: ${JSON.stringify(pasosRampita)}`);
// El puente no pisa a una línea con altura, venga en el orden que venga en el archivo.
const ordenes = [
  red(linea({ altura: 1 }, [0, 0], [0, 20]), linea({ tipo: 'puente' }, [0, 20], [0, 40])),
  red(linea({ tipo: 'puente' }, [0, 20], [0, 40]), linea({ altura: 1 }, [0, 0], [0, 20])),
];
afirmar(ordenes.every((o) => nivel(o, 0, 20) === 1), `línea con altura junto al puente: ${ordenes.map((o) => nivel(o, 0, 20))}`);

// La direccion de cada marca tiene que llevar a ese nivel.
afirmar(revisarDirecciones(cambio('escalera')).length === 0, 'direcciones bien');
afirmar(revisarDirecciones(cambio('escalera', 2)).length === 1, 'direccion que no se alcanza');

// Qué aviso ve la persona: con permiso pero sin la primera lectura del GPS, se dice que se está buscando.
afirmar(avisoPantalla('sinPedir', 'sinUbicacion') === 'pedir', 'aviso: sin pedir');
afirmar(avisoPantalla('negado', 'sinUbicacion') === 'negado', 'aviso: negado');
afirmar(avisoPantalla('activo', 'sinUbicacion') === 'buscando', 'aviso: activo sin lectura');
afirmar(avisoPantalla('activo', 'fueraDelCampus') === 'fueraDelCampus', 'aviso: fuera');
afirmar(avisoPantalla('activo', 'aproximada') === 'aproximada', 'aviso: aproximada');
afirmar(avisoPantalla('activo', null) === null, 'aviso: ninguno');

// Datos reales (campus-caminos.json): si una edición en geojson.io desconecta algo, esto lo dice.
afirmar(grafo.principal !== null, 'falta el punto principal en campus-caminos.json');
for (const l of lugares) afirmar(grafo.entradas[l] !== undefined, `falta el punto de entrada de ${l}`);
for (const a of [grafo.principal!, ...lugares.map((l) => grafo.entradas[l]!)])
  for (const l of lugares)
    afirmar(ruta(grafo, a, grafo.entradas[l]!) !== null, `no hay ruta desde el nodo ${a} hasta ${l}`);
const alShakespeare = ruta(grafo, grafo.entradas['Casa Blanca']!, grafo.entradas.Shakespeare!)!;
afirmar(pasos(grafo, alShakespeare, 'Shakespeare').includes('Cruza el puente'), 'la ruta al Shakespeare no cruza el puente');
afirmar(grafo.nodos.every((n) => (grafo.vecinos.get(n.id)?.length ?? 0) > 0), 'hay nodos sin ningún camino');
for (const l of lugares)
  afirmar(edificios.some((e) => e.id === infoLugares[l].edificio), `el edificio de ${l} no está en campus-edificios.json`);
afirmar(grafo.problemas.length === 0, `marcas sin camino: ${grafo.problemas.join(' | ')}`);
const direccionesMal = revisarDirecciones(grafo);
afirmar(direccionesMal.length === 0, `direcciones: ${direccionesMal.join(' | ')}`);
// Cada escalera o rampa marcada que cambia de nivel se ve: toca al menos un tramo de su tipo.
for (const n of grafo.nodos) {
  if (!n.marca?.tipo || n.marca.direccion === null || n.marca.direccion === n.alt) continue;
  const tipo = n.marca.tipo === 'escalera' ? 'gradas' : 'rampa';
  afirmar(
    (grafo.vecinos.get(n.id) ?? []).some((v) => v.tramo.tipo === tipo),
    `la ${n.marca.tipo} en ${n.lat.toFixed(6)}, ${n.lng.toFixed(6)} no se dibuja como ${tipo}`,
  );
}
// El edificio del Shakespeare (Hayek) se apoya en el nivel de su entrada, no en el puente.
const hayek = edificios.find((e) => e.id === infoLugares.Shakespeare.edificio)!;
afirmar(baseEdificio(hayek, grafo) === grafo.nodos[grafo.entradas.Shakespeare!].alt, `base de Hayek: ${baseEdificio(hayek, grafo)}`);
afirmar(grafo.nodos[grafo.entradas['Calderón de la Barca']!].alt === 2, 'el Calderón está en el nivel 2');
afirmar(grafo.nodos[grafo.entradas.Shakespeare!].alt === -1, 'el Shakespeare está en el nivel −1');
afirmar(grafo.tramos.some((t) => t.tipo === 'gradas') && grafo.tramos.some((t) => t.tipo === 'rampa'), 'hay gradas y rampas');
afirmar(
  pasos(grafo, alShakespeare, 'Shakespeare').some((p) => p.startsWith('Baja las gradas')),
  `al Shakespeare se bajan gradas: ${JSON.stringify(pasos(grafo, alShakespeare, 'Shakespeare'))}`,
);

console.log(`✓ rutas: ${casos} casos`);
