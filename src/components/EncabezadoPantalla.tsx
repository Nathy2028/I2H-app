import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto, toque } from '../tema';
import { Icono } from './Iconos';

type Props = {
  titulo: string;
  etiqueta?: string;
  alVolver?: () => void;
  mostrarPerfil?: boolean;
  /** Iniciales del usuario dentro del botón de perfil. */
  iniciales?: string;
  /** Logo arriba a la izquierda (Inicio y acceso). */
  mostrarLogo?: boolean;
};

export function EncabezadoPantalla({ titulo, etiqueta, alVolver, mostrarPerfil, iniciales, mostrarLogo }: Props) {
  // Brand board: a la derecha, el botón circular del perfil (solo en el Inicio) o la flecha de volver.
  const boton = mostrarPerfil ? (
    <Pressable
      onPress={() => router.push('/perfil')}
      accessibilityRole="button"
      accessibilityLabel="Mi perfil"
      style={({ pressed }) => [estilos.circulo, pressed && estilos.presionado]}
    >
      <Text style={estilos.iniciales}>{iniciales || '·'}</Text>
    </Pressable>
  ) : alVolver ? (
    <Pressable
      onPress={alVolver}
      accessibilityRole="button"
      accessibilityLabel="Volver"
      style={({ pressed }) => [estilos.circulo, pressed && estilos.presionado]}
    >
      <Icono nombre="volver" color={colores.texto} />
    </Pressable>
  ) : null;

  return (
    <View style={estilos.contenedor}>
      {mostrarLogo && (
        <View style={estilos.filaLogo}>
          <Image
            source={require('../../assets/logo-i2h.png')}
            style={estilos.logo}
            resizeMode="contain"
            accessibilityLabel="Interact2Hack"
          />
          {boton}
        </View>
      )}
      <View style={estilos.fila}>
        <View style={estilos.textos}>
          {etiqueta ? <Text style={estilos.etiqueta}>{etiqueta}</Text> : null}
          <Text style={estilos.titulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
            {titulo}
          </Text>
        </View>
        {!mostrarLogo && boton}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { gap: espacio.l },
  filaLogo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logo: { width: medida.logo, height: medida.logo / 2 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: espacio.m },
  textos: { flex: 1, gap: espacio.s },
  etiqueta: { ...texto.etiqueta, color: colores.primario },
  titulo: { ...texto.titulo, color: colores.texto },
  circulo: {
    width: toque.minimo,
    height: toque.minimo,
    borderRadius: radio.circulo,
    borderWidth: medida.linea,
    borderColor: colores.primario,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presionado: { backgroundColor: colores.primarioSuave },
  iniciales: { ...texto.boton, color: colores.texto },
});
