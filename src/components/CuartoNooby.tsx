import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import type { EstadoNooby } from '../datos/nooby';
import { medida } from '../tema';
import { SpriteNooby, type Animacion } from './SpriteNooby';

export type AccionNooby = 'comer' | 'feliz';

const PX_POR_SEGUNDO = 40;
const PAUSA_MIN_MS = 4000;
const PAUSA_MAX_MS = 8000;
const DORMIR_MS = 30000;

const d = medida.noobyDibujo;
// Nooby se ubica por el borde izquierdo de su dibujo. No sale del cuarto, contando la cola:
// mirando a la izquierda la cola queda a la derecha; mirando a la derecha (volteado), a la izquierda.
const COLA_VOLTEADA = medida.cuarto - d.izquierda - d.ancho - d.cola; // borde izquierdo del dibujo volteado
const MIN = d.izquierda + d.giro - COLA_VOLTEADA;
const MAX = medida.cuarto - d.ancho - d.cola;
const CENTRO = (medida.cuarto - d.ancho) / 2;
const DISTANCIA_MINIMA = d.ancho / 2;
// Patas sobre la alfombra.
export const ARRIBA_NOOBY = medida.alfombra - d.patas;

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
  const izquierda = x - d.izquierda - (volteado ? d.giro : 0);

  return (
    <View style={{ position: 'absolute', left: izquierda, top: ARRIBA_NOOBY }} pointerEvents="none">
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
