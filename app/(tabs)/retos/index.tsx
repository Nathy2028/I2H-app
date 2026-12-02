import { router } from 'expo-router';
import { EncabezadoPantalla } from '../../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../../src/components/EstadoPantalla';
import { Pantalla } from '../../../src/components/Pantalla';
import { TarjetaReto } from '../../../src/components/TarjetaReto';
import { useDetallesVisibles, useRetos } from '../../../src/datos/retos';
import { textos } from '../../../src/textos';

export default function Retos() {
  const { lectura, retos } = useRetos();
  const { config, visibles } = useDetallesVisibles();
  const reintentar = () => {
    lectura.reintentar();
    config.reintentar();
  };

  return (
    <Pantalla>
      <EncabezadoPantalla etiqueta="Solo en la app" titulo="Retos" />
      {(lectura.tipo === 'cargando' || config.tipo === 'cargando') && (
        <EstadoPantalla tipo="cargando" mensaje={textos.cargando.retos} />
      )}
      {(lectura.tipo === 'error' || config.tipo === 'error') && (
        <EstadoPantalla tipo="error" mensaje={textos.error.retos} accion={reintentar} />
      )}
      {lectura.tipo === 'listo' &&
        config.tipo === 'listo' &&
        (retos.length === 0 ? (
          <EstadoPantalla tipo="vacio" mensaje={textos.vacio.retos} />
        ) : (
          retos.map((r) => (
            <TarjetaReto
              key={r.id}
              categoria={r.categoria}
              titulo={r.nombre}
              descripcion={r.descripcionGeneral}
              detallesAbiertos={visibles}
              alPresionar={() => router.push({ pathname: '/retos/[id]', params: { id: r.id } })}
            />
          ))
        ))}
    </Pantalla>
  );
}
