import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colores, espacio, medida } from '../tema';

// Fondo, área segura y margen lateral de 16 que comparten todas las pantallas (DESIGN.md, sección 4).
// desplazable = false: sin ScrollView, para pantallas con gestos propios (el plano del mapa).
export function Pantalla({
  children,
  conPestanas = true,
  desplazable = true,
}: {
  children: ReactNode;
  conPestanas?: boolean;
  desplazable?: boolean;
}) {
  return (
    <SafeAreaView style={estilos.fondo} edges={conPestanas ? ['top'] : ['top', 'bottom']}>
      {desplazable ? (
        <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[estilos.contenido, estilos.fijo]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: espacio.l, gap: espacio.m, flexGrow: 1, width: '100%', maxWidth: medida.anchoMaximo, alignSelf: 'center' },
  fijo: { flex: 1 },
});
