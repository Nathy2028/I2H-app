import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { EncabezadoPantalla } from '../../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../../src/components/EstadoPantalla';
import { Pantalla } from '../../../src/components/Pantalla';
import { Pastilla } from '../../../src/components/Pastilla';
import { useReto, type Reto as DatosReto } from '../../../src/datos/retos';
import { textos } from '../../../src/textos';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto } from '../../../src/tema';

export default function Reto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { reto: lectura, config, visibles, detalles } = useReto(id);
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/retos'));

  // Si el admin borra el reto mientras está abierto, se muestra como error.
  const fallo = lectura.tipo === 'error' || config.tipo === 'error' || (lectura.tipo === 'listo' && !lectura.datos);
  if (fallo || lectura.tipo !== 'listo' || config.tipo !== 'listo') {
    return (
      <Pantalla>
        <EncabezadoPantalla titulo="Reto" alVolver={volver} />
        {fallo ? (
          <EstadoPantalla
            tipo="error"
            mensaje={textos.error.reto}
            accion={() => {
              lectura.reintentar();
              config.reintentar();
            }}
          />
        ) : (
          <EstadoPantalla tipo="cargando" mensaje={textos.cargando.reto} />
        )}
      </Pantalla>
    );
  }

  const reto = lectura.datos as Omit<DatosReto, 'id'>;
  return (
    <Pantalla>
      <EncabezadoPantalla etiqueta={reto.categoria} titulo={reto.nombre} alVolver={volver} />
      <Text style={estilos.cuerpo}>{reto.descripcionGeneral}</Text>
      {visibles ? (
        <View style={estilos.seccion}>
          <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
            Detalles
          </Text>
          {detalles.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.reto} />}
          {detalles.tipo === 'error' && (
            <EstadoPantalla tipo="error" mensaje={textos.error.reto} accion={detalles.reintentar} />
          )}
          {detalles.tipo === 'listo' && <Text style={estilos.cuerpo}>{detalles.datos?.detalles ?? ''}</Text>}
        </View>
      ) : (
        <View style={estilos.recuadro}>
          <Pastilla texto="Detalles el 19 feb" variante="borde" etiquetaAccesible="Detalles el 19 de febrero" />
          <Text style={estilos.nota}>Los detalles se publican el viernes 19 de febrero, cuando empieza el hackatón.</Text>
        </View>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cuerpo: { ...texto.cuerpo, color: colores.texto },
  nota: { ...texto.nota, color: colores.textoSuave },
  seccion: { gap: espacio.m, marginTop: espacio.xl },
  subtitulo: { ...texto.subtitulo, color: colores.texto },
  recuadro: {
    gap: espacio.m,
    marginTop: espacio.xl,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
});
