// Autoprueba de los horarios de los mentores (spec 07): npm run prueba:horarios
import { agruparPorDia, aBloques, leerHorario, resumenDias, validarBloques, type BloqueFormulario } from './horariosMentores';

let casos = 0;
function afirmar(condicion: boolean, mensaje: string) {
  if (!condicion) throw new Error(mensaje);
  casos++;
}
const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// El horario se escribe con guion; los espacios alrededor del guion se aceptan y se quitan.
afirmar(igual(leerHorario('12:00-14:00'), { desde: '12:00', hasta: '14:00' }), '12:00-14:00');
afirmar(igual(leerHorario(' 09:30 - 10:00 '), { desde: '09:30', hasta: '10:00' }), 'con espacios');
for (const mal of ['12:00, 14:00', '12:00', '12-14', '9:00-10:00', '12:00-24:00', '12:60-13:00', '12:00 a 14:00', '', '12:00-14:00-15:00'])
  afirmar(leerHorario(mal) === null, `debería rechazar «${mal}»`);
// «hasta» tiene que ser después de «desde».
afirmar(leerHorario('14:00-12:00') === null, 'al revés');
afirmar(leerHorario('12:00-12:00') === null, 'sin duración');

const b = (dia: string, horario: string, lugares: string[]): BloqueFormulario => ({ dia, horario, lugares });
const ejemplo = [
  b('sab', '12:00-14:00', ['Salón Azul', 'Casa Blanca']),
  b('sab', '16:00-17:00', ['Casa Blanca']),
  b('vie', '10:00-11:00', ['Shakespeare']),
];

// Validación: sin errores en el ejemplo del equipo.
afirmar(validarBloques(ejemplo).every((e) => e === undefined), 'el ejemplo es válido');
// Cada bloque necesita día, horario válido y al menos un lugar de los 5 del mapa.
afirmar(validarBloques([b('', '12:00-14:00', ['Salón Azul'])])[0] !== undefined, 'sin día');
afirmar(validarBloques([b('sab', '12:00, 14:00', ['Salón Azul'])])[0] !== undefined, 'horario con coma');
afirmar(validarBloques([b('sab', '14:00-12:00', ['Salón Azul'])])[0] !== undefined, 'horario al revés');
afirmar(validarBloques([b('sab', '12:00-14:00', [])])[0] !== undefined, 'sin lugares');
afirmar(validarBloques([b('sab', '12:00-14:00', ['Biblioteca'])])[0] !== undefined, 'lugar que no es del mapa');
afirmar(validarBloques([b('lun', '12:00-14:00', ['Salón Azul'])])[0] !== undefined, 'día fuera del evento');

// Dos bloques que se cruzan el mismo día: el error va en el que se cruza (el que viene después en la lista).
const cruce = validarBloques([b('sab', '12:00-14:00', ['Salón Azul']), b('sab', '13:00-15:00', ['Casa Blanca'])]);
afirmar(cruce[0] === undefined && cruce[1] !== undefined, 'sáb 12-14 y sáb 13-15 se cruzan: error en el segundo');
const dentro = validarBloques([b('sab', '12:00-16:00', ['Salón Azul']), b('sab', '13:00-14:00', ['Salón Azul'])]);
afirmar(dentro[1] !== undefined, 'un bloque dentro de otro también se cruza');
const antes = validarBloques([b('sab', '13:00-15:00', ['Salón Azul']), b('sab', '12:00-14:00', ['Salón Azul'])]);
afirmar(antes[0] === undefined && antes[1] !== undefined, 'el cruce se marca en el que viene después aunque empiece antes');
// Pegados (uno termina cuando empieza el otro) o en otro día no se cruzan.
afirmar(validarBloques([b('sab', '12:00-14:00', ['Salón Azul']), b('sab', '14:00-16:00', ['Salón Azul'])]).every((e) => !e), 'pegados no se cruzan');
afirmar(validarBloques([b('sab', '12:00-14:00', ['Salón Azul']), b('dom', '12:00-14:00', ['Salón Azul'])]).every((e) => !e), 'otro día no se cruza');
// Un bloque mal escrito no cuenta para los cruces (ya tiene su propio error).
afirmar(validarBloques([b('sab', 'mal', ['Salón Azul']), b('sab', '12:00-14:00', ['Salón Azul'])])[1] === undefined, 'el mal escrito no cruza');

// Del formulario a Firestore: desde y hasta por separado, sin lugares repetidos.
afirmar(
  igual(aBloques([b('sab', ' 12:00 - 14:00 ', ['Salón Azul', 'Salón Azul', 'Casa Blanca'])]), [
    { dia: 'sab', desde: '12:00', hasta: '14:00', lugares: ['Salón Azul', 'Casa Blanca'] },
  ]),
  'a bloques',
);

// En la app: por día (vie, sáb, dom) y por hora; los lugares separados por coma, la hora con guion.
const guardados = aBloques(ejemplo);
afirmar(
  igual(agruparPorDia(guardados), [
    { dia: 'vie', titulo: 'Vie 19', lineas: ['10:00-11:00 · Shakespeare'] },
    {
      dia: 'sab',
      titulo: 'Sáb 20',
      lineas: ['12:00-14:00 · Salón Azul, Casa Blanca', '16:00-17:00 · Casa Blanca'],
    },
  ]),
  'agrupados por día',
);
afirmar(resumenDias(guardados) === 'Vie 19 · Sáb 20', 'resumen de días');
afirmar(resumenDias([]) === '' && agruparPorDia(undefined).length === 0, 'mentor sin bloques (formato viejo)');

console.log(`✓ horarios de mentores: ${casos} casos`);
