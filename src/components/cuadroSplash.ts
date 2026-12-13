import { useEffect, useState } from 'react';
import hoja from '../../assets/nooby/nooby-splash.json';
import pixeles from '../../assets/nooby/pixeles.json';

// Splash art de Nooby (assets/nooby/nooby-splash.png + .json de Aseprite). Lo comparten NoobySplash.tsx (teléfono,
// con PixelArt) y NoobySplash.web.tsx (panel de admin, con CSS). scripts/pixel-art.cjs comprueba estos datos.

/** Cada cuadro del sheet, en orden, con su posición y su duración: 2000 ms el 0 y 100 ms los del pestañeo. */
export const cuadrosHojaSplash = Object.values(hoja.frames).map((f) => ({ x: f.frame.x, y: f.frame.y, ms: f.duration }));
/** Tamaño del sheet completo, en píxeles del original (400 × 64). */
export const hojaSplash = { ancho: hoja.meta.size.w, alto: hoja.meta.size.h };
/** Dónde está el dibujo dentro de cada cuadro (x 21–58, y 2–62): se centra por él, no por el cuadro de 80 × 64. */
export const recorteSplash = pixeles.splashRecorte;

/** Índice del cuadro que toca, en bucle. `quieto` (reducir movimiento): siempre el cuadro 0. */
export function useCuadroSplash(quieto: boolean) {
  const [cuadro, setCuadro] = useState(0);
  useEffect(() => {
    if (quieto) return;
    const t = setTimeout(() => setCuadro((c) => (c + 1) % cuadrosHojaSplash.length), cuadrosHojaSplash[cuadro].ms);
    return () => clearTimeout(t);
  }, [cuadro, quieto]);
  return quieto ? 0 : cuadro;
}
