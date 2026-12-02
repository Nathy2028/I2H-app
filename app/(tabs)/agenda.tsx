import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../src/components/Boton';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../src/components/EstadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { TarjetaActividad } from '../../src/components/TarjetaActividad';
import { diaPorDefecto, dias, enCurso, leerAgenda, type Dia } from '../../src/datos/agenda';
import { useDatos } from '../../src/datos/useDatos';
import { textos } from '../../src/textos';
import { colores, espacio, texto } from '../../src/tema';

export default function Agenda() {
  const [dia, setDia] = useState<Dia>(diaPorDefecto);
  const { estado, reintentar } = useDatos(leerAgenda);

  return (
    <Pantalla>
      <EncabezadoPantalla etiqueta="19–21 de febrero" titulo="Agenda" />
      <View style={estilos.dias} accessibilityRole="tablist">
        {dias.map((d) => (
          <Boton
            key={d.id}
            texto={d.texto}
            etiquetaAccesible={d.etiqueta}
            variante={d.id === dia ? 'primario' : 'secundario'}
            seleccionado={d.id === dia}
            alPresionar={() => setDia(d.id)}
            flex
          />
        ))}
      </View>
      <Text style={estilos.nota}>La agenda es la misma para todos.</Text>

      {estado.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.agenda} />}
      {estado.tipo === 'error' && <EstadoPantalla tipo="error" mensaje={textos.error.agenda} accion={reintentar} />}
      {estado.tipo === 'listo' &&
        (() => {
          const delDia = estado.datos.filter((a) => a.dia === dia);
          if (delDia.length === 0) return <EstadoPantalla tipo="vacio" mensaje={textos.vacio.agenda} />;
          return delDia.map((a) => (
            <TarjetaActividad
              key={a.id}
              hora={a.hora}
              titulo={a.actividad}
              lugar={a.lugar}
              ahora={enCurso(a, estado.datos)}
            />
          ));
        })()}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  dias: { flexDirection: 'row', gap: espacio.s, marginTop: espacio.m },
  nota: { ...texto.nota, color: colores.textoSuave },
});
