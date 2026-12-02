import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { useColeccion } from './escuchar';

export type Anuncio = { id: string; titulo: string; mensaje: string; creado?: { toMillis: () => number } };

const CLAVE_VISTO = 'anuncios:ultimoVisto';
export const momento = (a: Anuncio) => a.creado?.toMillis?.() ?? 0;

// Anuncios en tiempo real, del más nuevo al más viejo (spec 07).
export function useAnuncios() {
  const lectura = useColeccion('anuncios');
  const anuncios = lectura.tipo === 'listo' ? [...(lectura.datos as Anuncio[])].sort((a, b) => momento(b) - momento(a)) : [];
  return { lectura, anuncios };
}

// Hasta qué anuncio vio la persona en este teléfono (compartido por el aviso, el Inicio y la lista).
let vistoGuardado: number | undefined;
const oyentes = new Set<(v: number) => void>();
const lectura = AsyncStorage.getItem(CLAVE_VISTO).then((v) => {
  vistoGuardado ??= Number(v) || 0;
  oyentes.forEach((o) => o(vistoGuardado!));
});

// undefined = todavía leyendo.
export function useUltimoVisto() {
  const [visto, setVisto] = useState(vistoGuardado);
  useEffect(() => {
    oyentes.add(setVisto);
    lectura.then(() => setVisto(vistoGuardado));
    return () => {
      oyentes.delete(setVisto);
    };
  }, []);
  const marcarVisto = useCallback((hasta: number) => {
    vistoGuardado = Math.max(vistoGuardado ?? 0, hasta);
    oyentes.forEach((o) => o(vistoGuardado!));
    AsyncStorage.setItem(CLAVE_VISTO, String(vistoGuardado));
  }, []);
  return { visto, marcarVisto };
}

// «ahora», «hace 5 min», «hace 3 h», «ayer» o «19 feb».
export function haceCuanto(ms: number, ahora = Date.now()) {
  if (!ms) return '';
  const min = Math.floor((ahora - ms) / 60_000);
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  if (min < 24 * 60) return `hace ${Math.floor(min / 60)} h`;
  if (min < 48 * 60) return 'ayer';
  return new Date(ms).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' }).replace('.', '');
}
