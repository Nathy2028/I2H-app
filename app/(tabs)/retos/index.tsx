import { router } from 'expo-router';
import { EncabezadoPantalla } from '../../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../../src/components/EstadoPantalla';
import { Pantalla } from '../../../src/components/Pantalla';
import { TarjetaReto } from '../../../src/components/TarjetaReto';
import { leerRetos } from '../../../src/datos/retos';
import { useDatos } from '../../../src/datos/useDatos';
import { textos } from '../../../src/textos';

export default function Retos() {
  const { estado, reintentar } = useDatos(leerRetos);

  return (
    <Pantalla>
      <EncabezadoPantalla etiqueta="Solo en la app" titulo="Retos" />
      {estado.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.retos} />}
      {estado.tipo === 'error' && <EstadoPantalla tipo="error" mensaje={textos.error.retos} accion={reintentar} />}
      {estado.tipo === 'listo' &&
        (estado.datos.retos.length === 0 ? (
          <EstadoPantalla tipo="vacio" mensaje={textos.vacio.retos} />
        ) : (
          estado.datos.retos.map((r) => (
            <TarjetaReto
              key={r.id}
              categoria={r.categoria}
              titulo={r.nombre}
              descripcion={r.descripcionGeneral}
              detallesAbiertos={estado.datos.visibles}
              alPresionar={() => router.push({ pathname: '/retos/[id]', params: { id: r.id } })}
            />
          ))
        ))}
    </Pantalla>
  );
}
