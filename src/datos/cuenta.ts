// Reglas puras de la cuenta (spec 12), sin Firebase para probarlas con tsx: cuenta.prueba.ts.

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ANIO_MINIMO = 1900;

const partes = (iso: string) => iso.split('-').map(Number) as [number, number, number];

/** «19/02/2005» → «2005-02-19». Null si no es una fecha real, es futura o es de antes de 1900. */
export function leerFecha(texto: string, hoy: Date): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!m) return null;
  const [d, mes, a] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const fecha = new Date(Date.UTC(a, mes - 1, d));
  const real = fecha.getUTCFullYear() === a && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === d;
  const hoyUtc = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (!real || a < ANIO_MINIMO || fecha.getTime() > hoyUtc) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

/** Lo que se escribe en el campo, con las barras en su sitio: «190220» → «19/02/20». Máximo 8 cifras. */
export function conBarras(texto: string): string {
  const c = texto.replace(/\D/g, '').slice(0, 8);
  return [c.slice(0, 2), c.slice(2, 4), c.slice(4)].filter(Boolean).join('/');
}

/** «2005-02-19» → «19/02/2005», para precargar el campo. */
export const aTextoFecha = (iso: string) => iso.split('-').reverse().join('/');

/** Años cumplidos a la fecha de hoy. Un 29 de febrero cumple el 1 de marzo en años no bisiestos. */
export function edad(iso: string, hoy: Date): number {
  const [a, m, d] = partes(iso);
  const yaCumplio = hoy.getMonth() + 1 > m || (hoy.getMonth() + 1 === m && hoy.getDate() >= d);
  return hoy.getFullYear() - a - (yaCumplio ? 0 : 1);
}

/** «2005-02-19» → «19 de febrero de 2005». */
export function fechaLarga(iso: string): string {
  const [a, m, d] = partes(iso);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

// Desde cuándo una cuenta con contraseña tiene que verificar su correo (spec 12). Las de antes entran como siempre.
export const VERIFICAR_DESDE = Date.parse('2026-12-14T00:00:00-05:00');

/** Cuenta con contraseña, creada desde VERIFICAR_DESDE y sin verificar. `creado` es user.metadata.creationTime. */
export function necesitaVerificar(u: { emailVerified: boolean; creado?: string; proveedores: string[] }): boolean {
  const creado = u.creado ? Date.parse(u.creado) : NaN;
  return !u.emailVerified && u.proveedores.includes('password') && creado >= VERIFICAR_DESDE;
}
