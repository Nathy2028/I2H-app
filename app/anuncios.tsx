import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { EncabezadoPantalla } from '../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../src/components/EstadoPantalla';
import { Pantalla } from '../src/components/Pantalla';
import { TarjetaAnuncio } from '../src/components/TarjetaAnuncio';
import { haceCuanto, momento, useAnuncios, useUltimoVisto } from '../src/datos/anuncios';
import { textos } from '../src/textos';

// Todos los anuncios, el más nuevo arriba (DESIGN.md, pantalla «Anuncios»).
export default function Anuncios() {
  const { lectura, anuncios } = useAnuncios();
  const { visto, marcarVisto } = useUltimoVisto();
  // Lo que era nuevo al abrir la pantalla sigue marcado como «NUEVO» mientras está abierta.
  const [vistoAlEntrar, setVistoAlEntrar] = useState<number>();

  useEffect(() => {
    if (visto !== undefined && vistoAlEntrar === undefined) setVistoAlEntrar(visto);
  }, [visto, vistoAlEntrar]);
  useEffect(() => {
    const ultimo = anuncios[0] ? momento(anuncios[0]) : 0;
    if (visto !== undefined && ultimo > visto) marcarVisto(ultimo);
  }, [anuncios, visto, marcarVisto]);

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla etiqueta="De la organización" titulo="Anuncios" alVolver={() => router.back()} />
      {lectura.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.anuncios} />}
      {lectura.tipo === 'error' && (
        <EstadoPantalla tipo="error" mensaje={textos.error.anuncios} accion={lectura.reintentar} />
      )}
      {lectura.tipo === 'listo' && anuncios.length === 0 && <EstadoPantalla tipo="vacio" mensaje={textos.vacio.anuncios} />}
      {anuncios.map((a) => (
        <TarjetaAnuncio
          key={a.id}
          titulo={a.titulo}
          mensaje={a.mensaje}
          hora={haceCuanto(momento(a))}
          nuevo={vistoAlEntrar !== undefined && momento(a) > vistoAlEntrar}
        />
      ))}
    </Pantalla>
  );
}
