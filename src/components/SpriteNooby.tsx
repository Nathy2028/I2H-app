import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import datos from '../../assets/nooby/nooby-animaciones.json';
import { medida } from '../tema';
import { cuadrosNooby, PixelArt } from './PixelArt';

export type Animacion = keyof typeof datos.animaciones;
type Definicion = { cuadros: number[]; msPorCuadro: number; repetir: boolean };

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

  return (
    <View
      style={{
        width: datos.cuadro,
        height: datos.cuadro,
        // Siempre un arreglo: si pasa de arreglo a undefined, Fabric recibe null y falla.
        transform: [{ scaleX: mirandoDerecha ? -1 : 1 }],
      }}
      pointerEvents="none"
    >
      <PixelArt dibujo={cuadrosNooby[cuadro]} pixel={medida.pixelNooby} />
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
