import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, View } from 'react-native';
import datos from '../../assets/nooby/nooby-animaciones.json';

const hoja = require('../../assets/nooby/nooby-sheet.png');

export type Animacion = keyof typeof datos.animaciones;
type Definicion = { cuadros: number[]; msPorCuadro: number; repetir: boolean };

// Medidas del sheet en cuadrícula, tomadas del JSON: 6 columnas de cuadros de 240.
const CUADRO = datos.cuadro;
const ANCHO_HOJA = CUADRO * datos.columnas;
const ALTO_HOJA = CUADRO * Math.ceil(datos.totalCuadros / datos.columnas);

type Props = {
  animacion: Animacion;
  /** 1 (240 × 240) o 0,5 (120 × 120): así el pixel art no se suaviza. */
  escala?: 1 | 0.5;
  /** El dibujo de caminarLado mira a la izquierda; con esto se voltea. */
  mirandoDerecha?: boolean;
  /** Solo para animaciones que no se repiten (comer, feliz). */
  alTerminar?: () => void;
  /** Cuántas veces se reproduce una animación que no se repite (feliz va 2 veces). */
  veces?: number;
  /** Con «reducir movimiento»: se queda en el primer cuadro. */
  quieto?: boolean;
};

export function SpriteNooby({ animacion, escala = 1, mirandoDerecha = false, alTerminar, veces = 1, quieto = false }: Props) {
  const def: Definicion = datos.animaciones[animacion];
  const [paso, setPaso] = useState({ animacion, n: 0 });
  const terminar = useRef(alTerminar);
  terminar.current = alTerminar;

  useEffect(() => {
    setPaso({ animacion, n: 0 });
    const total = def.cuadros.length * veces;
    if (quieto) {
      // Sin movimiento, igual avisa al terminar para volver a idle o a triste.
      if (def.repetir) return;
      const t = setTimeout(() => terminar.current?.(), total * def.msPorCuadro);
      return () => clearTimeout(t);
    }
    if (def.repetir && def.cuadros.length === 1) return;
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      if (!def.repetir && n >= total) {
        clearInterval(id);
        terminar.current?.();
        return;
      }
      setPaso({ animacion, n });
    }, def.msPorCuadro);
    return () => clearInterval(id);
  }, [animacion, veces, quieto, def]);

  // Si la animación acaba de cambiar, todavía no corrió el efecto: se muestra su primer cuadro.
  const n = paso.animacion === animacion ? paso.n : 0;
  const cuadro = def.cuadros[n % def.cuadros.length];
  const x = (cuadro % datos.columnas) * CUADRO;
  const y = Math.floor(cuadro / datos.columnas) * CUADRO;
  const lado = CUADRO * escala;

  return (
    <View
      style={{
        width: lado,
        height: lado,
        overflow: 'hidden',
        // Siempre un arreglo: si pasa de arreglo a undefined, Fabric recibe null y falla.
        transform: [{ scaleX: mirandoDerecha ? -1 : 1 }],
      }}
      pointerEvents="none"
    >
      <Image
        source={hoja}
        fadeDuration={0}
        style={{
          position: 'absolute',
          width: ANCHO_HOJA * escala,
          height: ALTO_HOJA * escala,
          left: -x * escala,
          top: -y * escala,
        }}
      />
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
