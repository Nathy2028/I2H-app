import { conBarras } from '../datos/cuenta';
import { CampoTexto } from './CampoTexto';

type Props = { etiqueta: string; valor: string; alCambiar: (valor: string) => void; error?: string };

// Fecha como texto DD/MM/AAAA con teclado numérico (sin librerías de calendario). Pone las barras al escribir;
// al borrar no las vuelve a poner, para que se pueda borrar una barra.
export function CampoFecha({ etiqueta, valor, alCambiar, error }: Props) {
  return (
    <CampoTexto
      etiqueta={etiqueta}
      tipo="numero"
      valor={valor}
      alCambiar={(t) => alCambiar(t.length < valor.length ? t : conBarras(t))}
      ayuda="Día/mes/año, por ejemplo 19/02/2005."
      error={error}
      obligatorio
    />
  );
}
