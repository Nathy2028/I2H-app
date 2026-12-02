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

export const toque = { minimo: 48 } as const;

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
  noobySplash: 150,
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
  // Consola de Nooby (spec 06). El cuarto y cada cuadro del sprite miden 240: se dibujan a escala 1.
  cuarto: 240,
  huevoAncho: 320,
  huevoAlto: 500,
  huevoArriba: 76, // espacio libre arriba del huevo, donde se angosta, antes de las barras
  botonNooby: 52, // botones circulares de la consola (mínimo 48)
  barraNoobyAncho: 36,
  barraNoobyAlto: 8,
  fruta: 32, // caja de cada fruta del minijuego; la imagen va abajo y al centro, a su tamaño
  // Tamaño de las imágenes @4x de assets/nooby/, en píxeles del archivo: se dibujan así, a escala 1.
  // (Metro lee «@4x» como densidad y sin esto las mostraría a un cuarto de su tamaño.)
  imagenNooby: {
    comida: { width: 24, height: 24 },
    diversion: { width: 36, height: 32 },
    carino: { width: 28, height: 28 },
    arandano: { width: 24, height: 24 },
    pina: { width: 20, height: 32 },
    banano: { width: 28, height: 24 },
    fresa: { width: 24, height: 24 },
  },
  apagado: 0.3, // opacidad de un corazón perdido en el minijuego
  // Dónde está el dibujo de Nooby dentro de su cuadro de 240 (medido en nooby-sheet@4x.png).
  noobyDibujo: {
    izquierda: 80, // borde izquierdo del gato en el cuadro
    ancho: 60, // ancho del gato parado
    cola: 40, // lo que suma la cola al caminar de lado (el cuadro llega a 100 de ancho)
    giro: 16, // corrimiento al mirar a la derecha, para que el cuerpo no salte al voltearse
    patas: 152, // fila de las patas en el cuadro
    boca: 118, // fila de la boca en el cuadro bocaAbierta
  },
  alfombra: 200, // altura de la alfombra en el cuarto: ahí van las patas de Nooby y ahí caen las frutas
} as const;
