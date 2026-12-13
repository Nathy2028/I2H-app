import { View } from 'react-native';
import { useCuadroSplash } from './cuadroSplash';
import { cuadrosSplash, PixelArt } from './PixelArt';
import { useReducirMovimiento } from './SpriteNooby';

/**
 * Splash art de Nooby pestañeando (assets/nooby/nooby-splash.png), nítido con PixelArt.
 * Los cuadros vienen recortados al dibujo, así que el componente mide justo el dibujo y se centra por él.
 * `pixel`: puntos por píxel del original (entero). Con «reducir movimiento», el cuadro 0 quieto.
 * En la web (panel de admin) Metro usa NoobySplash.web.tsx.
 */
export function NoobySplash({ pixel }: { pixel: number }) {
  const { dibujo } = cuadrosSplash[useCuadroSplash(useReducirMovimiento())];
  return (
    <View
      style={{ width: dibujo.ancho * pixel, height: dibujo.alto * pixel }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Nooby"
    >
      <PixelArt dibujo={dibujo} pixel={pixel} />
    </View>
  );
}
