import type { ReactNode } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto } from '../tema';
import { Boton } from './Boton';

type Props = {
  visible: boolean;
  titulo: string;
  mensaje: string;
  /** Acción exacta, por ejemplo «Sí, cerrar sesión» (nunca «Aceptar»). */
  textoConfirmar: string;
  alConfirmar: () => void;
  alCancelar: () => void;
  textoCancelar?: string;
  /** Contenido arriba del título, por ejemplo la pastilla «NUEVO». */
  encabezado?: ReactNode;
};

// Ventana de confirmación o aviso. Se usa Modal y no Alert porque Alert no funciona en la web.
export function DialogoConfirmar({
  visible,
  titulo,
  mensaje,
  textoConfirmar,
  alConfirmar,
  alCancelar,
  textoCancelar = 'Cancelar',
  encabezado,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={alCancelar}>
      <View style={estilos.contenedor}>
        <View style={estilos.velo} />
        <View style={estilos.caja} accessibilityViewIsModal accessibilityRole="alert">
          {encabezado}
          <Text style={estilos.titulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
            {titulo}
          </Text>
          <Text style={estilos.mensaje}>{mensaje}</Text>
          <View style={estilos.botones}>
            <Boton texto={textoConfirmar} alPresionar={alConfirmar} anchoCompleto />
            <Boton texto={textoCancelar} variante="secundario" alPresionar={alCancelar} anchoCompleto />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: 'center', padding: espacio.l },
  velo: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colores.fondo, opacity: medida.velo },
  caja: {
    gap: espacio.m,
    padding: espacio.xl,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.primario,
    borderRadius: radio.ninguno,
  },
  titulo: { ...texto.subtitulo, color: colores.texto },
  mensaje: { ...texto.cuerpo, color: colores.textoSuave },
  botones: { gap: espacio.m, marginTop: espacio.s },
});
