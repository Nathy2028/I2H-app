import { useColeccion, useDocumento } from './escuchar';

export type Reto = { id: string; categoria: string; nombre: string; descripcionGeneral: string; orden: number };

// Si config/evento no existe, los detalles se consideran cerrados (D24).
export function useDetallesVisibles() {
  const config = useDocumento('config/evento');
  return { config, visibles: config.tipo === 'listo' && config.datos?.detallesRetosVisibles === true };
}

// Retos en tiempo real, ordenados por `orden`.
export function useRetos() {
  const lectura = useColeccion('retos');
  const retos = lectura.tipo === 'listo' ? [...(lectura.datos as Reto[])].sort((a, b) => a.orden - b.orden) : [];
  return { lectura, retos };
}

// Un reto y, solo si están abiertos, sus detalles: las reglas rechazan leer retosDetalles cerrados (D24).
export function useReto(id: string) {
  const reto = useDocumento(`retos/${id}`);
  const { config, visibles } = useDetallesVisibles();
  const detalles = useDocumento(visibles ? `retosDetalles/${id}` : null);
  return { reto, config, visibles, detalles };
}
