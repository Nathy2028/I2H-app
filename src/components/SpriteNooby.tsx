import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import hoja from '../../assets/nooby/nooby-final.json';
import { medida } from '../tema';
import { cuadrosNooby, PixelArt, type Dibujo } from './PixelArt';

// Etiqueta de Aseprite de cada animación (spec 06).
const ETIQUETAS = {
  idle: 'idle',
  dormir: 'zzz',
  caminarLado: 'Caminar de lado',
  feliz: 'Feli',
  triste: 'tite',
  comer: 'comer',
  muerto: 'Nooby muerto',
  bocaAbierta: 'nooby minijuego',
} as const;
export type Animacion = keyof typeof ETIQUETAS;
const NO_SE_REPITEN: readonly Animacion[] = ['comer', 'feliz'];

type Cuadro = { dibujo: Dibujo; ms: number };

// Cada animación se arma con los nombres de los cuadros («Nooby final #idle 0.aseprite», «#idle 1»…), en orden.
// No se usan from/to de frameTags: esos números están corridos en uno.
const NOMBRE = /#(.+?)(?: (\d+))?\.aseprite$/;
function armarAnimaciones() {
  const porEtiqueta = new Map<string, { n: number; cuadro: Cuadro }[]>();
  for (const [nombre, datos] of Object.entries(hoja.frames)) {
    const partes = NOMBRE.exec(nombre);
    if (!partes || !cuadrosNooby[nombre]) continue;
    const lista = porEtiqueta.get(partes[1]) ?? [];
    lista.push({ n: Number(partes[2] ?? 0), cuadro: { dibujo: cuadrosNooby[nombre], ms: datos.duration } });
    porEtiqueta.set(partes[1], lista);
  }
  const animaciones = {} as Record<Animacion, Cuadro[]>;
  for (const animacion of Object.keys(ETIQUETAS) as Animacion[]) {
    const lista = porEtiqueta.get(ETIQUETAS[animacion]) ?? [];
    animaciones[animacion] = lista.sort((a, b) => a.n - b.n).map((c) => c.cuadro);
  }
  return animaciones;
}
const animaciones = armarAnimaciones();

/** Tamaño del cuadro en puntos (130 × 120). */
const primero = animaciones.idle[0].dibujo;
export const cuadroNooby = { ancho: primero.ancho * medida.pixelNooby, alto: primero.alto * medida.pixelNooby };

/** Dónde está el dibujo dentro del cuadro, en puntos, juntando todos los cuadros de la animación. */
export type Caja = { izquierda: number; derecha: number; abajo: number };
function cajaDe(cuadros: Cuadro[]): Caja {
  const caja = { izquierda: Infinity, derecha: 0, abajo: 0 };
  for (const { dibujo } of cuadros)
    for (const [, r] of dibujo.capas)
      for (let i = 0; i < r.length; i += 4) {
        caja.izquierda = Math.min(caja.izquierda, r[i]);
        caja.derecha = Math.max(caja.derecha, r[i] + r[i + 2]);
        caja.abajo = Math.max(caja.abajo, r[i + 1] + r[i + 3]);
      }
  const p = medida.pixelNooby;
  return { izquierda: caja.izquierda * p, derecha: caja.derecha * p, abajo: caja.abajo * p };
}
export const cajas = Object.fromEntries(
  (Object.keys(animaciones) as Animacion[]).map((a) => [a, cajaDe(animaciones[a])]),
) as Record<Animacion, Caja>;

/** Lo alto del cuadro en el cuarto para que el borde de abajo del dibujo (las patas) quede sobre la alfombra. */
export const arribaDe = (animacion: Animacion) => medida.alfombra - cajas[animacion].abajo;

type Props = {
  animacion: Animacion;
  /** El dibujo de caminarLado mira a la izquierda; con esto se voltea. */
  mirandoDerecha?: boolean;
  /** Solo para animaciones que no se repiten (comer, feliz). */
  alTerminar?: () => void;
  /** Cuántas veces se reproduce una animación que no se repite (feliz va 2 veces). */
  veces?: number;
  /** Con «reducir movimiento»: se queda en el primer cuadro. */
  quieto?: boolean;
};

export function SpriteNooby({ animacion, mirandoDerecha = false, alTerminar, veces = 1, quieto = false }: Props) {
  const cuadros = animaciones[animacion];
  const repetir = !NO_SE_REPITEN.includes(animacion);
  const [paso, setPaso] = useState({ animacion, n: 0 });
  const terminar = useRef(alTerminar);
  terminar.current = alTerminar;

  useEffect(() => {
    setPaso({ animacion, n: 0 });
    const total = cuadros.length * veces;
    if (quieto) {
      // Sin movimiento, igual avisa al terminar para volver a idle o a triste.
      if (repetir) return;
      const ms = cuadros.reduce((suma, c) => suma + c.ms, 0) * veces;
      const t = setTimeout(() => terminar.current?.(), ms);
      return () => clearTimeout(t);
    }
    if (repetir && cuadros.length === 1) return;
    // Cada cuadro dura su «duration» del JSON.
    let n = 0;
    let t: ReturnType<typeof setTimeout>;
    const siguiente = () => {
      t = setTimeout(() => {
        n += 1;
        if (!repetir && n >= total) {
          terminar.current?.();
          return;
        }
        setPaso({ animacion, n });
        siguiente();
      }, cuadros[n % cuadros.length].ms);
    };
    siguiente();
    return () => clearTimeout(t);
  }, [animacion, veces, quieto, cuadros, repetir]);

  // Si la animación acaba de cambiar, todavía no corrió el efecto: se muestra su primer cuadro.
  const n = paso.animacion === animacion ? paso.n : 0;
  const cuadro = cuadros[n % cuadros.length];

  return (
    <View
      style={{
        width: cuadroNooby.ancho,
        height: cuadroNooby.alto,
        // Siempre un arreglo: si pasa de arreglo a undefined, Fabric recibe null y falla.
        transform: [{ scaleX: mirandoDerecha ? -1 : 1 }],
      }}
      pointerEvents="none"
    >
      <PixelArt dibujo={cuadro.dibujo} pixel={medida.pixelNooby} />
    </View>
  );
}

/** «Reducir movimiento» del sistema (DESIGN.md, sección 7). */
export function useReducirMovimiento() {
  const [reducir, setReducir] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducir).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducir);
    return () => sub.remove();
  }, []);
  return reducir;
}
