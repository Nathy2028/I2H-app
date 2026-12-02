import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../src/components/EstadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { textos } from '../../src/textos';

// El plano llega en la entrega final (spec 04, A26).
export default function Mapa() {
  return (
    <Pantalla>
      <EncabezadoPantalla etiqueta="Campus USFQ" titulo="Mapa" />
      <EstadoPantalla tipo="vacio" mensaje={textos.muyPronto} />
    </Pantalla>
  );
}
