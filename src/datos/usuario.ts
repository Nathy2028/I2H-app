import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { auth, db } from '../servicios/firebase';

export type Usuario = { nombre: string; correo: string; activo: boolean; mentoriasHabilitadas: boolean };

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
