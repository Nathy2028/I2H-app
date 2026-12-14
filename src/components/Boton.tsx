import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colores, espacio, medida, radio, texto, toque } from '../tema';

type Props = {
  texto: string;
  alPresionar: () => void;
  variante?: 'primario' | 'secundario' | 'texto';
  deshabilitado?: boolean;
  cargando?: boolean;
  anchoCompleto?: boolean;
  /** Para selectores (por ejemplo, el día de la agenda): lo anuncia el lector de pantalla. */
  seleccionado?: boolean;
  etiquetaAccesible?: string;
  flex?: boolean;
  /** Acción que no se deshace fácil (por ejemplo, «Eliminar mi cuenta»): el texto va en `error`. */
  peligro?: boolean;
};

export function Boton({
  texto: contenido,
  alPresionar,
  variante = 'primario',
  deshabilitado = false,
  cargando = false,
  anchoCompleto = false,
  seleccionado,
  etiquetaAccesible,
  flex = false,
  peligro = false,
}: Props) {
  const inactivo = deshabilitado || cargando;
  return (
    <Pressable
      onPress={alPresionar}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={etiquetaAccesible ?? contenido}
      accessibilityState={{ disabled: inactivo, busy: cargando, selected: seleccionado }}
      style={({ pressed }) => [
        estilos.base,
        estilos[variante],
        variante === 'primario' && pressed && estilos.primarioPresionado,
        deshabilitado && estilos.deshabilitado,
        anchoCompleto && estilos.anchoCompleto,
        flex && estilos.flex,
      ]}
    >
      {({ pressed }) =>
        cargando ? (
          <ActivityIndicator color={variante === 'primario' ? colores.sobrePrimario : colores.primario} />
        ) : (
          <Text
            style={[
              texto.boton,
              variante === 'primario' && { color: pressed ? colores.sobreAcento : colores.sobrePrimario },
              variante === 'secundario' && { color: colores.texto },
              variante === 'texto' && { color: peligro ? colores.error : colores.primario },
              deshabilitado && { color: colores.textoSuave },
            ]}
          >
            {contenido}
          </Text>
        )
      }
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    minHeight: toque.minimo,
    minWidth: toque.minimo,
    paddingHorizontal: espacio.l,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.ninguno,
    borderWidth: medida.linea,
    borderColor: 'transparent',
  },
  primario: { backgroundColor: colores.primario },
  primarioPresionado: { backgroundColor: colores.acento },
  secundario: { borderColor: colores.primario },
  texto: { paddingHorizontal: espacio.s, alignSelf: 'flex-start' },
  deshabilitado: { backgroundColor: colores.borde, borderColor: colores.borde },
  anchoCompleto: { alignSelf: 'stretch' },
  flex: { flex: 1, paddingHorizontal: 0 },
});
