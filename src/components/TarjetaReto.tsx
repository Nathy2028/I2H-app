import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto, toque } from '../tema';
import { Pastilla } from './Pastilla';

type Props = {
  categoria: string;
  titulo: string;
  descripcion: string;
  detallesAbiertos: boolean;
  alPresionar: () => void;
};

// Toda la tarjeta es tocable; «Ver reto» / «Ver detalles» es su texto de acción.
export function TarjetaReto({ categoria, titulo, descripcion, detallesAbiertos, alPresionar }: Props) {
  const accion = detallesAbiertos ? 'Ver detalles' : 'Ver reto';
  return (
    <Pressable
      onPress={alPresionar}
      accessibilityRole="button"
      accessibilityLabel={`${categoria}. ${titulo}. ${descripcion}. ${
        detallesAbiertos ? 'Detalles abiertos' : 'Los detalles se publican el 19 de febrero'
      }. ${accion}`}
      style={({ pressed }) => [estilos.tarjeta, pressed && estilos.presionada]}
    >
      <Text style={estilos.categoria}>{categoria}</Text>
      <Text style={estilos.titulo} maxFontSizeMultiplier={escalaMaximaBungee}>
        {titulo}
      </Text>
      <Text style={estilos.descripcion}>{descripcion}</Text>
      <View style={estilos.pie}>
        {/* El View centra la pastilla en la fila (la pastilla se alinea arriba por sí sola). */}
        <View>
          {detallesAbiertos ? (
            <Pastilla texto="● Detalles abiertos" variante="acento" etiquetaAccesible="Detalles abiertos" />
          ) : (
            <Pastilla texto="Detalles el 19 feb" variante="borde" etiquetaAccesible="Detalles el 19 de febrero" />
          )}
        </View>
        <Text style={estilos.accion}>{accion}</Text>
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    minHeight: toque.minimo,
    gap: espacio.s,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderTopWidth: espacio.xs,
    borderColor: colores.borde,
    borderTopColor: colores.primario,
    borderRadius: radio.ninguno,
  },
  presionada: { backgroundColor: colores.primarioSuave },
  categoria: { ...texto.etiqueta, color: colores.primario },
  titulo: { ...texto.subtitulo, color: colores.texto },
  descripcion: { ...texto.nota, color: colores.textoSuave },
  pie: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: espacio.s, minHeight: toque.minimo },
  accion: { ...texto.boton, color: colores.primario, paddingHorizontal: espacio.s },
});
