import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

type Estado<T> = { tipo: 'cargando' } | { tipo: 'error' } | { tipo: 'listo'; datos: T };

// Lee al entrar a la pantalla (así se ven los cambios de Firestore al volver a la pestaña, D10).
export function useDatos<T>(leer: () => Promise<T>) {
  const [estado, setEstado] = useState<Estado<T>>({ tipo: 'cargando' });

  const cargar = useCallback(() => {
    let vigente = true;
    setEstado((e) => (e.tipo === 'listo' ? e : { tipo: 'cargando' }));
    leer()
      .then((datos) => vigente && setEstado({ tipo: 'listo', datos }))
      .catch((e) => {
        console.warn(e);
        if (vigente) setEstado({ tipo: 'error' });
      });
    return () => {
      vigente = false;
    };
  }, [leer]);

  useFocusEffect(cargar);

  return { estado, reintentar: () => { setEstado({ tipo: 'cargando' }); cargar(); } };
}
