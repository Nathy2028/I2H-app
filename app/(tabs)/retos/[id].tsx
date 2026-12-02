import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EncabezadoPantalla } from '../../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../../src/components/EstadoPantalla';
import { Pantalla } from '../../../src/components/Pantalla';
import { Pastilla } from '../../../src/components/Pastilla';
import { leerReto } from '../../../src/datos/retos';
import { useDatos } from '../../../src/datos/useDatos';
import { textos } from '../../../src/textos';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto } from '../../../src/tema';

export default function Reto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { estado, reintentar } = useDatos(useCallback(() => leerReto(id), [id]));
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/retos'));

  if (estado.tipo !== 'listo') {
    return (
      <Pantalla>
        <EncabezadoPantalla titulo="Reto" alVolver={volver} />
        {estado.tipo === 'cargando' ? (
          <EstadoPantalla tipo="cargando" mensaje={textos.cargando.reto} />
        ) : (
          <EstadoPantalla tipo="error" mensaje={textos.error.reto} accion={reintentar} />
        )}
      </Pantalla>
    );
  }

  const { reto, visibles, detalles } = estado.datos;
  return (
    <Pantalla>
      <EncabezadoPantalla etiqueta={reto.categoria} titulo={reto.nombre} alVolver={volver} />
      <Text style={estilos.cuerpo}>{reto.descripcionGeneral}</Text>
      {visibles ? (
        <View style={estilos.seccion}>
          <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
            Detalles
          </Text>
          <Text style={estilos.cuerpo}>{detalles ?? ''}</Text>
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
