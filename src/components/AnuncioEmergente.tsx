import { router } from 'expo-router';
import { haceCuanto, momento, useAnuncios, useUltimoVisto } from '../datos/anuncios';
import { DialogoConfirmar } from './DialogoConfirmar';
import { Pastilla } from './Pastilla';

// Cuando llega un anuncio que esta persona no vio, aparece encima de la app (en tiempo real).
// Al cerrarlo o abrir la lista, queda visto en este teléfono.
export function AnuncioEmergente() {
  const { anuncios } = useAnuncios();
  const { visto, marcarVisto } = useUltimoVisto();
  const ultimo = anuncios[0];
  const nuevo = visto !== undefined && ultimo && momento(ultimo) > visto ? ultimo : null;

  return (
    <DialogoConfirmar
      visible={!!nuevo}
      encabezado={
        <Pastilla
          texto={`Nuevo anuncio · ${nuevo ? haceCuanto(momento(nuevo)) : ''}`}
          variante="primario"
          etiquetaAccesible="Anuncio nuevo de la organización"
        />
      }
      titulo={nuevo?.titulo ?? ''}
      mensaje={nuevo?.mensaje ?? ''}
      textoConfirmar="Ver todos los anuncios"
      alConfirmar={() => {
        if (nuevo) marcarVisto(momento(nuevo));
        router.push('/anuncios');
      }}
      textoCancelar="Cerrar"
      alCancelar={() => nuevo && marcarVisto(momento(nuevo))}
    />
  );
}
