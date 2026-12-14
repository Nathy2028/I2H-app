import { useColeccion, useDocumento } from './escuchar';

// Campos que guarda el panel en jueces/{id} (spec 07, duda 2).
export type Juez = {
  id: string;
  nombre: string;
  foto?: string;
  credenciales: string;
  orden: number;
};

// Jurado del panel, en tiempo real y por orden. Se ve desde siempre (D12).
export function useJueces() {
  const lectura = useColeccion('jueces');
  const jueces =
    lectura.tipo === 'listo' ? [...(lectura.datos as Juez[])].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)) : [];
  return { lectura, jueces };
}

export const useJuez = (id: string) => useDocumento(`jueces/${id}`);
