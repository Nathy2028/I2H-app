// Tokens de DESIGN.md, sección 2. Único lugar donde se escriben colores y medidas.
import type { TextStyle } from 'react-native';

export const colores = {
  fondo: '#050307',
  superficie: '#120B1B',
  tinta: '#0B0612',
  borde: '#28262A',
  bordeControl: '#77757A',
  texto: '#FFFFFF',
  textoSuave: '#A5A4A6',
  primario: '#A46CFB',
  sobrePrimario: '#0B0612',
  primarioProfundo: '#5B2BB5',
  primarioSuave: '#281A3D',
  acento: '#5CF000',
  sobreAcento: '#0B0612',
  exito: '#3DDC97',
  exitoFondo: '#0D211B',
  error: '#FF7A7A',
  errorFondo: '#281417',
  aviso: '#FFC24B',
  avisoFondo: '#281E11',
} as const;

export const espacio = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radio = { ninguno: 0, circulo: 999 } as const;

// arrastre: lo que se mueve el dedo antes de que un toque cuente como arrastre (el dedo nunca queda quieto).
export const toque = { minimo: 48, arrastre: 10 } as const;

const bungee = 'Bungee_400Regular';
const dmSans = 'DMSans_400Regular';
const dmSansSemi = 'DMSans_600SemiBold';
const dmSansBold = 'DMSans_700Bold';
const pixel = 'PressStart2P_400Regular';

export const texto = {
  display: { fontFamily: bungee, fontSize: 40, lineHeight: 40, textTransform: 'uppercase' },
  titulo: { fontFamily: bungee, fontSize: 28, lineHeight: 30, textTransform: 'uppercase' },
  subtitulo: { fontFamily: bungee, fontSize: 20, lineHeight: 24, textTransform: 'uppercase' },
  dato: { fontFamily: bungee, fontSize: 20, lineHeight: 20, textTransform: 'uppercase' },
  tarjeta: { fontFamily: dmSansBold, fontSize: 16, lineHeight: 21 },
  cuerpo: { fontFamily: dmSans, fontSize: 16, lineHeight: 24 },
  nota: { fontFamily: dmSans, fontSize: 14, lineHeight: 20 },
  etiqueta: { fontFamily: dmSansBold, fontSize: 12, lineHeight: 16, textTransform: 'uppercase', letterSpacing: 12 * 0.14 },
  // Etiqueta de CampoTexto (DESIGN.md, sección 3): DM Sans 700 · 13, sin mayúsculas.
  etiquetaCampo: { fontFamily: dmSansBold, fontSize: 13, lineHeight: 16 },
  boton: { fontFamily: dmSansBold, fontSize: 15, lineHeight: 15 },
  pestana: { fontFamily: dmSansSemi, fontSize: 11, lineHeight: 14 },
  pixel: { fontFamily: pixel, fontSize: 8, lineHeight: 12, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;

// Bungee crece como máximo 1,3× con el tamaño de texto del sistema (DESIGN.md 2.4).
export const escalaMaximaBungee = 1.3;

// Medidas fijas de componentes que da el brand board (bordes, íconos, imágenes).
export const medida = {
  linea: 2, // bordes de tarjetas, campos y botón secundario
  lineaHuevo: 3,
  lineaAnuncio: 6, // borde izquierdo del anuncio nuevo
  lineaIcono: 2.4,
  icono: 22,
  puntoPestana: 6,
  avatar: 56,
  nooby: 96,
  pixelSplash: 3, // cada píxel del splash art de Nooby (nooby-splash.png) mide 3 puntos: el dibujo queda de 114 × 183
  pixelPerfil: 2, // el mismo splash art en el perfil, a 2 puntos por píxel: 76 × 122 (mínimo de Nooby: 96 de alto)
  logo: 96,
  logoSplash: 200,
  barraCarga: 180,
  horaActividad: 72, // ancho fijo de la hora: «00:00» en Bungee 20 mide ~66
  brillo: 0.45, // opacidad del brillo morado del splash
  velo: 0.85, // opacidad del fondo detrás de una ventana de confirmación
  anchoMaximo: 480, // ancho máximo del contenido en pantallas grandes (web)
  menuAdmin: 240, // ancho del menú lateral del panel de admin
  interruptor: 48, // ancho de la pista del interruptor (sí/no)
  anchoMenuLateral: 768, // desde este ancho, el menú del panel va a la izquierda; antes, arriba
  // Consola de Nooby (spec 06). El cuarto (240) y cada cuadro del sprite (130 × 120) se dibujan a escala 1 de los @2x.
  cuarto: 240,
  huevoAncho: 320,
  huevoAlto: 500,
  huevoArriba: 76, // espacio libre arriba del huevo, donde se angosta, antes de las barras
  botonNooby: 52, // botones circulares de la consola (mínimo 48)
  barraNoobyAncho: 36,
  barraNoobyAlto: 8,
  fruta: 32, // caja de cada fruta del minijuego; el dibujo va abajo y al centro, a su tamaño
  pixelNooby: 2, // cada píxel del dibujo de Nooby y las frutas mide 2 puntos: escala 1 de nooby-final@2x.png
  pixelIcono: 4, // cada píxel de los íconos de diversión y cariño mide 4 puntos (icono-*@4x.png)
  apagado: 0.3, // opacidad de un corazón perdido en el minijuego
  // Fila de la boca abierta en el cuadro «nooby minijuego» de 130 × 120 (medida en nooby-final@2x.png).
  // El resto de medidas del dibujo (ancho, patas) se calculan de los cuadros en SpriteNooby.
  bocaNooby: 72,
  alfombra: 208, // altura de la alfombra en el cuarto: ahí van las patas de Nooby y ahí caen las frutas
  // Mapa 3D (spec 04).
  mapaVelo: 0.2, // opacidad del círculo de error del GPS
  mapaVidrio: 0.25, // opacidad de los edificios del plano: se ve la ruta por dentro y por detrás
} as const;
