import { StyleSheet, Text, View } from 'react-native';
import { colores, espacio, medida, radio, texto } from '../tema';
import { Pastilla } from './Pastilla';

type Props = { titulo: string; mensaje: string; hora: string; nuevo?: boolean };

// DESIGN.md: fondo superficie, borde 2; el nuevo lleva borde izquierdo de 6 en primario y la pastilla «NUEVO».
export function TarjetaAnuncio({ titulo, mensaje, hora, nuevo = false }: Props) {
  return (
    <View
      style={[estilos.tarjeta, nuevo && estilos.nuevo]}
      accessible
      accessibilityLabel={`${nuevo ? 'Anuncio nuevo. ' : ''}${titulo}. ${mensaje}. ${hora}`}
    >
      <View style={estilos.cabecera}>
        <Text style={estilos.titulo}>{titulo}</Text>
        <Text style={estilos.hora}>{hora}</Text>
      </View>
      <Text style={estilos.mensaje}>{mensaje}</Text>
      {nuevo && <Pastilla texto="Nuevo" variante="primario" etiquetaAccesible="Anuncio nuevo" />}
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    gap: espacio.s,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  nuevo: { borderLeftWidth: medida.lineaAnuncio, borderLeftColor: colores.primario },
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: espacio.m },
  titulo: { ...texto.tarjeta, color: colores.texto, flex: 1 },
  hora: { ...texto.nota, color: colores.textoSuave },
  mensaje: { ...texto.cuerpo, color: colores.texto },
});
