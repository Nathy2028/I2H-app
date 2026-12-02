import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, espacio, medida, radio, texto, toque } from '../tema';

type Props = {
  etiqueta: string;
  opciones: readonly { valor: string; texto: string }[];
  valor: string;
  alCambiar: (valor: string) => void;
  error?: string;
  obligatorio?: boolean;
};

// Elegir una opción de una lista corta (día, lugar): recuadros con borde; la elegida, en morado y con «●».
export function Selector({ etiqueta, opciones, valor, alCambiar, error, obligatorio }: Props) {
  return (
    <View style={estilos.campo} accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
      <Text style={estilos.etiqueta}>
        {etiqueta}
        {obligatorio ? ' *' : ''}
      </Text>
      <View style={estilos.opciones}>
        {opciones.map((o) => {
          const elegida = o.valor === valor;
          return (
            <Pressable
              key={o.valor}
              onPress={() => alCambiar(o.valor)}
              accessibilityRole="radio"
              accessibilityLabel={o.texto}
              accessibilityState={{ selected: elegida, checked: elegida }}
              style={({ pressed }) => [estilos.opcion, elegida && estilos.elegida, pressed && estilos.presionada]}
            >
              <Text style={[estilos.texto, elegida && estilos.textoElegido]}>
                {elegida ? '● ' : ''}
                {o.texto}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text style={estilos.error} accessibilityLiveRegion="polite">
          ✕ {error}
        </Text>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: { gap: espacio.s },
  etiqueta: { ...texto.etiquetaCampo, color: colores.texto },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  opcion: {
    minHeight: toque.minimo,
    justifyContent: 'center',
    paddingHorizontal: espacio.l,
    borderWidth: medida.linea,
    borderColor: colores.bordeControl,
    borderRadius: radio.ninguno,
  },
  elegida: { borderColor: colores.primario, backgroundColor: colores.primarioSuave },
  presionada: { backgroundColor: colores.primarioSuave },
  texto: { ...texto.boton, color: colores.textoSuave },
  textoElegido: { color: colores.texto },
  error: { ...texto.nota, color: colores.error },
});
