import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, espacio, medida, radio, texto, toque } from '../tema';

type Props = {
  valor: boolean;
  alCambiar: (valor: boolean) => void;
  /** Qué controla, para lectores de pantalla («Disponible: Ana Ruiz»). */
  etiqueta: string;
  /** Estado dicho en texto, no solo con color: «Disponible» / «No disponible». */
  textoSi: string;
  textoNo: string;
  deshabilitado?: boolean;
};

// Interruptor propio: el Switch nativo se ve distinto (y roto) en la web. Es un indicador, así que va redondo.
export function Interruptor({ valor, alCambiar, etiqueta, textoSi, textoNo, deshabilitado }: Props) {
  return (
    <Pressable
      onPress={() => alCambiar(!valor)}
      disabled={deshabilitado}
      accessibilityRole="switch"
      accessibilityLabel={etiqueta}
      accessibilityState={{ checked: valor, disabled: deshabilitado }}
      style={estilos.fila}
    >
      <View style={[estilos.pista, valor && estilos.pistaSi, deshabilitado && estilos.deshabilitado]}>
        <View style={[estilos.perilla, valor ? estilos.perillaSi : estilos.perillaNo]} />
      </View>
      <Text style={[estilos.texto, { color: valor ? colores.texto : colores.textoSuave }]}>
        {valor ? `● ${textoSi}` : `○ ${textoNo}`}
      </Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, minHeight: toque.minimo, alignSelf: 'flex-start' },
  pista: {
    width: medida.interruptor,
    height: medida.interruptor / 2 + espacio.xs,
    borderRadius: radio.circulo,
    borderWidth: medida.linea,
    borderColor: colores.bordeControl,
    backgroundColor: colores.superficie,
    padding: medida.linea,
    justifyContent: 'center',
  },
  pistaSi: { backgroundColor: colores.primario, borderColor: colores.primario },
  deshabilitado: { opacity: 0.5 },
  perilla: { width: medida.interruptor / 2 - espacio.xs, height: medida.interruptor / 2 - espacio.xs, borderRadius: radio.circulo },
  perillaNo: { backgroundColor: colores.textoSuave, alignSelf: 'flex-start' },
  perillaSi: { backgroundColor: colores.sobrePrimario, alignSelf: 'flex-end' },
  texto: { ...texto.cuerpo },
});
