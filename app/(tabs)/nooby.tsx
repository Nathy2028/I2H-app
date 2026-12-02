import { useIsFocused } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Boton } from '../../src/components/Boton';
import { ConsolaNooby, type BotonConsola } from '../../src/components/ConsolaNooby';
import { CuartoNooby, type AccionNooby } from '../../src/components/CuartoNooby';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../src/components/EstadoPantalla';
import { MinijuegoFrutas, useMinijuego } from '../../src/components/MinijuegoFrutas';
import { Pantalla } from '../../src/components/Pantalla';
import { useReducirMovimiento } from '../../src/components/SpriteNooby';
import { necesidad, useNooby } from '../../src/datos/nooby';
import { colores, texto } from '../../src/tema';
import { textos } from '../../src/textos';

// Spec 06: Tamagotchi de Nooby con su minijuego de atrapar frutas.
export default function CuidaANooby() {
  const enFoco = useIsFocused();
  const quieto = useReducirMovimiento();
  const nooby = useNooby(enFoco);
  const [modo, setModo] = useState<'cuarto' | 'juego'>('cuarto');
  const [accion, setAccion] = useState<AccionNooby | null>(null);
  const [ultimoToque, setUltimoToque] = useState(() => Date.now());
  const partida = useMinijuego(!enFoco || modo !== 'juego', nooby.sumarFrutas, () => setModo('cuarto'));

  if (nooby.lectura !== 'listo') {
    return (
      <Pantalla>
        <EncabezadoPantalla etiqueta="Tu mascota" titulo="Cuida a Nooby" />
        {nooby.lectura === 'cargando' ? (
          <EstadoPantalla tipo="cargando" mensaje={textos.cargando.nooby} />
        ) : (
          <EstadoPantalla tipo="error" mensaje={textos.error.nooby} accion={nooby.reintentar} />
        )}
      </Pantalla>
    );
  }

  const muerto = nooby.estado === 'muerto';

  // Mientras come o está feliz, los botones no reaccionan. Tocar un botón despierta a Nooby.
  const accionar = (que: () => void) => () => {
    if (accion) return;
    setUltimoToque(Date.now());
    que();
  };

  const botones: [BotonConsola, BotonConsola, BotonConsola] =
    modo === 'cuarto'
      ? [
          {
            etiqueta: 'Comer',
            etiquetaAccesible: 'Darle de comer a Nooby',
            alPresionar: accionar(() => {
              setAccion('comer');
              nooby.comer();
            }),
          },
          {
            etiqueta: 'Jugar',
            etiquetaAccesible: 'Jugar con Nooby a atrapar frutas',
            alPresionar: accionar(() => {
              partida.empezar();
              setModo('juego');
            }),
          },
          {
            etiqueta: 'Cariño',
            etiquetaAccesible: 'Acariciar a Nooby',
            alPresionar: accionar(() => {
              setAccion('feliz');
              nooby.acariciar();
            }),
          },
        ]
      : [
          {
            etiqueta: '◀',
            etiquetaAccesible: 'Mover a Nooby a la izquierda',
            alMantener: () => partida.mover(-1),
            alSoltar: () => partida.mover(0),
          },
          { etiqueta: 'Salir', etiquetaAccesible: 'Salir del minijuego', alPresionar: partida.salir },
          {
            etiqueta: '▶',
            etiquetaAccesible: 'Mover a Nooby a la derecha',
            alMantener: () => partida.mover(1),
            alSoltar: () => partida.mover(0),
          },
        ];

  const mensaje = muerto
    ? textos.nooby.muerto
    : nooby.estado === 'triste'
      ? textos.nooby[necesidad(nooby.barras)]
      : textos.nooby.feliz;

  return (
    <Pantalla>
      <EncabezadoPantalla etiqueta="Tu mascota" titulo="Cuida a Nooby" />
      <ConsolaNooby barras={nooby.barras} botones={botones} deshabilitado={muerto && modo === 'cuarto'}>
        {modo === 'juego' ? (
          <MinijuegoFrutas juego={partida.juego} />
        ) : (
          <CuartoNooby
            estado={nooby.estado}
            accion={accion}
            alTerminarAccion={() => setAccion(null)}
            ultimoToque={ultimoToque}
            activo={enFoco}
            quieto={quieto}
          />
        )}
      </ConsolaNooby>
      <Text style={estilos.estado} accessibilityLiveRegion="polite">
        {mensaje}
      </Text>
      {muerto && modo === 'cuarto' && (
        <Boton
          texto={textos.nooby.nuevo}
          anchoCompleto
          alPresionar={() => {
            setAccion(null);
            setUltimoToque(Date.now());
            nooby.reiniciar();
          }}
        />
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  estado: { ...texto.cuerpo, color: colores.texto, textAlign: 'center' },
});
