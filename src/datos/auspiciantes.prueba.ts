// Autoprueba de las reglas del banner y del sitio web de los auspiciantes: npm run prueba:auspiciantes
import { esUrlSitio, siguiente } from './reglasAuspiciantes';

let casos = 0;
function afirmar(condicion: boolean, mensaje: string) {
  if (!condicion) throw new Error(mensaje);
  casos++;
}

// El banner pasa al siguiente y vuelve al primero; un índice que quedó fuera de rango (se borró uno) vuelve a 0.
afirmar(siguiente(0, 3) === 1, 'del primero al segundo');
afirmar(siguiente(2, 3) === 0, 'del último al primero');
afirmar(siguiente(5, 3) === 0, 'fuera de rango vuelve al primero');
afirmar(siguiente(0, 1) === 0, 'con uno solo se queda');
afirmar(siguiente(0, 0) === 0, 'sin auspiciantes no se rompe');

// Solo se abre un sitio https:// de verdad.
for (const bien of ['https://cursor.com', 'https://www.nttdata.com/ec/es', 'https://supabase.com/?ref=i2h'])
  afirmar(esUrlSitio(bien), `debería aceptar ${bien}`);
for (const mal of ['cursor.com', 'http://cursor.com', 'javascript:alert(1)', 'https://', 'https://localhost', '', ' ', 'https://exa mple.com', undefined, null, 42])
  afirmar(!esUrlSitio(mal), `debería rechazar ${JSON.stringify(mal)}`);

console.log(`✓ auspiciantes: ${casos} casos`);
