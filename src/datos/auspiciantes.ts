import { useColeccion, useDocumento } from './escuchar';

export { esUrlSitio, siguiente } from './reglasAuspiciantes';

export type Auspiciante = {
  id: string;
  nombre: string;
  logo?: string;
  descripcion: string;
  orden: number;
  url?: string;
};

// Auspiciantes del panel, en tiempo real y por orden.
export function useAuspiciantes() {
  const lectura = useColeccion('auspiciantes');
  const auspiciantes =
    lectura.tipo === 'listo' ? [...(lectura.datos as Auspiciante[])].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)) : [];
  return { lectura, auspiciantes };
}

export const useAuspiciante = (id: string) => useDocumento(`auspiciantes/${id}`);
