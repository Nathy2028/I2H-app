import { useEffect, useState } from 'react';
import { useColeccion } from './escuchar';

export type Dia = 'vie' | 'sab' | 'dom';
export type Actividad = { id: string; dia: Dia; hora: string; actividad: string; lugar: string };

export const dias: { id: Dia; texto: string; etiqueta: string; fecha: string }[] = [
  { id: 'vie', texto: 'Vie 19', etiqueta: 'Viernes 19', fecha: '2027-02-19' },
  { id: 'sab', texto: 'Sáb 20', etiqueta: 'Sábado 20', fecha: '2027-02-20' },
  { id: 'dom', texto: 'Dom 21', etiqueta: 'Domingo 21', fecha: '2027-02-21' },
];

// Fecha de prueba para ver «● AHORA» y «Próximo» antes del evento (spec 03).
// Ejemplo: new Date('2027-02-19T10:30:00'). Déjala en null para usar la hora real.
const FECHA_PRUEBA: Date | null = null;

export const ahora = () => FECHA_PRUEBA ?? new Date();

// La hora actual, renovada cada minuto: las pestañas siguen montadas y «● AHORA» debe pasar
// a la siguiente actividad sin salir de la pantalla.
export function useAhora() {
  const [momento, setMomento] = useState(ahora);
  useEffect(() => {
    const id = setInterval(() => setMomento(ahora()), 60_000);
    return () => clearInterval(id);
  }, []);
  return momento;
}

const inicio = (a: Actividad) => new Date(`${dias.find((d) => d.id === a.dia)!.fecha}T${a.hora}:00`);

// Todas las actividades, en tiempo real y ordenadas por día y hora (S11), sin importar el orden en Firestore.
export function useAgenda() {
  const lectura = useColeccion('agenda');
  const actividades =
    lectura.tipo === 'listo'
      ? (lectura.datos as Actividad[])
          .filter((a) => dias.some((d) => d.id === a.dia) && /^\d\d:\d\d$/.test(a.hora))
          .sort((a, b) => inicio(a).getTime() - inicio(b).getTime())
      : [];
  return { lectura, actividades };
}

// Día del evento que corresponde a hoy, o el viernes si hoy no es día del evento.
export function diaPorDefecto(): Dia {
  const hoy = ahora();
  const local = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  return dias.find((d) => d.fecha === local)?.id ?? 'vie';
}

// Fin de una actividad: el inicio de la siguiente del mismo día, o las 23:59 si es la última.
function fin(a: Actividad, ordenadas: Actividad[]) {
  const siguiente = ordenadas.find((b) => b.dia === a.dia && inicio(b) > inicio(a));
  return siguiente ? inicio(siguiente) : new Date(`${dias.find((d) => d.id === a.dia)!.fecha}T23:59:59`);
}

export function enCurso(a: Actividad, ordenadas: Actividad[], momento = ahora()) {
  return inicio(a) <= momento && momento < fin(a, ordenadas);
}

// Las próximas actividades (incluye la que está en curso), para el Inicio.
export function proximas(ordenadas: Actividad[], cuantas: number, momento = ahora()) {
  return ordenadas.filter((a) => fin(a, ordenadas) > momento).slice(0, cuantas);
}
