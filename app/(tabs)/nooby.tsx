import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../src/components/EstadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { textos } from '../../src/textos';

// La consola de Nooby llega con la spec 06.
export default function CuidaANooby() {
  return (
    <Pantalla>
      <EncabezadoPantalla etiqueta="Tu mascota" titulo="Cuida a Nooby" />
      <EstadoPantalla tipo="vacio" mensaje={textos.muyPronto} />
    </Pantalla>
  );
}
