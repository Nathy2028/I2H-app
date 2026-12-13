// Ubicación del usuario para el mapa (spec 04): solo en primer plano y solo con la pestaña Mapa abierta.
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import type { Ubicacion } from './rutas';

type Estado = 'sinPedir' | 'negado' | 'activo';

const aEstado = (p: Location.LocationPermissionResponse): Estado =>
  p.granted ? 'activo' : p.canAskAgain ? 'sinPedir' : 'negado';

export function useUbicacion(): { estado: Estado; posicion: Ubicacion | null; pedir: () => void } {
  const [estado, setEstado] = useState<Estado>('sinPedir');
  const [posicion, setPosicion] = useState<Ubicacion | null>(null);

  useEffect(() => {
    Location.getForegroundPermissionsAsync().then((p) => setEstado(aEstado(p)));
  }, []);

  const pedir = useCallback(() => {
    Location.requestForegroundPermissionsAsync().then((p) => setEstado(aEstado(p)));
  }, []);

  // Se escucha el GPS solo mientras la pestaña está enfocada; al salir se detiene (batería).
  useFocusEffect(
    useCallback(() => {
      if (estado !== 'activo') return;
      let suscripcion: Location.LocationSubscription | null = null;
      let vigente = true;
      Location.watchPositionAsync({ accuracy: Location.Accuracy.High, distanceInterval: 5 }, ({ coords }) =>
        setPosicion({ lat: coords.latitude, lng: coords.longitude, precision: coords.accuracy ?? null }),
      )
        .then((s) => (vigente ? (suscripcion = s) : s.remove()))
        .catch(() => setPosicion(null));
      return () => {
        vigente = false;
        suscripcion?.remove();
      };
    }, [estado]),
  );

  return { estado, posicion, pedir };
}
