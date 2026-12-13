import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { Mapa3D } from '../../src/components/Mapa3D';
import { Pantalla } from '../../src/components/Pantalla';

export default function Mapa() {
  return (
    <Pantalla>
      <EncabezadoPantalla etiqueta="Campus USFQ" titulo="Mapa" />
      <Mapa3D />
    </Pantalla>
  );
}
