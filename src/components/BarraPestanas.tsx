import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores, espacio, medida, radio, texto, toque } from '../tema';
import { Icono, type NombreIcono } from './Iconos';

// Nombre de la ruta de Expo Router → ícono.
const iconos: Record<string, NombreIcono> = {
  index: 'inicio',
  agenda: 'agenda',
  retos: 'retos',
  mapa: 'mapa',
  nooby: 'nooby',
};

// Se usa como `tabBar` de <Tabs> en app/(tabs)/_layout.tsx.
export function BarraPestanas({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[estilos.barra, { paddingBottom: Math.max(bottom, espacio.s) }]} accessibilityRole="tablist">
      {state.routes.map((ruta, i) => {
        const activa = state.index === i;
        const titulo = descriptors[ruta.key].options.title ?? ruta.name;
        const alPresionar = () => {
          const evento = emitter.emit({ type: 'tabPress', target: ruta.key, canPreventDefault: true });
          if (!activa && !evento.defaultPrevented) navigateToTab(ruta.key);
        };
        return (
          <Pressable
            key={ruta.key}
            onPress={alPresionar}
            accessibilityRole="tab"
            accessibilityLabel={titulo}
            accessibilityState={{ selected: activa }}
            style={estilos.pestana}
          >
            <Icono nombre={iconos[ruta.name] ?? 'inicio'} color={activa ? colores.acento : colores.textoSuave} />
            <Text style={[estilos.texto, { color: activa ? colores.texto : colores.textoSuave }]}>{titulo}</Text>
            <View style={[estilos.punto, activa && estilos.puntoActivo]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colores.tinta,
    borderTopWidth: medida.linea / 2,
    borderTopColor: colores.borde,
    paddingTop: espacio.s,
    paddingHorizontal: espacio.xs,
  },
  pestana: {
    flex: 1,
    minWidth: toque.minimo,
    minHeight: toque.minimo,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacio.xs,
  },
  texto: { ...texto.pestana },
  punto: { width: medida.puntoPestana, height: medida.puntoPestana, borderRadius: medida.puntoPestana / 2 },
  puntoActivo: { backgroundColor: colores.acento },
});
