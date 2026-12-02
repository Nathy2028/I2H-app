import { StyleSheet, Text, View } from 'react-native';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto } from '../tema';
import { Pastilla } from './Pastilla';

type Props = { hora: string; titulo: string; lugar: string; ahora?: boolean };

export function TarjetaActividad({ hora, titulo, lugar, ahora = false }: Props) {
  return (
    <View
      style={[estilos.tarjeta, ahora && estilos.ahora]}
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
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    gap: espacio.m,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  ahora: { borderColor: colores.acento },
  hora: { ...texto.dato, color: colores.texto, minWidth: medida.horaActividad },
  textos: { flex: 1, gap: espacio.xs },
  titulo: { ...texto.tarjeta, color: colores.texto },
  lugar: { ...texto.nota, color: colores.textoSuave },
});
