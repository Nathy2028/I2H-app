import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, espacio, medida, radio, texto, toque } from '../tema';

type Opcion = { valor: string; texto: string };
type Comun = {
  etiqueta: string;
  opciones: readonly Opcion[];
  error?: string;
  obligatorio?: boolean;
};
// Una opción (día, lugar de una actividad) o varias (lugares de un horario de mentor).
type Props =
  | (Comun & { varios?: false; valor: string; alCambiar: (valor: string) => void })
  | (Comun & { varios: true; valor: readonly string[]; alCambiar: (valor: string[]) => void });

// Elegir de una lista corta: recuadros con borde. La elegida, en morado y con «●» (una) o «✓» (varias).
export function Selector(props: Props) {
  const { etiqueta, opciones, error, obligatorio } = props;
  const elegida = (v: string) => (props.varios ? props.valor.includes(v) : props.valor === v);
  const tocar = (v: string) => {
    if (props.varios) props.alCambiar(elegida(v) ? props.valor.filter((x) => x !== v) : [...props.valor, v]);
    else props.alCambiar(v);
  };
  return (
    <View
      style={estilos.campo}
      accessibilityRole={props.varios ? undefined : 'radiogroup'}
      accessibilityLabel={etiqueta}
    >
      <Text style={estilos.etiqueta}>
        {etiqueta}
        {obligatorio ? ' *' : ''}
      </Text>
      <View style={estilos.opciones}>
        {opciones.map((o) => {
          const si = elegida(o.valor);
          return (
            <Pressable
              key={o.valor}
              onPress={() => tocar(o.valor)}
              accessibilityRole={props.varios ? 'checkbox' : 'radio'}
              accessibilityLabel={o.texto}
              accessibilityState={props.varios ? { checked: si } : { selected: si, checked: si }}
              style={({ pressed }) => [estilos.opcion, si && estilos.elegida, pressed && estilos.presionada]}
            >
              <Text style={[estilos.texto, si && estilos.textoElegido]}>
                {si ? (props.varios ? '✓ ' : '● ') : ''}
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
