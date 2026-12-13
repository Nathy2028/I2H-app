import { useMemo } from 'react';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { Mapa3D } from '../../src/components/Mapa3D';
import { Pantalla } from '../../src/components/Pantalla';
import { edificios, grafo, origen } from '../../src/datos/campus';
import { ruta } from '../../src/datos/rutas';

// Provisional (tarea 5 del plan): ruta fija de la entrada principal al Shakespeare. La tarea 7 arma la pantalla.
export default function Mapa() {
  const camino = useMemo(() => {
    const destino = grafo.entradas.Shakespeare;
    return grafo.principal === null || destino === undefined ? null : ruta(grafo, grafo.principal, destino);
  }, []);
  return (
    <Pantalla desplazable={false}>
      <EncabezadoPantalla etiqueta="Campus USFQ" titulo="Mapa" />
      <Mapa3D
        edificios={edificios}
        grafo={grafo}
        origen={origen}
        camino={camino}
        elegido="Shakespeare"
        usuario={null}
        alElegir={() => {}}
      />
    </Pantalla>
  );
}
