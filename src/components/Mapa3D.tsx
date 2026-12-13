import { Canvas, useThree } from '@react-three/fiber/native';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ALTO_NIVEL_M, aLocal, PRECISION_MALA_M, type Edificio, type Grafo, type LatLng } from '../datos/campus';
import { infoLugares, lugares, type Lugar } from '../datos/lugares';
import { baseEdificio, flechas, nodoMasCercano, type Ubicacion } from '../datos/rutas';
import { colores, espacio, medida, texto, toque } from '../tema';
import { Boton } from './Boton';
import { PuntoMapa } from './PuntoMapa';

type Props = {
  edificios: Edificio[];
  grafo: Grafo;
  origen: LatLng;
  camino: number[] | null; // ruta a dibujar en lima
  elegido: Lugar | null;
  usuario: Ubicacion | null;
  alElegir: (lugar: Lugar) => void;
};

// Medidas del plano, en metros del mundo (no de pantalla).
const ZOOM_MIN = 0.5; // px por metro
const ZOOM_MAX = 12;
const DIRECCION = new THREE.Vector3(1, 1.2, 1).normalize(); // vista isométrica desde el sureste
const DISTANCIA_CAMARA = 500;
const ANCHO_RED = 1.5;
const ANCHO_RUTA = 3;
const GROSOR = 0.2;
const SOBRE_RUTA = 0.3; // la ruta va un poco sobre la red para que no parpadee
const ALTO_PELDANO = 0.5; // al dibujar; los peldaños reales son más bajos, pero se verían como una rampa
const ANCHO_PUENTE = 2.5;
const ALTO_BARANDA = 1;
const PASO_PILARES = 10;
const LADO_PILAR = 0.5;
const ALTO_FLECHA = 3;
const RADIO_FLECHA = 1.5;
const LADOS_JUNTA = 16;
const RADIO_USUARIO = 4;
const MARGEN_SUELO = 200;
const RELLENO_ENCUADRE = 0.85;

type Punto = { x: number; z: number };
type Punto3 = Punto & { y: number };
type Estado = { centro: Punto; zoom: number };

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function ajustarCamara(c: THREE.OrthographicCamera, e: Estado, ancho: number, alto: number) {
  c.left = -ancho / 2 / e.zoom;
  c.right = ancho / 2 / e.zoom;
  c.top = alto / 2 / e.zoom;
  c.bottom = -alto / 2 / e.zoom;
  c.near = 1;
  c.far = DISTANCIA_CAMARA * 4;
  const objetivo = new THREE.Vector3(e.centro.x, 0, e.centro.z);
  c.position.copy(objetivo).addScaledVector(DIRECCION, DISTANCIA_CAMARA);
  c.lookAt(objetivo);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
}

// Centro y zoom que dejan todos los puntos dentro de la pantalla.
function encuadrar(puntos: Punto[], ancho: number, alto: number): Estado {
  const xs = puntos.map((p) => p.x);
  const zs = puntos.map((p) => p.z);
  const centro = { x: (Math.min(...xs) + Math.max(...xs)) / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2 };
  const c = new THREE.OrthographicCamera();
  ajustarCamara(c, { centro, zoom: 1 }, ancho, alto);
  const vista = puntos.map((p) => new THREE.Vector3(p.x, 0, p.z).applyMatrix4(c.matrixWorldInverse));
  const extension = (k: 'x' | 'y') => Math.max(1, Math.max(...vista.map((v) => v[k])) - Math.min(...vista.map((v) => v[k])));
  const zoom = Math.min((ancho * RELLENO_ENCUADRE) / extension('x'), (alto * RELLENO_ENCUADRE) / extension('y'));
  return { centro, zoom: limitar(zoom, ZOOM_MIN, ZOOM_MAX) };
}

// Punto del suelo (y = 0) bajo una posición de la pantalla en coordenadas normalizadas.
function sueloEn(c: THREE.OrthographicCamera, ndcX: number, ndcY: number): Punto {
  const v = new THREE.Vector3(ndcX, ndcY, 0).unproject(c);
  const dir = c.getWorldDirection(new THREE.Vector3());
  const t = -v.y / dir.y;
  return { x: v.x + dir.x * t, z: v.z + dir.z * t };
}

function Repintar({ llave }: { llave: unknown }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [llave, invalidate]);
  return null;
}

function figuras(e: Edificio, origen: LatLng) {
  return e.contornos.map(({ exterior, huecos }) => {
    // El Shape vive en XY; al girarlo −90° en X, su y pasa a ser −z del mundo.
    const aPlano = (p: LatLng) => {
      const { x, z } = aLocal(p, origen);
      return new THREE.Vector2(x, -z);
    };
    const figura = new THREE.Shape(exterior.map(aPlano));
    figura.holes = huecos.map((h) => new THREE.Path(h.map(aPlano)));
    return figura;
  });
}

// Vidrio: se ve la ruta por dentro y por detrás del edificio; las aristas siguen opacas para leer la forma.
function EdificioBloque({ edificio, origen, base, resaltado }: { edificio: Edificio; origen: LatLng; base: number; resaltado: boolean }) {
  const { volumen, aristas } = useMemo(() => {
    const geometria = new THREE.ExtrudeGeometry(figuras(edificio, origen), { depth: edificio.altura, bevelEnabled: false });
    return { volumen: geometria, aristas: new THREE.EdgesGeometry(geometria) };
  }, [edificio, origen]);
  return (
    <group rotation-x={-Math.PI / 2} position-y={base}>
      <mesh geometry={volumen}>
        <meshLambertMaterial color={colores.superficie} transparent opacity={medida.mapaVidrio} depthWrite={false} />
      </mesh>
      <lineSegments geometry={aristas}>
        <lineBasicMaterial color={resaltado ? colores.primario : colores.borde} />
      </lineSegments>
    </group>
  );
}

// Caja de a a b, inclinada si cambian de altura, ya colocada en el mundo (para fusionarla con las demás).
function franjaGeometria(a: Punto3, b: Punto3, ancho: number, grosor: number, sobre = 0, lado = 0) {
  const [dx, dy, dz] = [b.x - a.x, b.y - a.y, b.z - a.z];
  const plano = Math.hypot(dx, dz);
  const [px, pz] = plano > 0 ? [-dz / plano, dx / plano] : [0, 0]; // perpendicular en planta, para las barandas
  return new THREE.BoxGeometry(Math.max(Math.hypot(plano, dy), 0.01), grosor, ancho)
    .rotateZ(Math.atan2(dy, plano))
    .rotateY(-Math.atan2(dz, dx))
    .translate((a.x + b.x) / 2 + px * lado, (a.y + b.y) / 2 + sobre, (a.z + b.z) / 2 + pz * lado);
}

// Escalera: bloques que suben (o bajan) de a a b, uno por peldaño dibujado.
function peldanosGeometria(a: Punto3, b: Punto3, ancho: number) {
  const n = Math.max(2, Math.round(Math.abs(b.y - a.y) / ALTO_PELDANO));
  const largo = Math.hypot(b.x - a.x, b.z - a.z) / n;
  const alto = Math.max(Math.abs(b.y - a.y) / n, GROSOR);
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return new THREE.BoxGeometry(Math.max(largo, 0.01), alto, ancho)
      .rotateY(-Math.atan2(b.z - a.z, b.x - a.x))
      .translate(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
  });
}

// Puente: tablero, dos barandas y pilares hasta el suelo cada PASO_PILARES metros.
function puenteGeometria(a: Punto3, b: Punto3, suelo: number) {
  const tablero = [
    franjaGeometria(a, b, ANCHO_PUENTE, GROSOR * 2),
    franjaGeometria(a, b, GROSOR, ALTO_BARANDA, ALTO_BARANDA / 2, ANCHO_PUENTE / 2),
    franjaGeometria(a, b, GROSOR, ALTO_BARANDA, ALTO_BARANDA / 2, -ANCHO_PUENTE / 2),
  ];
  const cuantos = Math.floor(Math.hypot(b.x - a.x, b.z - a.z) / PASO_PILARES);
  const pilares = Array.from({ length: cuantos + 1 }, (_, i) => {
    const t = cuantos === 0 ? 0.5 : i / cuantos;
    const [x, y, z] = [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t];
    return y - suelo > LADO_PILAR ? [new THREE.BoxGeometry(LADO_PILAR, y - suelo, LADO_PILAR).translate(x, (y + suelo) / 2, z)] : [];
  }).flat();
  return { tablero, pilares };
}

// Disco plano en un nodo: tapa la cuña que queda entre dos franjas rectas en cada esquina o cambio de pendiente.
const juntaGeometria = (p: Punto3, ancho: number, grosor: number, sobre = 0) =>
  new THREE.CylinderGeometry(ancho / 2, ancho / 2, grosor, LADOS_JUNTA).translate(p.x, p.y + sobre, p.z);

const fusionar = (partes: THREE.BufferGeometry[]) => {
  if (partes.length === 0) return null;
  const junta = mergeGeometries(partes);
  for (const p of partes) p.dispose();
  return junta;
};

type PropsEscena = {
  edificios: Edificio[];
  origen: LatLng;
  grafo: Grafo;
  destacado: string | null;
  bases: Map<string, number>;
  caja: { x0: number; x1: number; z0: number; z1: number };
  suelo: number;
  red: THREE.BufferGeometry | null;
  pilares: THREE.BufferGeometry | null;
  ruta: THREE.BufferGeometry | null;
  local: Punto3[];
  camino: number[] | null;
  usuario: Ubicacion | null;
};

// Todo lo que se dibuja. Memorizado: mover o acercar el plano solo cambia la cámara, no vuelve a armar la escena.
const Escena = memo(function Escena(props: PropsEscena) {
  const { edificios, origen, grafo, destacado, bases, caja, suelo, red, pilares, ruta, local, camino, usuario } = props;
  const usuarioLocal = usuario ? aLocal(usuario, origen) : null;
  const usuarioAlto = usuario && grafo.nodos.length ? local[nodoMasCercano(grafo, usuario).nodo].y : 0;
  const radioError =
    usuario && (usuario.precision === null || usuario.precision > PRECISION_MALA_M) ? usuario.precision ?? PRECISION_MALA_M : 0;
  return (
    <>
      <color attach="background" args={[colores.tinta]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[100, 200, 50]} intensity={1.5} />
      <mesh rotation-x={-Math.PI / 2} position={[(caja.x0 + caja.x1) / 2, suelo, (caja.z0 + caja.z1) / 2]}>
        <planeGeometry args={[caja.x1 - caja.x0 + MARGEN_SUELO, caja.z1 - caja.z0 + MARGEN_SUELO]} />
        <meshBasicMaterial color={colores.superficie} />
      </mesh>
      {red && (
        <mesh geometry={red}>
          <meshBasicMaterial color={colores.textoSuave} />
        </mesh>
      )}
      {pilares && (
        <mesh geometry={pilares}>
          <meshBasicMaterial color={colores.borde} />
        </mesh>
      )}
      {ruta && (
        <mesh geometry={ruta}>
          <meshBasicMaterial color={colores.acento} />
        </mesh>
      )}
      {camino &&
        flechas(grafo, camino).map(({ desde, hasta, sube }) => {
          const [a, b] = [local[desde], local[hasta]];
          return (
            <mesh
              key={`${desde}-${hasta}`}
              position={[(a.x + b.x) / 2, Math.max(a.y, b.y) + ALTO_FLECHA, (a.z + b.z) / 2]}
              rotation-x={sube ? 0 : Math.PI}
            >
              <coneGeometry args={[RADIO_FLECHA, ALTO_FLECHA, 12]} />
              <meshBasicMaterial color={colores.acento} />
            </mesh>
          );
        })}
      {/* Los edificios van al final: son translúcidos y se dibujan sobre lo opaco. */}
      {edificios.map((e) => (
        <EdificioBloque key={e.id} edificio={e} origen={origen} base={bases.get(e.id) ?? 0} resaltado={e.id === destacado} />
      ))}
      {usuarioLocal && (
        <group position={[usuarioLocal.x, usuarioAlto, usuarioLocal.z]}>
          <mesh position-y={1}>
            <cylinderGeometry args={[RADIO_USUARIO, RADIO_USUARIO, 1, 24]} />
            <meshBasicMaterial color={colores.primario} />
          </mesh>
          {radioError > 0 && (
            <mesh rotation-x={-Math.PI / 2} position-y={0.5}>
              <circleGeometry args={[radioError, 48]} />
              <meshBasicMaterial color={colores.primario} transparent opacity={medida.mapaVelo} />
            </mesh>
          )}
        </group>
      )}
    </>
  );
});

export function Mapa3D({ edificios, grafo, origen, camino, elegido, usuario, alElegir }: Props) {
  const [{ ancho, alto }, setTamano] = useState({ ancho: 0, alto: 0 });

  // Cada nodo en metros del mundo, a la altura de su nivel.
  const local = useMemo(
    () => grafo.nodos.map((n): Punto3 => ({ ...aLocal(n, origen), y: n.alt * ALTO_NIVEL_M })),
    [grafo, origen],
  );
  const suelo = useMemo(() => Math.min(0, ...local.map((p) => p.y)) - GROSOR, [local]);
  const campus = useMemo(
    () => edificios.flatMap((e) => e.contornos.flatMap((c) => c.exterior.map((p) => aLocal(p, origen)))),
    [edificios, origen],
  );
  const caja = useMemo(() => {
    const xs = campus.map((p) => p.x);
    const zs = campus.map((p) => p.z);
    return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
  }, [campus]);
  const bases = useMemo(
    () => new Map(edificios.map((e) => [e.id, baseEdificio(e, grafo) * ALTO_NIVEL_M])),
    [edificios, grafo],
  );

  // La red entera en dos mallas (caminos, gradas y puente; pilares): dos llamadas de dibujo, no una por tramo.
  const { red, pilares } = useMemo(() => {
    const partes: THREE.BufferGeometry[] = [];
    const soportes: THREE.BufferGeometry[] = [];
    for (const t of grafo.tramos) {
      const [a, b] = [local[t.desde], local[t.hasta]];
      if (t.tipo === 'gradas') partes.push(...peldanosGeometria(a, b, ANCHO_RED));
      else if (t.tipo === 'puente') {
        const { tablero, pilares } = puenteGeometria(a, b, suelo);
        partes.push(...tablero);
        soportes.push(...pilares);
      } else partes.push(franjaGeometria(a, b, ANCHO_RED, GROSOR));
    }
    for (const [id, lista] of grafo.vecinos) {
      const puente = lista.some((v) => v.tramo.tipo === 'puente');
      partes.push(juntaGeometria(local[id], puente ? ANCHO_PUENTE : ANCHO_RED, puente ? GROSOR * 2 : GROSOR));
    }
    return { red: fusionar(partes), pilares: fusionar(soportes) };
  }, [grafo, local, suelo]);
  useEffect(() => () => red?.dispose(), [red]); // fiber no libera geometrías pasadas como prop
  useEffect(() => () => pilares?.dispose(), [pilares]);

  const ruta = useMemo(
    () =>
      camino && camino.length > 1
        ? fusionar([
            ...camino.slice(1).map((n, i) => franjaGeometria(local[camino[i]], local[n], ANCHO_RUTA, GROSOR, SOBRE_RUTA)),
            ...camino.map((n) => juntaGeometria(local[n], ANCHO_RUTA, GROSOR, SOBRE_RUTA)),
          ])
        : null,
    [camino, local],
  );
  useEffect(() => () => ruta?.dispose(), [ruta]);

  const camara = useMemo(() => Object.assign(new THREE.OrthographicCamera(), { manual: true }), []);
  const [estado, setEstado] = useState<Estado | null>(null);
  const encuadre = () => {
    const puntos = camino && camino.length > 1 ? camino.map((n) => local[n]) : campus;
    return encuadrar(puntos.length ? puntos : [{ x: 0, z: 0 }], ancho, alto);
  };
  // Solo al conocer el tamaño o elegir otro lugar. Las lecturas del GPS cambian la ruta pero no mueven la vista
  // que la persona acomodó; «Centrar» vuelve a encuadrar la ruta actual.
  useEffect(() => {
    if (ancho > 0 && alto > 0) setEstado(encuadre());
  }, [ancho, alto, elegido]);

  // Posición en pantalla de cada lugar (a la altura de su nivel), recalculada solo cuando se mueve la cámara.
  // Un lugar fuera de la vista queda pegado al borde: sin la lista de lugares, es la única forma de elegirlo
  // (también con lector de pantalla).
  const puntos = useMemo(() => {
    if (!estado) return [];
    ajustarCamara(camara, estado, ancho, alto);
    return lugares.flatMap((lugar) => {
      const nodo = grafo.entradas[lugar];
      if (nodo === undefined) return [];
      const p = new THREE.Vector3(local[nodo].x, local[nodo].y, local[nodo].z).project(camara);
      const borde = toque.minimo / 2;
      const x = limitar(((p.x + 1) / 2) * ancho, borde, ancho - borde);
      const y = limitar(((1 - p.y) / 2) * alto, borde, alto - borde);
      return [{ lugar, x, y }];
    });
  }, [estado, ancho, alto, camara, grafo, local]);

  // Gestos: un dedo mueve el plano, dos dedos acercan. Incremental, para que no salte al cambiar de dedos.
  const gesto = useRef<{ x: number; y: number; distancia: number; dedos: number } | null>(null);
  const vivo = useRef({ ancho, alto });
  vivo.current = { ancho, alto };
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        // Un toque en un punto o en «Centrar» siempre mueve el dedo un poco: el plano solo se queda con el gesto
        // si es un arrastre de verdad o un pellizco; si no, le quitaría el toque al botón y nunca se elegiría nada.
        onMoveShouldSetPanResponder: (e, g) =>
          e.nativeEvent.touches.length > 1 || Math.hypot(g.dx, g.dy) > toque.arrastre,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          gesto.current = null;
        },
        onPanResponderMove: (e: GestureResponderEvent) => {
          const toques = e.nativeEvent.touches;
          const { ancho: w, alto: h } = vivo.current;
          if (toques.length === 0) return;
          const x = toques.reduce((s, t) => s + t.pageX, 0) / toques.length;
          const y = toques.reduce((s, t) => s + t.pageY, 0) / toques.length;
          const distancia =
            toques.length > 1 ? Math.hypot(toques[0].pageX - toques[1].pageX, toques[0].pageY - toques[1].pageY) : 0;
          const previo = gesto.current;
          gesto.current = { x, y, distancia, dedos: toques.length };
          if (!previo || previo.dedos !== toques.length) return;
          // Actualizaciones funcionales: varios movimientos antes de un render no se pisan entre sí.
          if (toques.length > 1 && previo.distancia > 0) {
            const factor = distancia / previo.distancia;
            setEstado((a) => a && { ...a, zoom: limitar(a.zoom * factor, ZOOM_MIN, ZOOM_MAX) });
            return;
          }
          setEstado((a) => {
            if (!a) return a;
            const c = new THREE.OrthographicCamera();
            ajustarCamara(c, a, w, h);
            const antes = sueloEn(c, 0, 0);
            const despues = sueloEn(c, (2 * (x - previo.x)) / w, (-2 * (y - previo.y)) / h);
            return { ...a, centro: { x: a.centro.x - (despues.x - antes.x), z: a.centro.z - (despues.z - antes.z) } };
          });
        },
        onPanResponderRelease: () => {
          gesto.current = null;
        },
      }),
    [],
  );

  const destacado = elegido ? infoLugares[elegido].edificio : null;

  return (
    <View
      style={estilos.marco}
      onLayout={(e) => setTamano({ ancho: e.nativeEvent.layout.width, alto: e.nativeEvent.layout.height })}
      {...responder.panHandlers}
    >
      {/* pointerEvents none: los gestos los maneja este componente, no el Canvas. */}
      {ancho > 0 && estado && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible accessibilityLabel="Plano 3D del campus">
          <Canvas camera={camara} frameloop="demand" flat>
            <Repintar llave={puntos} />
            <Escena
              edificios={edificios}
              origen={origen}
              grafo={grafo}
              destacado={destacado}
              bases={bases}
              caja={caja}
              suelo={suelo}
              red={red}
              pilares={pilares}
              ruta={ruta}
              local={local}
              camino={camino}
              usuario={usuario}
            />
          </Canvas>
        </View>
      )}
      {puntos.map(({ lugar, x, y }) => (
        <View key={lugar} style={[estilos.punto, { left: x - toque.minimo / 2, top: y - toque.minimo / 2 }]}>
          <PuntoMapa
            numero={infoLugares[lugar].numero}
            nombre={lugar}
            seleccionado={lugar === elegido}
            alPresionar={() => alElegir(lugar)}
            soloPunto
          />
        </View>
      ))}
      <Text style={estilos.creditos}>© OpenStreetMap</Text>
      <View style={estilos.centrar}>
        <Boton texto="Centrar" variante="secundario" alPresionar={() => setEstado(encuadre())} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  marco: { flex: 1, backgroundColor: colores.tinta, borderWidth: medida.linea, borderColor: colores.borde, overflow: 'hidden' },
  punto: { position: 'absolute' },
  creditos: { ...texto.nota, color: colores.textoSuave, position: 'absolute', left: espacio.s, bottom: espacio.xs },
  centrar: { position: 'absolute', right: espacio.s, bottom: espacio.s },
});
