import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import type { EstadoNooby } from '../datos/nooby';
import { medida } from '../tema';
import { arribaDe, cajas, cuadroNooby, SpriteNooby, type Animacion } from './SpriteNooby';

export type AccionNooby = 'comer' | 'feliz';

const PX_POR_SEGUNDO = 40;
const PAUSA_MIN_MS = 4000;
const PAUSA_MAX_MS = 8000;
const DORMIR_MS = 30000;

// x es el borde izquierdo del cuadro (130 × 120) en el cuarto. Los límites usan el ancho del dibujo, no el del
// cuadro: juntando todas las animaciones (la cola al caminar, el corazón de feliz), el dibujo no sale del cuarto.
const todas = Object.values(cajas);
const MIN = -Math.min(...todas.map((c) => c.izquierda));
const MAX = medida.cuarto - Math.max(...todas.map((c) => c.derecha));
const parado = cajas.idle;
const CENTRO = (medida.cuarto - (parado.derecha - parado.izquierda)) / 2 - parado.izquierda;
const DISTANCIA_MINIMA = (parado.derecha - parado.izquierda) / 2;
// Al voltear caminarLado (mirando a la derecha), el cuadro se refleja sobre su centro. Este corrimiento deja el
// dibujo volteado en el mismo lugar que el sin voltear, para que no salte ni salga del cuarto.
const caminar = cajas.caminarLado;
const GIRO = caminar.izquierda - (cuadroNooby.ancho - caminar.derecha);

type Props = {
  estado: EstadoNooby;
  accion: AccionNooby | null;
  alTerminarAccion: () => void;
  /** Cambia cada vez que se toca un botón: despierta a Nooby y reinicia la cuenta para dormir. */
  ultimoToque: number;
  /** false cuando la pestaña no está a la vista. */
  activo: boolean;
  /** «Reducir movimiento»: no pasea y no se anima. */
  quieto: boolean;
};

export function CuartoNooby({ estado, accion, alTerminarAccion, ultimoToque, activo, quieto }: Props) {
  const [x, setX] = useState(CENTRO);
  const [destino, setDestino] = useState<number | null>(null);
  const [mirandoDerecha, setMirandoDerecha] = useState(false);
  const [dormido, setDormido] = useState(false);
  const xActual = useRef(CENTRO);
  xActual.current = x;

  const puedeMoverse = activo && !quieto && estado === 'bien' && !dormido && accion === null;

  // Dormir: 30 s sin tocar un botón (solo cuando está bien). Tocar un botón lo despierta.
  useEffect(() => {
    setDormido(false);
    if (!activo || estado !== 'bien') return;
    const t = setTimeout(() => setDormido(true), DORMIR_MS);
    return () => clearTimeout(t);
  }, [ultimoToque, activo, estado]);

  // Si come, está feliz, se pone triste, se duerme o se cambia de pestaña, deja de caminar.
  useEffect(() => {
    if (!puedeMoverse) setDestino(null);
  }, [puedeMoverse]);

  // Cada 4 a 8 segundos elige un punto del piso y camina hasta allí.
  useEffect(() => {
    if (!puedeMoverse || destino !== null) return;
    const espera = PAUSA_MIN_MS + Math.random() * (PAUSA_MAX_MS - PAUSA_MIN_MS);
    const t = setTimeout(() => {
      let nuevo = MIN + Math.random() * (MAX - MIN);
      if (Math.abs(nuevo - xActual.current) < DISTANCIA_MINIMA) {
        nuevo = xActual.current > CENTRO ? MIN : MAX;
      }
      setMirandoDerecha(nuevo > xActual.current);
      setDestino(nuevo);
    }, espera);
    return () => clearTimeout(t);
  }, [puedeMoverse, destino]);

  // Camina a unos 40 px por segundo; al llegar vuelve a idle.
  useEffect(() => {
    if (destino === null) return;
    let ultimo: number | null = null;
    let id = 0;
    const paso = (t: number) => {
      const dt = ultimo === null ? 0 : Math.min(t - ultimo, 100);
      ultimo = t;
      const avance = (PX_POR_SEGUNDO * dt) / 1000;
      const restante = destino - xActual.current;
      if (Math.abs(restante) <= avance) {
        xActual.current = destino;
        setX(destino);
        setDestino(null);
        return;
      }
      xActual.current += Math.sign(restante) * avance;
      setX(xActual.current);
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [destino]);

  let animacion: Animacion = 'idle';
  if (estado === 'muerto') animacion = 'muerto';
  else if (accion) animacion = accion;
  else if (estado === 'triste') animacion = 'triste';
  else if (dormido) animacion = 'dormir';
  else if (destino !== null) animacion = 'caminarLado';

  const volteado = animacion === 'caminarLado' && mirandoDerecha;
  const izquierda = x + (volteado ? GIRO : 0);

  return (
    <View style={{ position: 'absolute', left: izquierda, top: arribaDe(animacion) }} pointerEvents="none">
      <SpriteNooby
        animacion={animacion}
        mirandoDerecha={volteado}
        veces={accion === 'feliz' ? 2 : 1}
        alTerminar={accion ? alTerminarAccion : undefined}
        quieto={quieto || !activo}
      />
    </View>
  );
}
