import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, espacio, medida, radio, texto, toque } from '../tema';

type Opcion = { valor: string; titulo: string; etiqueta?: string; detalle?: string };

type Props = {
  etiqueta: string;
  opciones: readonly Opcion[];
  valor: string;
  alCambiar: (valor: string) => void;
  error?: string;
};

// Elegir una opción entre pocas con más información (por ejemplo, un reto con su categoría y descripción).
// Cada opción es una tarjeta tocable con su círculo ○ / ●, para que se entienda que es una elección.
export function SelectorTarjetas({ etiqueta, opciones, valor, alCambiar, error }: Props) {
  return (
    <View style={estilos.campo} accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      {opciones.map((o) => {
        const elegida = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            onPress={() => alCambiar(o.valor)}
            accessibilityRole="radio"
            accessibilityState={{ selected: elegida, checked: elegida }}
            accessibilityLabel={[o.etiqueta, o.titulo, o.detalle].filter(Boolean).join('. ')}
            style={({ pressed }) => [estilos.opcion, elegida && estilos.elegida, pressed && estilos.presionada]}
          >
            <View style={[estilos.circulo, elegida && estilos.circuloElegido]}>
              {elegida && <View style={estilos.punto} />}
            </View>
            <View style={estilos.textos}>
              {o.etiqueta ? <Text style={estilos.categoria}>{o.etiqueta}</Text> : null}
              <Text style={estilos.titulo}>{o.titulo}</Text>
              {o.detalle ? <Text style={estilos.detalle}>{o.detalle}</Text> : null}
            </View>
          </Pressable>
        );
      })}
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
  opcion: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espacio.m,
    minHeight: toque.minimo,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  elegida: { borderColor: colores.primario, backgroundColor: colores.primarioSuave },
  presionada: { backgroundColor: colores.primarioSuave },
  circulo: {
    width: espacio.xl,
    height: espacio.xl,
    borderRadius: espacio.xl / 2,
    borderWidth: medida.linea,
    borderColor: colores.bordeControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circuloElegido: { borderColor: colores.primario },
  punto: { width: espacio.m, height: espacio.m, borderRadius: espacio.m / 2, backgroundColor: colores.primario },
  textos: { flex: 1, gap: espacio.xs },
  categoria: { ...texto.etiqueta, color: colores.primario },
  titulo: { ...texto.tarjeta, color: colores.texto },
  detalle: { ...texto.nota, color: colores.textoSuave },
  error: { ...texto.nota, color: colores.error },
});
