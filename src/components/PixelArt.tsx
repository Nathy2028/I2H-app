import { memo, useMemo } from 'react';
import { PixelRatio } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import pixeles from '../../assets/nooby/pixeles.json';

// `Image` siempre suaviza al escalar y embarra el pixel art. Aquí cada píxel del dibujo es un rectángulo cuyos
// bordes caen justo en un píxel real de la pantalla: no hay nada que suavizar, en ninguna densidad.
// Los datos salen de los PNG originales con scripts/pixel-art.cjs.
export type Dibujo = { ancho: number; alto: number; capas: [string, number[]][] };

export const dibujos = pixeles.dibujos as unknown as Record<keyof typeof pixeles.dibujos, Dibujo>;
/** Cuadros de nooby-final@2x.png, por su nombre en nooby-final.json («Nooby final #idle 0.aseprite»). */
export const cuadrosNooby = pixeles.cuadros as unknown as Record<string, Dibujo>;
/** Splash art de Nooby (nooby-splash.png), recortado al dibujo: cada cuadro con su duración en ms, en orden. */
export const cuadrosSplash = pixeles.splash as unknown as { dibujo: Dibujo; ms: number }[];

/** `pixel`: puntos que mide cada píxel del dibujo. */
export const PixelArt = memo(function PixelArt({ dibujo, pixel }: { dibujo: Dibujo; pixel: number }) {
  const trazos = useMemo(() => {
    const borde = (n: number) => PixelRatio.roundToNearestPixel(n * pixel);
    return dibujo.capas.map(([color, r]) => {
      let d = '';
      for (let i = 0; i < r.length; i += 4) {
        d += `M${borde(r[i])} ${borde(r[i + 1])}H${borde(r[i] + r[i + 2])}V${borde(r[i + 1] + r[i + 3])}H${borde(r[i])}Z`;
      }
      return { color, d };
    });
  }, [dibujo, pixel]);

  return (
    <Svg
      width={PixelRatio.roundToNearestPixel(dibujo.ancho * pixel)}
      height={PixelRatio.roundToNearestPixel(dibujo.alto * pixel)}
      pointerEvents="none"
    >
      {trazos.map((t, i) => (
        <Path key={i} d={t.d} fill={t.color} />
      ))}
    </Svg>
  );
});
