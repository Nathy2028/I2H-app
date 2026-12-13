// Ubicación del usuario para el mapa (spec 04): solo en primer plano y solo con la pestaña Mapa abierta.
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import type { Ubicacion } from './rutas';

type Estado = 'sinPedir' | 'negado' | 'activo';

const aEstado = (p: Location.LocationPermissionResponse): Estado =>
  p.granted ? 'activo' : p.canAskAgain ? 'sinPedir' : 'negado';

export function useUbicacion(): { estado: Estado; posicion: Ubicacion | null; pedir: () => void } {
  const [estado, setEstado] = useState<Estado>('sinPedir');
  const [posicion, setPosicion] = useState<Ubicacion | null>(null);
  const [enUso, setEnUso] = useState(AppState.currentState === 'active');

  // Al volver a la app (por ejemplo, desde Ajustes tras «Activar ubicación») se vuelve a leer el permiso.
  useEffect(() => {
    const leer = () => Location.getForegroundPermissionsAsync().then((p) => setEstado(aEstado(p)));
    leer();
    const sub = AppState.addEventListener('change', (s) => {
      setEnUso(s === 'active');
      if (s === 'active') leer();
    });
    return () => sub.remove();
  }, []);

  const pedir = useCallback(() => {
    Location.requestForegroundPermissionsAsync().then((p) => setEstado(aEstado(p)));
  }, []);

  // Se escucha el GPS solo con la pestaña enfocada y la app en primer plano; si no, se detiene (batería).
  useFocusEffect(
    useCallback(() => {
      if (estado !== 'activo' || !enUso) return;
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
    }, [estado, enUso]),
  );

  return { estado, posicion, pedir };
}
