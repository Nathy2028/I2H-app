// Reglas puras de los auspiciantes (sin Firebase, para probarlas con tsx): auspiciantes.prueba.ts.

/** Página que sigue en el banner; vuelve a la primera al final o si el índice quedó fuera (se borró uno). */
export const siguiente = (i: number, n: number) => (n > 0 && i + 1 < n ? i + 1 : 0);

/** Solo un sitio https:// con dominio de verdad: el panel no guarda otra cosa y la app no abre otra cosa. */
export function esUrlSitio(v: unknown): v is string {
  if (typeof v !== 'string' || !v.startsWith('https://') || /\s/.test(v)) return false;
  try {
    const url = new URL(v);
    return url.protocol === 'https:' && url.hostname.includes('.');
  } catch {
    return false;
  }
}
