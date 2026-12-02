import { deleteField, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { auth, db } from '../servicios/firebase';

export type Usuario = {
  nombre: string;
  correo: string;
  activo: boolean;
  mentoriasHabilitadas: boolean;
  /** Id del reto elegido; no existe hasta que la persona lo elige (paso 2 del registro). */
  reto?: string;
  /** Cambio de reto pedido desde el perfil, a la espera de que el admin lo apruebe. */
  retoSolicitado?: string;
};

// La app solo escribe en usuarios/{su uid} (spec 00).
export function crearUsuario(uid: string, nombre: string, correo: string) {
  return setDoc(doc(db, 'usuarios', uid), {
    nombre,
    correo,
    activo: true,
    mentoriasHabilitadas: false,
    creado: serverTimestamp(),
  });
}

export function guardarNombre(uid: string, nombre: string) {
  return updateDoc(doc(db, 'usuarios', uid), { nombre });
}

// Primera elección (paso 2 del registro). Después, el reto solo lo cambia el admin al aprobar.
export function guardarReto(uid: string, reto: string) {
  return updateDoc(doc(db, 'usuarios', uid), { reto });
}

// Pide cambiar de reto; si vuelve a elegir su reto actual, retira la solicitud.
export function solicitarCambioReto(uid: string, reto: string, actual?: string) {
  return updateDoc(doc(db, 'usuarios', uid), { retoSolicitado: reto === actual ? deleteField() : reto });
}

export function cancelarCambioReto(uid: string) {
  return updateDoc(doc(db, 'usuarios', uid), { retoSolicitado: deleteField() });
}

// Panel de admin: aprobar pasa la solicitud a `reto`; rechazar solo la borra.
export function resolverCambioReto(uid: string, retoSolicitado: string, aprobar: boolean) {
  return updateDoc(
    doc(db, 'usuarios', uid),
    aprobar ? { reto: retoSolicitado, retoSolicitado: deleteField() } : { retoSolicitado: deleteField() },
  );
}

// Escucha el documento: al registrarse, el nombre aparece en cuanto se guarda.
export function useUsuario() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const uid = auth.currentUser?.uid;
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      doc(db, 'usuarios', uid),
      (snap) => setUsuario((snap.data() as Usuario | undefined) ?? null),
      (e) => console.warn(e),
    );
  }, [uid]);
  return usuario;
}

export const iniciales = (nombre?: string) =>
  (nombre ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
