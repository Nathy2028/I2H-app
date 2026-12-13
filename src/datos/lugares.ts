// Los 5 lugares del evento (PRD D11, spec 04). La agenda y los mentores usan estos nombres tal cual.
export const lugares = [
  'Casa Blanca',
  'Salón Azul',
  'Patio interno del Da Vinci',
  'Calderón de la Barca',
  'Shakespeare',
] as const;

export type Lugar = (typeof lugares)[number];

export function esLugar(valor: unknown): valor is Lugar {
  return typeof valor === 'string' && (lugares as readonly string[]).includes(valor);
}

// numero: el de la leyenda. llegada: el último paso de la ruta. edificio: id de OpenStreetMap que se resalta
// (campus-edificios.json). Calderón de la Barca está dentro de Cicerón y Shakespeare dentro de Hayek.
export const infoLugares: Record<Lugar, { numero: number; llegada: string; edificio: string }> = {
  'Casa Blanca': { numero: 1, llegada: 'Llegaste a la Casa Blanca', edificio: 'way/395849376' },
  'Salón Azul': { numero: 2, llegada: 'Llegaste al Salón Azul', edificio: 'way/395848711' },
  'Patio interno del Da Vinci': { numero: 3, llegada: 'Llegaste al patio interno del Da Vinci', edificio: 'relation/8744168' },
  'Calderón de la Barca': { numero: 4, llegada: 'Llegaste al Calderón de la Barca', edificio: 'way/1036857030' },
  Shakespeare: { numero: 5, llegada: 'Llegaste al Shakespeare', edificio: 'way/1049493937' },
};
