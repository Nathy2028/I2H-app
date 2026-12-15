// Autoprueba de las reglas de la cuenta (fechas, edad, verificación): npm run prueba:cuenta
import { aTextoFecha, conBarras, edad, fechaLarga, leerFecha, necesitaVerificar } from './cuenta';

let casos = 0;
function afirmar(condicion: boolean, mensaje: string) {
  if (!condicion) throw new Error(mensaje);
  casos++;
}

const hoy = new Date(2026, 11, 14);

// Fecha de nacimiento: DD/MM/AAAA real, no futura, desde 1900.
afirmar(leerFecha('19/02/2005', hoy) === '2005-02-19', `fecha normal: ${leerFecha('19/02/2005', hoy)}`);
afirmar(leerFecha(' 19/02/2005 ', hoy) === '2005-02-19', 'con espacios alrededor');
afirmar(leerFecha('29/02/2024', hoy) === '2024-02-29', 'bisiesto');
afirmar(leerFecha('14/12/2026', hoy) === '2026-12-14', 'nacido hoy');
for (const mala of ['31/02/2005', '29/02/2023', '00/01/2000', '15/13/2000', '15/12/2026', '01/01/1899', '1/2/2005', '19-02-2005', '', 'abc'])
  afirmar(leerFecha(mala, hoy) === null, `debería rechazar «${mala}»`);

// Edad cumplida, también para los nacidos un 29 de febrero.
afirmar(edad('2005-12-14', hoy) === 21, 'cumple hoy');
afirmar(edad('2005-12-15', hoy) === 20, 'cumple mañana');
afirmar(edad('2004-02-29', new Date(2027, 1, 28)) === 22, '29 de febrero: el 28 todavía no');
afirmar(edad('2004-02-29', new Date(2027, 2, 1)) === 23, '29 de febrero: el 1 de marzo sí');

// El campo pone las barras mientras escribes.
afirmar(conBarras('19') === '19', 'dos cifras');
afirmar(conBarras('190') === '19/0', 'tres cifras');
afirmar(conBarras('19022005') === '19/02/2005', 'completa');
afirmar(conBarras('19/02/20051') === '19/02/2005', 'no pasa de 8 cifras');
afirmar(conBarras('19-02-2005') === '19/02/2005', 'otros separadores');

// De ida y vuelta para el formulario, y larga para el panel.
afirmar(aTextoFecha('2005-02-19') === '19/02/2005', 'al formulario');
afirmar(fechaLarga('2005-02-19') === '19 de febrero de 2005', `larga: ${fechaLarga('2005-02-19')}`);

// Verificar el correo: solo cuentas nuevas con contraseña que todavía no lo verificaron.
const nueva = { emailVerified: false, creado: 'Mon, 14 Dec 2026 15:00:00 GMT', proveedores: ['password'] };
afirmar(necesitaVerificar(nueva), 'cuenta nueva sin verificar');
afirmar(!necesitaVerificar({ ...nueva, creado: 'Sun, 13 Dec 2026 15:00:00 GMT' }), 'cuenta de antes entra como siempre');
afirmar(!necesitaVerificar({ ...nueva, emailVerified: true }), 'ya verificada');
afirmar(!necesitaVerificar({ ...nueva, proveedores: ['google.com'] }), 'Google ya viene verificado');
afirmar(!necesitaVerificar({ ...nueva, creado: undefined }), 'sin fecha de creación no se bloquea');

console.log(`✓ cuenta: ${casos} casos`);
