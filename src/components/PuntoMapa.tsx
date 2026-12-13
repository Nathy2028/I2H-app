import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, espacio, medida, radio, texto, toque } from '../tema';

// soloPunto: sin línea ni etiqueta, para dibujarlo encima del plano 3D.
type Props = { numero: number; nombre: string; seleccionado?: boolean; alPresionar?: () => void; soloPunto?: boolean };

// Punto de 32 con su número, unido por una línea punteada a la etiqueta del lugar. Zona tocable de 48.
export function PuntoMapa({ numero, nombre, seleccionado = false, alPresionar, soloPunto = false }: Props) {
  return (
    <Pressable
      onPress={alPresionar}
      accessibilityRole="button"
      accessibilityLabel={`${numero}. ${nombre}`}
      accessibilityState={{ selected: seleccionado }}
      style={estilos.fila}
    >
      <View style={estilos.zona}>
        <View style={[estilos.punto, seleccionado && estilos.seleccionado]}>
          <Text style={[estilos.numero, seleccionado && estilos.numeroSeleccionado]}>{numero}</Text>
        </View>
      </View>
      {!soloPunto && (
        <>
          <View style={estilos.linea} />
          <View style={estilos.etiqueta}>
            <Text style={estilos.nombre}>{nombre}</Text>
          </View>
        </>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', minHeight: toque.minimo },
  zona: { width: toque.minimo, height: toque.minimo, alignItems: 'center', justifyContent: 'center' },
  punto: {
    width: espacio.xxl,
    height: espacio.xxl,
    borderRadius: radio.circulo,
    backgroundColor: colores.primario,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seleccionado: { backgroundColor: colores.acento },
  numero: { ...texto.tarjeta, color: colores.sobrePrimario },
  numeroSeleccionado: { color: colores.sobreAcento },
  linea: { width: espacio.xl, borderTopWidth: medida.linea, borderStyle: 'dashed', borderColor: colores.textoSuave },
  etiqueta: {
    paddingVertical: espacio.s - medida.linea,
    paddingHorizontal: espacio.m,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  nombre: { ...texto.etiquetaCampo, color: colores.texto },
});
