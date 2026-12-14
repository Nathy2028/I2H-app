import { collection, doc, onSnapshot, type DocumentData } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../servicios/firebase';

export type Documento = { id: string } & DocumentData;
type Estado<T> = { tipo: 'cargando' } | { tipo: 'error' } | { tipo: 'listo'; datos: T };
export type Lectura<T> = Estado<T> & { reintentar: () => void };

// Escucha en tiempo real: lo que el admin cambia en el panel aparece solo en la app (D10), sin recargar.
function useEscucha<T>(
  clave: string | null,
  suscribir: (listo: (datos: T) => void, fallo: (e: unknown) => void) => () => void,
): Lectura<T> {
  const [estado, setEstado] = useState<Estado<T>>({ tipo: 'cargando' });
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    if (clave === null) return;
    setEstado({ tipo: 'cargando' });
    return suscribir(
      (datos) => setEstado({ tipo: 'listo', datos }),
      (e) => {
        console.warn(e);
        setEstado({ tipo: 'error' });
      },
    );
    // suscribir depende solo de clave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, intento]);
  return { ...estado, reintentar: () => setIntento((i) => i + 1) } as Lectura<T>;
}

// Sin conexión, Firestore no avisa con un error: entrega lo que tenga en caché, aunque sea nada.
// Una respuesta vacía que viene solo de la caché se trata como error, para mostrar «Reintentar»
// y no un estado vacío falso. Si la caché tiene datos, se muestran.
const sinConexion = new Error('Sin conexión: la caché no tiene estos datos');

export function useColeccion(nombre: string) {
  return useEscucha<Documento[]>(nombre, (listo, fallo) =>
    onSnapshot(
      collection(db, nombre),
      (s) =>
        s.empty && s.metadata.fromCache
          ? fallo(sinConexion)
          : listo(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      fallo,
    ),
  );
}

// null en datos = el documento no existe. Con ruta null no escucha nada (por ejemplo, detalles cerrados).
export function useDocumento(ruta: string | null) {
  return useEscucha<DocumentData | null>(ruta, (listo, fallo) =>
    onSnapshot(
      doc(db, ruta!),
      (s) => (!s.exists() && s.metadata.fromCache ? fallo(sinConexion) : listo(s.data() ?? null)),
      fallo,
    ),
  );
}
