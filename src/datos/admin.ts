import { addDoc, collection, deleteDoc, deleteField, doc, getDoc, serverTimestamp, setDoc, updateDoc, type DocumentData } from 'firebase/firestore';
import { Platform } from 'react-native';
import { db } from '../servicios/firebase';

export { useColeccion, useDocumento, type Documento, type Lectura } from './escuchar';

// La versión web es solo para la cuenta de admin (D25); la app del teléfono es para todos.
export const soloAdmin = Platform.OS === 'web';

// Admin = existe admins/{uid}. Las reglas solo dejan leerlo al admin: a cualquier otra cuenta le falla y cuenta como «no».
export async function esAdmin(uid: string): Promise<boolean> {
  try {
    return (await getDoc(doc(db, 'admins', uid))).exists();
  } catch {
    return false;
  }
}

// Crea (id null) o actualiza un documento. Devuelve el id.
export async function guardarDocumento(coleccion: string, id: string | null, datos: DocumentData, alCrear?: DocumentData) {
  if (id) {
    await updateDoc(doc(db, coleccion, id), datos);
    return id;
  }
  return (await addDoc(collection(db, coleccion), { ...datos, ...alCrear })).id;
}

export const eliminarDocumento = (coleccion: string, id: string) => deleteDoc(doc(db, coleccion, id));

export const fijarDocumento = (ruta: string, datos: DocumentData) => setDoc(doc(db, ruta), datos, { merge: true });

export const leerDocumento = async (ruta: string) => (await getDoc(doc(db, ruta))).data() ?? null;

export const marcaDeTiempo = serverTimestamp;

// Borra un campo al actualizar un documento (por ejemplo, los campos del formato viejo de los mentores).
export const campoBorrado = deleteField;
