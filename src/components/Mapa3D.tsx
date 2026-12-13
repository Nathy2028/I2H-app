import { Canvas, useThree } from '@react-three/fiber/native';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { aLocal, PRECISION_MALA_M, type Edificio, type Grafo, type LatLng } from '../datos/campus';
import { infoLugares, lugares, type Lugar } from '../datos/lugares';
import type { Ubicacion } from '../datos/rutas';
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
const ALTO_RED = 0.1;
const ALTO_RUTA = 0.3;
const RADIO_USUARIO = 4;
const MARGEN_SUELO = 200;
const RELLENO_ENCUADRE = 0.85;

type Punto = { x: number; z: number };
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

function EdificioBloque({ edificio, origen, resaltado }: { edificio: Edificio; origen: LatLng; resaltado: boolean }) {
  const { volumen, aristas } = useMemo(() => {
    const geometria = new THREE.ExtrudeGeometry(figuras(edificio, origen), { depth: edificio.altura, bevelEnabled: false });
    return { volumen: geometria, aristas: new THREE.EdgesGeometry(geometria) };
  }, [edificio, origen]);
  return (
    <group rotation-x={-Math.PI / 2}>
      <mesh geometry={volumen}>
        <meshLambertMaterial color={colores.superficie} />
      </mesh>
      <lineSegments geometry={aristas}>
        <lineBasicMaterial color={resaltado ? colores.primario : colores.borde} />
      </lineSegments>
    </group>
  );
}

// Caja plana de a a b, ya colocada en el mundo (para fusionar toda la red en una sola malla).
function franjaGeometria(a: Punto, b: Punto, ancho: number, alto: number) {
  return new THREE.BoxGeometry(Math.hypot(b.x - a.x, b.z - a.z), 0.2, ancho)
    .rotateY(-Math.atan2(b.z - a.z, b.x - a.x))
    .translate((a.x + b.x) / 2, alto, (a.z + b.z) / 2);
}

function Franja({ a, b, ancho, alto, color }: { a: Punto; b: Punto; ancho: number; alto: number; color: string }) {
  const largo = Math.hypot(b.x - a.x, b.z - a.z);
  return (
    <mesh position={[(a.x + b.x) / 2, alto, (a.z + b.z) / 2]} rotation-y={-Math.atan2(b.z - a.z, b.x - a.x)}>
      <boxGeometry args={[largo, 0.2, ancho]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

type PropsEscena = {
  edificios: Edificio[];
  origen: LatLng;
  destacado: string | null;
  caja: { x0: number; x1: number; z0: number; z1: number };
  red: THREE.BufferGeometry | null;
  local: Punto[];
  camino: number[] | null;
  usuario: Ubicacion | null;
};

// Todo lo que se dibuja. Memorizado: mover o acercar el plano solo cambia la cámara, no vuelve a armar la escena.
const Escena = memo(function Escena({ edificios, origen, destacado, caja, red, local, camino, usuario }: PropsEscena) {
  const usuarioLocal = usuario ? aLocal(usuario, origen) : null;
  const radioError =
    usuario && (usuario.precision === null || usuario.precision > PRECISION_MALA_M) ? usuario.precision ?? PRECISION_MALA_M : 0;
  return (
    <>
      <color attach="background" args={[colores.tinta]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[100, 200, 50]} intensity={1.5} />
      <mesh rotation-x={-Math.PI / 2} position={[(caja.x0 + caja.x1) / 2, 0, (caja.z0 + caja.z1) / 2]}>
        <planeGeometry args={[caja.x1 - caja.x0 + MARGEN_SUELO, caja.z1 - caja.z0 + MARGEN_SUELO]} />
        <meshBasicMaterial color={colores.superficie} />
      </mesh>
      {edificios.map((e) => (
        <EdificioBloque key={e.id} edificio={e} origen={origen} resaltado={e.id === destacado} />
      ))}
      {red && (
        <mesh geometry={red}>
          <meshBasicMaterial color={colores.textoSuave} />
        </mesh>
      )}
      {camino?.slice(1).map((n, i) => (
        <Franja key={`r${i}`} a={local[camino[i]]} b={local[n]} ancho={ANCHO_RUTA} alto={ALTO_RUTA} color={colores.acento} />
      ))}
      {usuarioLocal && (
        <group position={[usuarioLocal.x, 0, usuarioLocal.z]}>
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
  const { height: altoVentana } = useWindowDimensions();
  const alto = Math.round(altoVentana * medida.mapaAlto);
  const [ancho, setAncho] = useState(0);

  const local = useMemo(() => grafo.nodos.map((n) => aLocal(n, origen)), [grafo, origen]);
  const campus = useMemo(
    () => edificios.flatMap((e) => e.contornos.flatMap((c) => c.exterior.map((p) => aLocal(p, origen)))),
    [edificios, origen],
  );
  const caja = useMemo(() => {
    const xs = campus.map((p) => p.x);
    const zs = campus.map((p) => p.z);
    return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
  }, [campus]);
  // Toda la red de caminos en una sola malla: una llamada de dibujo en vez de una por tramo.
  const red = useMemo(
    () =>
      grafo.tramos.length
        ? mergeGeometries(grafo.tramos.map((t) => franjaGeometria(local[t.desde], local[t.hasta], ANCHO_RED, ALTO_RED)))
        : null,
    [grafo, local],
  );
  useEffect(() => () => red?.dispose(), [red]); // fiber no libera geometrías pasadas como prop

  const camara = useMemo(() => Object.assign(new THREE.OrthographicCamera(), { manual: true }), []);
  const [estado, setEstado] = useState<Estado | null>(null);
  const encuadre = () => {
    const puntos = camino && camino.length > 1 ? camino.map((n) => local[n]) : campus;
    return encuadrar(puntos.length ? puntos : [{ x: 0, z: 0 }], ancho, alto);
  };
  // Solo al conocer el tamaño o elegir otro lugar. Las lecturas del GPS cambian la ruta pero no mueven la vista
  // que la persona acomodó; «Centrar» vuelve a encuadrar la ruta actual.
  useEffect(() => {
    if (ancho > 0) setEstado(encuadre());
  }, [ancho, alto, elegido]);

  // Posición en pantalla de cada lugar, recalculada solo cuando se mueve la cámara.
  const puntos = useMemo(() => {
    if (!estado) return [];
    ajustarCamara(camara, estado, ancho, alto);
    return lugares.flatMap((lugar) => {
      const nodo = grafo.entradas[lugar];
      if (nodo === undefined) return [];
      const p = new THREE.Vector3(local[nodo].x, 0, local[nodo].z).project(camara);
      const x = ((p.x + 1) / 2) * ancho;
      const y = ((1 - p.y) / 2) * alto;
      return x < 0 || x > ancho || y < 0 || y > alto ? [] : [{ lugar, x, y }];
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
        onMoveShouldSetPanResponder: () => true,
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
    <View style={[estilos.marco, { height: alto }]} onLayout={(e) => setAncho(e.nativeEvent.layout.width)} {...responder.panHandlers}>
      {/* pointerEvents none: los gestos los maneja este componente, no el Canvas. */}
      {ancho > 0 && estado && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible accessibilityLabel="Plano 3D del campus">
          <Canvas camera={camara} frameloop="demand" flat>
            <Repintar llave={puntos} />
            <Escena
              edificios={edificios}
              origen={origen}
              destacado={destacado}
              caja={caja}
              red={red}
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
  marco: { backgroundColor: colores.tinta, borderWidth: medida.linea, borderColor: colores.borde, overflow: 'hidden' },
  punto: { position: 'absolute' },
  creditos: { ...texto.nota, color: colores.textoSuave, position: 'absolute', left: espacio.s, bottom: espacio.xs },
  centrar: { position: 'absolute', right: espacio.s, bottom: espacio.s },
});
