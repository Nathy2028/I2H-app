import { Asset } from 'expo-asset';
import { useEffect, useState } from 'react';
import { cuadrosHojaSplash, hojaSplash, recorteSplash, useCuadroSplash } from './cuadroSplash';

// Panel de admin (web): el mismo PNG de assets/nooby/, sin PixelArt. El sheet va de fondo, escalado entero y
// sin suavizar (image-rendering: pixelated); solo se ve el dibujo del cuadro que toca (recorte x 21–58, y 2–62).
const urlHoja = Asset.fromModule(require('../../assets/nooby/nooby-splash.png')).uri;
const consulta = '(prefers-reduced-motion: reduce)';

function useMovimientoReducido() {
  const [reducir, setReducir] = useState(() => typeof window !== 'undefined' && window.matchMedia(consulta).matches);
  useEffect(() => {
    const media = window.matchMedia(consulta);
    const cambio = () => setReducir(media.matches);
    media.addEventListener('change', cambio);
    return () => media.removeEventListener('change', cambio);
  }, []);
  return reducir;
}

/** `pixel`: píxeles CSS por píxel del original (entero). Con prefers-reduced-motion, el cuadro 0 quieto. */
export function NoobySplash({ pixel }: { pixel: number }) {
  const cuadro = cuadrosHojaSplash[useCuadroSplash(useMovimientoReducido())];
  return (
    <div
      role="img"
      aria-label="Nooby"
      style={{
        width: recorteSplash.ancho * pixel,
        height: recorteSplash.alto * pixel,
        flexShrink: 0,
        backgroundImage: `url(${urlHoja})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${hojaSplash.ancho * pixel}px ${hojaSplash.alto * pixel}px`,
        backgroundPosition: `${-(cuadro.x + recorteSplash.x) * pixel}px ${-(cuadro.y + recorteSplash.y) * pixel}px`,
        imageRendering: 'pixelated',
      }}
    />
  );
}
