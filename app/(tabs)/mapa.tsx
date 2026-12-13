import { router, useLocalSearchParams } from 'expo-router';
import { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Aviso } from '../../src/components/Aviso';
import { Boton } from '../../src/components/Boton';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../src/components/EstadoPantalla';
import { Mapa3D } from '../../src/components/Mapa3D';
import { Pantalla } from '../../src/components/Pantalla';
import { PuntoMapa } from '../../src/components/PuntoMapa';
import { edificios, grafo, origen } from '../../src/datos/campus';
import { esLugar, infoLugares, lugares, type Lugar } from '../../src/datos/lugares';
import { avisoPantalla, minutosAPie, origenRuta, pasos, ruta, type Aviso as AvisoRuta } from '../../src/datos/rutas';
import { useUbicacion } from '../../src/datos/ubicacion';
import { textos } from '../../src/textos';
import { colores, espacio, medida, texto } from '../../src/tema';

// Si WebGL falla, el plano se cambia por un error con «Reintentar»; los pasos y la leyenda siguen funcionando.
class LimiteMapa extends Component<{ children: ReactNode; alReintentar: () => void }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  render() {
    if (!this.state.fallo) return this.props.children;
    return (
      <EstadoPantalla
        tipo="error"
        mensaje={textos.error.mapa}
        accion={() => {
          this.setState({ fallo: false });
          this.props.alReintentar();
        }}
      />
    );
  }
}

export default function Mapa() {
  const { lugar } = useLocalSearchParams<{ lugar?: string }>();
  const [elegido, setElegido] = useState<Lugar | null>(esLugar(lugar) ? lugar : null);
  // Desde «Cómo llegar» con la pestaña ya abierta: el parámetro cambia sin volver a montar la pantalla.
  // Se borra al leerlo para que un segundo «Cómo llegar» al mismo lugar vuelva a elegirlo.
  useEffect(() => {
    if (!esLugar(lugar)) return;
    setElegido(lugar);
    router.setParams({ lugar: undefined });
  }, [lugar]);
  const { estado, posicion, pedir } = useUbicacion();
  const [intento, setIntento] = useState(0);

  const salida = useMemo((): { nodo: number | null; aviso: AvisoRuta } => {
    try {
      return origenRuta(grafo, estado === 'activo' ? posicion : null);
    } catch {
      return { nodo: null, aviso: null }; // sin entrada principal en los datos: no hay desde dónde trazar
    }
  }, [estado, posicion]);

  const aviso = avisoPantalla(estado, salida.aviso);
  const destino = elegido ? grafo.entradas[elegido] : undefined;
  const camino = useMemo(
    () => (salida.nodo === null || destino === undefined ? null : ruta(grafo, salida.nodo, destino)),
    [salida.nodo, destino],
  );

  return (
    <Pantalla desplazable={false}>
      <EncabezadoPantalla etiqueta="Campus USFQ" titulo="Mapa" />
      <LimiteMapa alReintentar={() => setIntento((n) => n + 1)}>
        <Suspense fallback={<EstadoPantalla tipo="cargando" mensaje={textos.cargando.mapa} />}>
          <Mapa3D
            key={intento}
            edificios={edificios}
            grafo={grafo}
            origen={origen}
            camino={camino}
            elegido={elegido}
            usuario={estado === 'activo' ? posicion : null}
            alElegir={setElegido}
          />
        </Suspense>
      </LimiteMapa>

      <ScrollView style={estilos.debajo} contentContainerStyle={estilos.lista}>
        {aviso === 'pedir' && (
          <Aviso titulo={textos.mapa.tuUbicacion} mensaje={textos.mapa.explicacion}>
            <Boton texto={textos.mapa.usarUbicacion} variante="secundario" alPresionar={pedir} />
          </Aviso>
        )}
        {aviso === 'negado' && (
          <Aviso titulo={textos.mapa.sinUbicacion} mensaje={textos.mapa.desdePrincipal}>
            <Boton texto={textos.mapa.activarUbicacion} variante="texto" alPresionar={() => Linking.openSettings()} />
          </Aviso>
        )}
        {aviso === 'buscando' && <Aviso titulo={textos.mapa.buscando} mensaje={textos.mapa.desdePrincipal} />}
        {aviso === 'fueraDelCampus' && <Aviso titulo={textos.mapa.fuera} mensaje={textos.mapa.desdePrincipal} />}
        {aviso === 'aproximada' && <Aviso titulo={textos.mapa.aproximada} mensaje={textos.mapa.mejorar} />}

        {elegido && (
          <View style={estilos.tarjeta}>
            <Text style={estilos.lugar}>{`${infoLugares[elegido].numero}. ${elegido}`}</Text>
            {camino ? (
              <>
                <Text style={estilos.nota}>{textos.mapa.aPie(minutosAPie(grafo, camino))}</Text>
                <View accessibilityRole="list" style={estilos.pasos}>
                  {pasos(grafo, camino, elegido).map((paso, i) => (
                    <Text key={i} style={estilos.paso}>{`${i + 1}. ${paso}`}</Text>
                  ))}
                </View>
              </>
            ) : (
              <Aviso titulo={textos.mapa.sinRuta} mensaje={textos.mapa.noHayRuta} />
            )}
          </View>
        )}

        <View style={estilos.leyenda}>
          {lugares.map((l) => (
            <PuntoMapa
              key={l}
              numero={infoLugares[l].numero}
              nombre={l}
              seleccionado={l === elegido}
              alPresionar={() => setElegido(l)}
            />
          ))}
        </View>
      </ScrollView>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  debajo: { flex: 1 },
  lista: { gap: espacio.m, paddingBottom: espacio.l },
  tarjeta: {
    gap: espacio.s,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
  },
  lugar: { ...texto.subtitulo, color: colores.texto },
  nota: { ...texto.nota, color: colores.textoSuave },
  pasos: { gap: espacio.xs },
  paso: { ...texto.cuerpo, color: colores.texto },
  leyenda: { gap: espacio.xs },
});
