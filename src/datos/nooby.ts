import { doc, onSnapshot, setDoc, Timestamp } from 'firebase/firestore';
import { useCallback, useEffect, useRef, useState } from 'react';
import { auth, db } from '../servicios/firebase';

// Valores de la spec 06, fáciles de cambiar.
export const INICIAL = { comida: 80, diversion: 80, carino: 80 } as const;
export const BAJA_POR_HORA = 20;
export const SUBE_COMER = 25;
export const SUBE_ACARICIAR = 25;
export const SUBE_POR_FRUTA = 5;
export const UMBRAL_TRISTE = 50;
const MAXIMO = 100;
const MS_POR_HORA = 60 * 60 * 1000;
const MS_POR_MINUTO = 60 * 1000;

export type Barras = { comida: number; diversion: number; carino: number };
export type EstadoNooby = 'bien' | 'triste' | 'muerto';
/** Lo que se guarda en usuarios/{uid}.nooby (H10.3). Las barras se guardan con decimales. */
export type NoobyGuardado = Barras & { actualizado: Timestamp; nacido: Timestamp };

const tope = (n: number) => Math.min(MAXIMO, Math.max(0, n));

/** Cuánto bajó cada barra entre dos momentos: horas × BAJA_POR_HORA, sin bajar de 0. */
export function bajar(barras: Barras, desdeMs: number, hastaMs: number): Barras {
  const baja = (Math.max(0, hastaMs - desdeMs) / MS_POR_HORA) * BAJA_POR_HORA;
  return {
    comida: tope(barras.comida - baja),
    diversion: tope(barras.diversion - baja),
    carino: tope(barras.carino - baja),
  };
}

export function estadoDe(b: Barras): EstadoNooby {
  if (b.comida <= 0 && b.diversion <= 0 && b.carino <= 0) return 'muerto';
  if (b.comida < UMBRAL_TRISTE || b.diversion < UMBRAL_TRISTE || b.carino < UMBRAL_TRISTE) return 'triste';
  return 'bien';
}

/** La barra más baja: decide el texto de tristeza. */
export function necesidad(b: Barras): keyof Barras {
  if (b.comida <= b.diversion && b.comida <= b.carino) return 'comida';
  return b.diversion <= b.carino ? 'diversion' : 'carino';
}

type Lectura = { tipo: 'cargando' } | { tipo: 'error' } | { tipo: 'listo'; guardado: NoobyGuardado | null };

/**
 * Nooby de la cuenta. Escucha usuarios/{uid}; al abrir la pestaña (enFoco) guarda las barras
 * recalculadas y, mientras sigue abierta, las recalcula cada minuto sin escribir.
 */
export function useNooby(enFoco: boolean) {
  const uid = auth.currentUser?.uid;
  const [lectura, setLectura] = useState<Lectura>({ tipo: 'cargando' });
  const [intento, setIntento] = useState(0);
  const [ahora, setAhora] = useState(() => Date.now());
  const guardadoAlAbrir = useRef(false);

  useEffect(() => {
    if (!uid) return;
    setLectura({ tipo: 'cargando' });
    return onSnapshot(
      doc(db, 'usuarios', uid),
      (snap) => setLectura({ tipo: 'listo', guardado: (snap.data()?.nooby as NoobyGuardado | undefined) ?? null }),
      (e) => {
        console.warn(e);
        setLectura({ tipo: 'error' });
      },
    );
  }, [uid, intento]);

  const guardado = lectura.tipo === 'listo' ? lectura.guardado : null;

  // Barras de este momento, a partir de lo último guardado.
  const actuales = useCallback(
    (hasta: number): Barras =>
      guardado ? bajar(guardado, guardado.actualizado.toMillis(), hasta) : { ...INICIAL },
    [guardado],
  );

  const guardar = useCallback(
    (barras: Barras, nacido?: Timestamp) => {
      if (!uid) return;
      const momento = Date.now();
      setAhora(momento);
      const nooby: NoobyGuardado = {
        ...barras,
        actualizado: Timestamp.fromMillis(momento),
        nacido: nacido ?? guardado?.nacido ?? Timestamp.fromMillis(momento),
      };
      setDoc(doc(db, 'usuarios', uid), { nooby }, { merge: true }).catch((e) => console.warn(e));
    },
    [uid, guardado],
  );

  // Al abrir la pestaña: se calcula cuánto bajó y se guarda con el nuevo `actualizado`.
  // Si la cuenta todavía no tiene Nooby, nace uno con INICIAL.
  useEffect(() => {
    if (!enFoco) {
      guardadoAlAbrir.current = false;
      return;
    }
    if (lectura.tipo !== 'listo' || guardadoAlAbrir.current) return;
    guardadoAlAbrir.current = true;
    guardar(actuales(Date.now()));
  }, [enFoco, lectura.tipo, guardar, actuales]);

  // Mientras la pestaña está abierta, las barras se recalculan cada minuto.
  useEffect(() => {
    if (!enFoco) return;
    setAhora(Date.now());
    const id = setInterval(() => setAhora(Date.now()), MS_POR_MINUTO);
    return () => clearInterval(id);
  }, [enFoco]);

  const barras = actuales(ahora);

  const subir = (campo: keyof Barras, cuanto: number) => {
    const b = actuales(Date.now());
    guardar({ ...b, [campo]: tope(b[campo] + cuanto) });
  };

  return {
    lectura: lectura.tipo,
    reintentar: () => setIntento((i) => i + 1),
    barras,
    estado: estadoDe(barras),
    comer: () => subir('comida', SUBE_COMER),
    acariciar: () => subir('carino', SUBE_ACARICIAR),
    sumarFrutas: (frutas: number) => subir('diversion', frutas * SUBE_POR_FRUTA),
    reiniciar: () => guardar({ ...INICIAL }, Timestamp.fromMillis(Date.now())),
  };
}
