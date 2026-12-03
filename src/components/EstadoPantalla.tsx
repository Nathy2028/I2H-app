import { LinearGradient } from 'expo-linear-gradient';
import { PixelRatio, StyleSheet, Text, View } from 'react-native';
import { colores, espacio, medida, radio, texto } from '../tema';
import { Boton } from './Boton';
import { dibujos, PixelArt } from './PixelArt';

type Props = { tipo: 'cargando' | 'vacio' | 'error'; mensaje: string; accion?: () => void };

export function EstadoPantalla({ tipo, mensaje, accion }: Props) {
  if (tipo === 'cargando') {
    return (
      <View style={estilos.caja}>
        <BarraCarga />
        <Text style={estilos.nota}>{mensaje}</Text>
      </View>
    );
  }
  if (tipo === 'vacio') {
    return (
      <View style={estilos.caja}>
        <Nooby tamano={medida.nooby} />
        <Text style={estilos.mensaje}>{mensaje}</Text>
      </View>
    );
  }
  return (
    <View style={[estilos.caja, estilos.error]} accessibilityRole="alert">
      <Text style={estilos.textoError}>✕ {mensaje}</Text>
      {accion && <Boton texto="Reintentar" variante="secundario" alPresionar={accion} />}
    </View>
  );
}

// Texto «CARGANDO…» y barra con el único degradado permitido: primario → acento.
export function BarraCarga() {
  return (
    <View style={estilos.carga} accessible accessibilityRole="progressbar" accessibilityLabel="Cargando">
      <Text style={[texto.pixel, { color: colores.textoSuave }]}>Cargando…</Text>
      <View style={estilos.pista}>
        <LinearGradient
          colors={[colores.primario, colores.acento]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={estilos.progreso}
        />
      </View>
    </View>
  );
}

// Nooby del equipo, sin modificar. Cada píxel del dibujo mide un número entero de píxeles de la pantalla.
export function Nooby({ tamano }: { tamano: number }) {
  const densidad = PixelRatio.get();
  const pixel = Math.floor((tamano / dibujos.nooby.alto) * densidad) / densidad;
  return (
    <View
      style={[estilos.nooby, { width: tamano, height: tamano }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Nooby"
    >
      <PixelArt dibujo={dibujos.nooby} pixel={pixel} />
    </View>
  );
}

const estilos = StyleSheet.create({
  nooby: { alignItems: 'center', justifyContent: 'center' },
  caja: {
    alignItems: 'center',
    gap: espacio.m,
    padding: espacio.xl,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  error: { backgroundColor: colores.errorFondo, borderColor: colores.error },
  mensaje: { ...texto.cuerpo, color: colores.texto, textAlign: 'center' },
  nota: { ...texto.nota, color: colores.textoSuave, textAlign: 'center' },
  textoError: { ...texto.tarjeta, color: colores.error, textAlign: 'center' },
  carga: { width: medida.barraCarga, alignItems: 'center', gap: espacio.m },
  pista: { alignSelf: 'stretch', height: espacio.xs, backgroundColor: colores.borde },
  progreso: { width: '55%', height: espacio.xs },
});
