import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { iniciales } from '../datos/usuario';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto, toque } from '../tema';

type Props = {
  tipo: 'auspiciante' | 'mentor' | 'juez';
  nombre: string;
  detalle?: string;
  /** Línea extra en texto suave, por ejemplo el día, el lugar y los horarios de un mentor. */
  extra?: string;
  /** URL o imagen guardada desde el panel (data URI). */
  imagen?: string;
  /** Abre la página de la persona (épica E6). Sin él, la tarjeta no es tocable. */
  alPresionar?: () => void;
};

const roles = { auspiciante: 'Auspiciante', mentor: 'Mentor', juez: 'Jurado' };

export function TarjetaPersona({ tipo, nombre, detalle, extra, imagen, alPresionar }: Props) {
  const contenido = (
    <>
      {tipo === 'auspiciante' ? (
        <View style={estilos.logo}>
          {imagen ? (
            <Image source={{ uri: imagen }} style={estilos.imagenLogo} resizeMode="contain" accessible={false} />
          ) : (
            <Text style={estilos.nombreLogo}>{nombre}</Text>
          )}
        </View>
      ) : imagen ? (
        <Image source={{ uri: imagen }} style={estilos.avatar} accessible={false} />
      ) : (
        <View style={[estilos.avatar, estilos.sinFoto]}>
          <Text style={estilos.iniciales} maxFontSizeMultiplier={escalaMaximaBungee}>
            {iniciales(nombre)}
          </Text>
        </View>
      )}
      <View style={estilos.textos}>
        <Text style={estilos.rol}>{roles[tipo]}</Text>
        <Text style={estilos.nombre}>{nombre}</Text>
        {detalle ? <Text style={estilos.detalle}>{detalle}</Text> : null}
        {extra ? <Text style={estilos.detalle}>{extra}</Text> : null}
      </View>
    </>
  );
  const etiqueta = [roles[tipo], nombre, detalle, extra].filter(Boolean).join('. ');

  return alPresionar ? (
    <Pressable
      onPress={alPresionar}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      style={({ pressed }) => [estilos.tarjeta, pressed && estilos.presionada]}
    >
      {contenido}
    </Pressable>
  ) : (
    <View style={estilos.tarjeta} accessible accessibilityLabel={etiqueta}>
      {contenido}
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.m,
    minHeight: toque.minimo,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  presionada: { backgroundColor: colores.primarioSuave },
  avatar: { width: medida.avatar, height: medida.avatar, borderRadius: radio.circulo },
  sinFoto: { backgroundColor: colores.primarioProfundo, alignItems: 'center', justifyContent: 'center' },
  iniciales: { ...texto.subtitulo, color: colores.texto },
  logo: {
    width: medida.logo,
    height: medida.avatar,
    backgroundColor: colores.fondo,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagenLogo: { width: '100%', height: '100%' },
  nombreLogo: { ...texto.etiquetaCampo, color: colores.texto, textAlign: 'center' },
  textos: { flex: 1, gap: espacio.xs },
  rol: { ...texto.etiqueta, color: colores.primario },
  nombre: { ...texto.tarjeta, color: colores.texto },
  detalle: { ...texto.nota, color: colores.textoSuave },
});
