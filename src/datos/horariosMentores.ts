// Horarios de los mentores (spec 07): bloques con día, desde-hasta y uno o varios lugares.
// Sin Firebase, para probarlo con tsx: horariosMentores.prueba.ts.
import { textos } from '../textos';
import { dias, type Dia } from './dias';
import { esLugar, type Lugar } from './lugares';

/** Como se guarda en mentores/{id}.bloques. */
export type Bloque = { dia: Dia; desde: string; hasta: string; lugares: Lugar[] };

/** Como lo edita el panel: el horario es un solo texto con guion, «12:00-14:00». */
export type BloqueFormulario = { dia: string; horario: string; lugares: string[] };

const HORA = '([01]\\d|2[0-3]):[0-5]\\d';
const HORARIO = new RegExp(`^(${HORA})\\s*-\\s*(${HORA})$`);

/** «12:00-14:00» → desde y hasta; null si no tiene ese formato o si la segunda hora no va después. */
export function leerHorario(texto: string): { desde: string; hasta: string } | null {
  const m = HORARIO.exec(texto.trim());
  if (!m) return null;
  const desde = m[1];
  const hasta = m[3];
  return desde < hasta ? { desde, hasta } : null;
}

const esDia = (v: string): v is Dia => dias.some((d) => d.id === v);
const textoDia = (dia: string) => dias.find((d) => d.id === dia)?.texto ?? '';

/** Un error por bloque (o undefined si está bien). Un cruce se marca en el bloque que viene después. */
export function validarBloques(bloques: BloqueFormulario[]): (string | undefined)[] {
  const errores: (string | undefined)[] = bloques.map((b) => {
    if (!esDia(b.dia)) return textos.error.bloqueDia;
    if (!leerHorario(b.horario)) return textos.error.bloqueHorario;
    if (b.lugares.length === 0 || !b.lugares.every(esLugar)) return textos.error.bloqueLugares;
    return undefined;
  });
  bloques.forEach((b, i) => {
    if (errores[i]) return;
    const h = leerHorario(b.horario)!;
    for (let j = 0; j < i; j++) {
      const otro = leerHorario(bloques[j].horario);
      if (errores[j] || !otro || bloques[j].dia !== b.dia) continue;
      // Se cruzan si uno empieza antes de que el otro termine; pegados (14:00 y 14:00) no.
      if (h.desde < otro.hasta && otro.desde < h.hasta) {
        errores[i] = textos.error.bloqueCruce(textoDia(b.dia), `${otro.desde}-${otro.hasta}`);
        return;
      }
    }
  });
  return errores;
}

/** Del formulario (ya validado) a Firestore. */
export const aBloques = (bloques: BloqueFormulario[]): Bloque[] =>
  bloques.map((b) => ({
    dia: b.dia as Dia,
    ...leerHorario(b.horario)!,
    lugares: [...new Set(b.lugares)].filter(esLugar),
  }));

/** De Firestore al formulario. */
export const aFormulario = (bloques: Bloque[] | undefined): BloqueFormulario[] =>
  (bloques ?? []).map((b) => ({ dia: b.dia, horario: `${b.desde}-${b.hasta}`, lugares: [...b.lugares] }));

/** Página del mentor: un grupo por día (vie, sáb, dom), cada uno ordenado por hora. */
export function agruparPorDia(bloques: Bloque[] | undefined) {
  const lista = bloques ?? [];
  return dias
    .map((d) => ({
      dia: d.id,
      titulo: d.texto,
      lineas: lista
        .filter((b) => b.dia === d.id)
        .sort((a, b) => a.desde.localeCompare(b.desde))
        .map((b) => `${b.desde}-${b.hasta} · ${b.lugares.join(', ')}`),
    }))
    .filter((g) => g.lineas.length > 0);
}

/** Tarjeta del Inicio y lista del panel: solo los días, «Vie 19 · Sáb 20». */
export const resumenDias = (bloques: Bloque[] | undefined, separador = ' · ') =>
  agruparPorDia(bloques)
    .map((g) => g.titulo)
    .join(separador);
