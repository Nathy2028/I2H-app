import { StyleSheet, Text, View } from 'react-native';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto } from '../tema';
import { Boton } from './Boton';
import { Pastilla } from './Pastilla';

// alComoLlegar: si viene, la tarjeta muestra «Cómo llegar», que abre el mapa con ese lugar (spec 04, H3.3).
type Props = { hora: string; titulo: string; lugar: string; ahora?: boolean; alComoLlegar?: () => void };

export function TarjetaActividad({ hora, titulo, lugar, ahora = false, alComoLlegar }: Props) {
  return (
    <View style={[estilos.tarjeta, ahora && estilos.ahora]}>
      <View
        style={estilos.fila}
        accessible
        accessibilityLabel={`${hora}, ${titulo}, ${lugar}${ahora ? ', actividad en curso' : ''}`}
      >
        <Text style={estilos.hora} maxFontSizeMultiplier={escalaMaximaBungee}>
          {hora}
        </Text>
        <View style={estilos.textos}>
          <Text style={estilos.titulo}>{titulo}</Text>
          <Text style={estilos.lugar}>{lugar}</Text>
          {ahora && <Pastilla texto="● Ahora" variante="acento" etiquetaAccesible="Actividad en curso" />}
        </View>
      </View>
      {alComoLlegar && (
        <View style={estilos.accion}>
          <Boton texto="Cómo llegar" variante="texto" etiquetaAccesible={`Cómo llegar a ${lugar}`} alPresionar={alComoLlegar} />
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', gap: espacio.m },
  accion: { alignSelf: 'flex-end' },
  tarjeta: {
    gap: espacio.s,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  ahora: { borderColor: colores.acento },
  hora: { ...texto.dato, color: colores.texto, width: medida.horaActividad },
  textos: { flex: 1, gap: espacio.xs },
  titulo: { ...texto.tarjeta, color: colores.texto },
  lugar: { ...texto.nota, color: colores.textoSuave },
});
