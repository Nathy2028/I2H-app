import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colores, espacio, medida, radio, texto } from '../tema';

// Algo pendiente (DESIGN.md: aviso = «algo pendiente»), dicho con «!» y texto, no solo con color.
export function Aviso({ titulo, mensaje, children }: { titulo: string; mensaje: string; children?: ReactNode }) {
  return (
    <View style={estilos.caja} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text style={estilos.titulo}>! {titulo}</Text>
      <Text style={estilos.mensaje}>{mensaje}</Text>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    gap: espacio.xs,
    padding: espacio.l,
    backgroundColor: colores.avisoFondo,
    borderWidth: medida.linea,
    borderColor: colores.aviso,
    borderRadius: radio.ninguno,
  },
  titulo: { ...texto.tarjeta, color: colores.aviso },
  mensaje: { ...texto.nota, color: colores.texto },
});
