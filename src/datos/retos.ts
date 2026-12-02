import { collection, doc, getDoc, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../servicios/firebase';

export type Reto = { id: string; categoria: string; nombre: string; descripcionGeneral: string; orden: number };

// Si config/evento no existe, los detalles se consideran cerrados (D24).
export async function detallesVisibles(): Promise<boolean> {
  const snap = await getDoc(doc(db, 'config', 'evento'));
  return snap.data()?.detallesRetosVisibles === true;
}

export async function leerRetos() {
  const [snap, visibles] = await Promise.all([getDocs(query(collection(db, 'retos'), orderBy('orden'))), detallesVisibles()]);
  return { retos: snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Reto, 'id'>) })), visibles };
}

// Las reglas de Firestore rechazan leer retosDetalles mientras estén cerrados: solo se pide si están abiertos.
export async function leerReto(id: string) {
  const [snap, visibles] = await Promise.all([getDoc(doc(db, 'retos', id)), detallesVisibles()]);
  if (!snap.exists()) throw new Error(`No existe el reto ${id}`);
  const reto = { id: snap.id, ...(snap.data() as Omit<Reto, 'id'>) };
  const detalles = visibles ? ((await getDoc(doc(db, 'retosDetalles', id))).data()?.detalles as string | undefined) : undefined;
  return { reto, visibles, detalles };
}
