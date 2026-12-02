import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../servicios/firebase';
import { dias } from './agenda';
import { useColeccion, useDocumento } from './escuchar';
import type { Usuario } from './usuario';

export type Mentor = {
  id: string;
  nombre: string;
  foto?: string;
  cargo: string;
  sobre: string;
  dia: string;
  lugar: string;
  horarios: string[];
  disponible?: boolean;
};

// Mentores que el admin marcó como disponibles en el panel, en tiempo real y por nombre.
export function useMentoresDisponibles() {
  const lectura = useColeccion('mentores');
  const mentores =
    lectura.tipo === 'listo'
      ? (lectura.datos as Mentor[]).filter((m) => m.disponible === true).sort((a, b) => a.nombre.localeCompare(b.nombre))
      : [];
  return { lectura, mentores };
}

// «Vie 19 · Salón Azul · 10:00, 10:20»
export const resumenMentoria = (m: Omit<Mentor, 'id'>) =>
  [dias.find((d) => d.id === m.dia)?.texto, m.lugar, (m.horarios ?? []).join(', ')].filter(Boolean).join(' · ');

const idSolicitud = (mentor: string) => `${auth.currentUser?.uid}_${mentor}`;

// Un mentor, el pedido de esta persona (si ya lo hizo) y, solo entonces, su teléfono (las reglas lo exigen).
export function useMentor(id: string) {
  const mentor = useDocumento(`mentores/${id}`);
  const solicitud = useDocumento(`solicitudesMentoria/${idSolicitud(id)}`);
  // Se espera a que el servidor confirme el pedido (creado ya tiene hora): antes de eso,
  // las reglas todavía no lo ven y negarían el teléfono.
  const pedido = solicitud.tipo === 'listo' && solicitud.datos !== null && solicitud.datos.creado != null;
  const contacto = useDocumento(pedido ? `mentoresContacto/${id}` : null);
  return { mentor, solicitud, pedido, contacto };
}

// Crea el pedido. Firestore lo rechaza (permiso denegado) si la clave no es la de privado/mentorias.
export function pedirMentoria(mentorId: string, mentorNombre: string, clave: string, usuario: Usuario | null) {
  const user = auth.currentUser!;
  return setDoc(doc(db, 'solicitudesMentoria', idSolicitud(mentorId)), {
    uid: user.uid,
    nombre: usuario?.nombre ?? '',
    correo: user.email ?? '',
    reto: usuario?.reto ?? '',
    mentor: mentorId,
    mentorNombre,
    clave,
    creado: serverTimestamp(),
  });
}
