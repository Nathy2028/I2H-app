// Los 3 días del evento, sin Firebase, para usarlos también en las autopruebas.
export type Dia = 'vie' | 'sab' | 'dom';

export const dias: { id: Dia; texto: string; etiqueta: string; fecha: string }[] = [
  { id: 'vie', texto: 'Vie 19', etiqueta: 'Viernes 19', fecha: '2027-02-19' },
  { id: 'sab', texto: 'Sáb 20', etiqueta: 'Sábado 20', fecha: '2027-02-20' },
  { id: 'dom', texto: 'Dom 21', etiqueta: 'Domingo 21', fecha: '2027-02-21' },
];
