import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Barras } from '../datos/nooby';
import { colores, espacio, medida, radio, texto } from '../tema';
import { dibujos, PixelArt, type Dibujo } from './PixelArt';

// cuarto@2x.png ampliado ×4 sin suavizar (scripts/pixel-art.cjs).
const cuarto = require('../../assets/nooby/cuarto-nitido.png');
const nombres: Record<keyof Barras, string> = { comida: 'Comida', diversion: 'Diversión', carino: 'Cariño' };
// La fresa del sheet de Nooby es el ícono de la comida; los otros dos son íconos @4x.
const iconos: Record<keyof Barras, { dibujo: Dibujo; pixel: number }> = {
  comida: { dibujo: dibujos.fresa, pixel: medida.pixelNooby },
  diversion: { dibujo: dibujos.diversion, pixel: medida.pixelIcono },
  carino: { dibujo: dibujos.carino, pixel: medida.pixelIcono },
};

export type BotonConsola = {
  /** Texto pixel debajo del botón (COMER, ◀…). */
  etiqueta: string;
  /** Nombre completo para el lector de pantalla. */
  etiquetaAccesible: string;
  alPresionar?: () => void;
  /** En el minijuego, el botón mueve a Nooby mientras se mantiene presionado. */
  alMantener?: () => void;
  alSoltar?: () => void;
};

type Props = {
  barras: Barras;
  botones: [BotonConsola, BotonConsola, BotonConsola];
  deshabilitado?: boolean;
  /** Lo que pasa dentro del cuarto: Nooby o el minijuego. */
  children: ReactNode;
};

// Brillo alrededor del huevo, como el del splash.
const BRILLO = espacio.xl;
const ANCHO = medida.huevoAncho + BRILLO * 2;
const ALTO = medida.huevoAlto + BRILLO * 2;

// Huevo: más angosto arriba, más ancho abajo (boceto «Cuida a Nooby»).
function huevo(w: number, h: number) {
  const l = medida.lineaHuevo / 2;
  const x0 = BRILLO + l;
  const y0 = BRILLO + l;
  const a = w - l * 2;
  const b = h - l * 2;
  const p = (fx: number, fy: number) => `${x0 + a * fx},${y0 + b * fy}`;
  return [
    `M${p(0.5, 0)}`,
    `C${p(0.97, 0)} ${p(1, 0.3)} ${p(1, 0.58)}`,
    `C${p(1, 0.86)} ${p(0.8, 1)} ${p(0.5, 1)}`,
    `C${p(0.2, 1)} ${p(0, 0.86)} ${p(0, 0.58)}`,
    `C${p(0, 0.3)} ${p(0.03, 0)} ${p(0.5, 0)}`,
    'Z',
  ].join(' ');
}

export function ConsolaNooby({ barras, botones, deshabilitado = false, children }: Props) {
  return (
    <View style={estilos.contenedor}>
      <Svg width={ANCHO} height={ALTO} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="brilloHuevo" cx="50%" cy="50%" r="50%">
            <Stop offset="0.7" stopColor={colores.primario} stopOpacity={medida.brillo} />
            <Stop offset="1" stopColor={colores.primario} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={ANCHO} height={ALTO} fill="url(#brilloHuevo)" />
        <Path
          d={huevo(medida.huevoAncho, medida.huevoAlto)}
          fill={colores.tinta}
          stroke={colores.primario}
          strokeWidth={medida.lineaHuevo}
        />
      </Svg>

      <View style={estilos.barras}>
        {(Object.keys(nombres) as (keyof Barras)[]).map((campo) => {
          const valor = Math.round(barras[campo]);
          return (
            <View
              key={campo}
              style={estilos.barra}
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel={`${nombres[campo]}: ${valor} de 100`}
              accessibilityValue={{ min: 0, max: 100, now: valor }}
            >
              <PixelArt dibujo={iconos[campo].dibujo} pixel={iconos[campo].pixel} />
              <View style={estilos.pista}>
                <View style={[estilos.relleno, { width: `${valor}%` }]} />
              </View>
            </View>
          );
        })}
      </View>

      <View style={estilos.pantalla}>
        <View style={estilos.cuarto}>
          <Image source={cuarto} fadeDuration={0} style={estilos.imagenCuarto} />
          {children}
        </View>
      </View>

      <View style={estilos.botones}>
        {botones.map((b) => (
          <View key={b.etiquetaAccesible} style={estilos.columnaBoton}>
            <Pressable
              onPress={b.alPresionar}
              onPressIn={b.alMantener}
              onPressOut={b.alSoltar}
              disabled={deshabilitado}
              accessibilityRole="button"
              accessibilityLabel={b.etiquetaAccesible}
              accessibilityState={{ disabled: deshabilitado }}
              style={({ pressed }) => [
                estilos.boton,
                pressed && estilos.botonPresionado,
                deshabilitado && estilos.botonDeshabilitado,
              ]}
            />
            <Text
              style={[estilos.etiqueta, deshabilitado && estilos.etiquetaDeshabilitada]}
              importantForAccessibility="no"
              accessibilityElementsHidden
            >
              {b.etiqueta}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    width: ANCHO,
    height: ALTO,
    alignSelf: 'center',
    alignItems: 'center',
    paddingTop: BRILLO + medida.huevoArriba,
    gap: espacio.m,
  },
  barras: {
    width: medida.cuarto,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barra: { flexDirection: 'row', alignItems: 'center', gap: espacio.xs },
  pista: {
    width: medida.barraNoobyAncho,
    height: medida.barraNoobyAlto,
    borderWidth: medida.linea / 2,
    borderColor: colores.texto,
  },
  relleno: { height: '100%', backgroundColor: colores.texto },
  pantalla: { borderWidth: medida.lineaHuevo, borderColor: colores.primario },
  cuarto: { width: medida.cuarto, height: medida.cuarto, overflow: 'hidden' },
  imagenCuarto: { position: 'absolute', width: medida.cuarto, height: medida.cuarto },
  botones: { flexDirection: 'row', gap: espacio.xl, alignItems: 'flex-start' },
  columnaBoton: { alignItems: 'center', gap: espacio.s },
  boton: {
    width: medida.botonNooby,
    height: medida.botonNooby,
    borderRadius: radio.circulo,
    borderWidth: medida.lineaHuevo,
    borderColor: colores.primario,
    backgroundColor: colores.primarioSuave,
  },
  botonPresionado: { backgroundColor: colores.primarioProfundo },
  botonDeshabilitado: { borderColor: colores.borde, backgroundColor: colores.superficie },
  etiqueta: { ...texto.pixel, color: colores.texto },
  etiquetaDeshabilitada: { color: colores.textoSuave },
});
