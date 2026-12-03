import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SUBE_POR_FRUTA } from '../datos/nooby';
import { colores, espacio, medida, texto } from '../tema';
import { dibujos, PixelArt } from './PixelArt';
import { arribaDe, cajas, SpriteNooby } from './SpriteNooby';

// Minijuego «atrapa las frutas» (spec 06). Las frutas salen del mismo sheet de Nooby.
const TIPOS = ['arandano', 'pina', 'banano', 'fresa'] as const;
type TipoFruta = (typeof TIPOS)[number];

const VIDAS = 3;
const NOOBY_PX_POR_SEGUNDO = 120;
const FRUTA_PX_POR_SEGUNDO = 60;
const CADA_CUANTAS_ACELERA = 5;
const ACELERACION = 1.1;
const MS_ENTRE_FRUTAS = 1200;
const MS_MAS_UNO = 700;
const MS_PARPADEO = 900;
const MS_UN_PARPADEO = 150;
const MS_RESULTADO = 2000;
const MS_MAXIMO_POR_PASO = 50;

// En el juego, x es el borde izquierdo del dibujo de Nooby (no del cuadro), que va de pared a pared.
// La colisión usa el ancho del dibujo.
const gato = cajas.bocaAbierta;
const ANCHO_GATO = gato.derecha - gato.izquierda;
const ARRIBA_NOOBY = arribaDe('bocaAbierta');
const MIN = 0;
const MAX = medida.cuarto - ANCHO_GATO;
const BOCA = ARRIBA_NOOBY + medida.bocaNooby;
const PISO = medida.alfombra;
const BORDE_BOCA = espacio.xs; // la fruta entra si su centro cae sobre el gato, sin contar este borde

type Fruta = { id: number; tipo: TipoFruta; x: number; y: number; pasoBoca: boolean };
type Juego = {
  fin: boolean;
  reloj: number; // ms de juego; se detiene en pausa
  x: number;
  frutas: Fruta[];
  atrapadas: number;
  vidas: number;
  perdidas: number[]; // momento (reloj) en que se perdió cada vida
  masUno: { id: number; x: number; t: number }[];
  proxima: number;
  ids: number;
};

export const nuevoJuego = (): Juego => ({
  fin: false,
  reloj: 0,
  x: (medida.cuarto - ANCHO_GATO) / 2,
  frutas: [],
  atrapadas: 0,
  vidas: VIDAS,
  perdidas: [],
  masUno: [],
  proxima: 0,
  ids: 0,
});

export function avanzar(j: Juego, dt: number, direccion: number) {
  j.reloj += dt;
  j.x = Math.min(MAX, Math.max(MIN, j.x + (direccion * NOOBY_PX_POR_SEGUNDO * dt) / 1000));

  while (j.reloj >= j.proxima) {
    j.frutas.push({
      id: j.ids++,
      tipo: TIPOS[Math.floor(Math.random() * TIPOS.length)],
      x: Math.random() * (medida.cuarto - medida.fruta),
      y: -medida.fruta,
      pasoBoca: false,
    });
    j.proxima += MS_ENTRE_FRUTAS;
  }

  const velocidad = FRUTA_PX_POR_SEGUNDO * ACELERACION ** Math.floor(j.atrapadas / CADA_CUANTAS_ACELERA);
  const quedan: Fruta[] = [];
  for (const f of j.frutas) {
    f.y += (velocidad * dt) / 1000;
    const abajo = f.y + medida.fruta;
    if (!f.pasoBoca && abajo >= BOCA) {
      f.pasoBoca = true;
      const centro = f.x + medida.fruta / 2;
      if (centro >= j.x + BORDE_BOCA && centro <= j.x + ANCHO_GATO - BORDE_BOCA) {
        j.atrapadas += 1;
        j.masUno.push({ id: f.id, x: j.x, t: j.reloj });
        continue;
      }
    }
    if (abajo >= PISO) {
      j.vidas -= 1;
      j.perdidas.push(j.reloj);
      continue;
    }
    quedan.push(f);
  }
  j.frutas = quedan;
  j.masUno = j.masUno.filter((m) => j.reloj - m.t < MS_MAS_UNO);
  if (j.vidas <= 0) j.fin = true;
}

/**
 * Bucle del juego con requestAnimationFrame. Se pausa con `enPausa` (al salir de la pestaña).
 * Al terminar llama a `alTerminar` con las frutas atrapadas y, 2 segundos después, a `alVolver`.
 */
export function useMinijuego(enPausa: boolean, alTerminar: (frutas: number) => void, alVolver: () => void) {
  const juego = useRef<Juego>(nuevoJuego());
  const direccion = useRef(0);
  const [, setCuadro] = useState(0);
  const [fin, setFin] = useState(false);
  const avisos = useRef({ alTerminar, alVolver });
  avisos.current = { alTerminar, alVolver };

  useEffect(() => {
    if (enPausa || fin) return;
    let ultimo: number | null = null;
    let id = 0;
    const paso = (t: number) => {
      const dt = ultimo === null ? 0 : Math.min(t - ultimo, MS_MAXIMO_POR_PASO);
      ultimo = t;
      avanzar(juego.current, dt, direccion.current);
      setCuadro((n) => n + 1);
      if (juego.current.fin) {
        setFin(true);
        return;
      }
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [enPausa, fin]);

  // Fin: se guarda la diversión y, tras mostrar el resultado 2 segundos, se vuelve al cuarto.
  useEffect(() => {
    if (!fin) return;
    avisos.current.alTerminar(juego.current.atrapadas);
    const t = setTimeout(() => avisos.current.alVolver(), MS_RESULTADO);
    return () => clearTimeout(t);
  }, [fin]);

  // Cada vez que se abre el minijuego empieza una partida nueva.
  const empezar = useCallback(() => {
    juego.current = nuevoJuego();
    direccion.current = 0;
    setFin(false);
  }, []);

  const salir = useCallback(() => {
    juego.current.fin = true;
    setFin(true);
  }, []);

  return {
    juego: juego.current,
    mover: (dir: -1 | 0 | 1) => {
      direccion.current = dir;
    },
    empezar,
    salir,
  };
}

export function MinijuegoFrutas({ juego }: { juego: Juego }) {
  const perdidaEn = (i: number) => juego.perdidas[VIDAS - 1 - i];
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={{ position: 'absolute', left: juego.x - gato.izquierda, top: ARRIBA_NOOBY }}>
        <SpriteNooby animacion="bocaAbierta" />
      </View>

      {juego.frutas.map((f) => (
        <View key={f.id} style={[estilos.fruta, { left: f.x, top: f.y }]}>
          <PixelArt dibujo={dibujos[f.tipo]} pixel={medida.pixelNooby} />
        </View>
      ))}

      {juego.masUno.map((m) => {
        const avance = (juego.reloj - m.t) / MS_MAS_UNO;
        return (
          <Text
            key={m.id}
            style={[
              estilos.masUno,
              { left: m.x, top: BOCA - espacio.xl - avance * espacio.xl, opacity: 1 - avance },
            ]}
          >
            +1
          </Text>
        );
      })}

      <View
        style={estilos.marcador}
        accessible
        accessibilityLabel={`Vidas: ${juego.vidas} de ${VIDAS}. Frutas atrapadas: ${juego.atrapadas}.`}
        accessibilityLiveRegion="polite"
      >
        <View style={estilos.vidas}>
          {Array.from({ length: VIDAS }, (_, i) => {
            // Los corazones se apagan de derecha a izquierda; el que se acaba de perder parpadea.
            const momento = perdidaEn(i);
            let opacidad = 1;
            if (momento !== undefined) {
              const desde = juego.reloj - momento;
              const encendido = desde < MS_PARPADEO && Math.floor(desde / MS_UN_PARPADEO) % 2 === 1;
              opacidad = encendido ? 1 : medida.apagado;
            }
            return (
              <View key={i} style={{ opacity: opacidad }}>
                <PixelArt dibujo={dibujos.carino} pixel={medida.pixelIcono} />
              </View>
            );
          })}
        </View>
        <Text style={estilos.puntos}>{juego.atrapadas}</Text>
      </View>

      {juego.fin && (
        <View
          style={estilos.resultado}
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel={`Fin. ${juego.atrapadas} frutas. Más ${juego.atrapadas * SUBE_POR_FRUTA} de diversión.`}
        >
          <Text style={estilos.textoResultado}>Fin · {juego.atrapadas} frutas</Text>
          <Text style={estilos.textoResultado}>+{juego.atrapadas * SUBE_POR_FRUTA} diversión</Text>
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  fruta: {
    position: 'absolute',
    width: medida.fruta,
    height: medida.fruta,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  masUno: { ...texto.pixel, position: 'absolute', width: ANCHO_GATO, textAlign: 'center', color: colores.texto },
  marcador: {
    position: 'absolute',
    top: espacio.s,
    left: espacio.s,
    flexDirection: 'row',
    gap: espacio.m,
    alignItems: 'center',
  },
  vidas: { flexDirection: 'row', gap: espacio.xs },
  puntos: { ...texto.pixel, color: colores.texto },
  resultado: {
    position: 'absolute',
    left: espacio.l,
    right: espacio.l,
    top: espacio.xxxl + espacio.xl,
    padding: espacio.m,
    gap: espacio.s,
    alignItems: 'center',
    backgroundColor: colores.tinta,
    borderWidth: medida.linea,
    borderColor: colores.primario,
  },
  textoResultado: { ...texto.pixel, color: colores.texto, textAlign: 'center' },
});
