import { StyleSheet, Text, View } from 'react-native';
import { colores, espacio, medida, radio, texto } from '../tema';

type Props = {
  texto: string;
  variante: 'acento' | 'primario' | 'borde';
  /** Texto completo para lectores de pantalla (por ejemplo, «Actividad en curso»). */
  etiquetaAccesible: string;
};

export function Pastilla({ texto: contenido, variante, etiquetaAccesible }: Props) {
  return (
    <View style={[estilos.base, estilos[variante]]} accessible accessibilityLabel={etiquetaAccesible}>
      <Text style={[texto.pixel, { color: color[variante] }]}>{contenido}</Text>
    </View>
  );
}

const color = { acento: colores.sobreAcento, primario: colores.sobrePrimario, borde: colores.textoSuave };

const estilos = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingVertical: espacio.s - medida.linea,
    paddingHorizontal: espacio.s,
    borderRadius: radio.ninguno,
    borderWidth: medida.linea,
  },
  acento: { backgroundColor: colores.acento, borderColor: colores.acento },
  primario: { backgroundColor: colores.primario, borderColor: colores.primario },
  borde: { borderColor: colores.borde },
});
