import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../src/components/Boton';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../src/components/EstadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { TarjetaActividad } from '../../src/components/TarjetaActividad';
import { ahora, leerAgenda, proximas } from '../../src/datos/agenda';
import { useDatos } from '../../src/datos/useDatos';
import { iniciales, useUsuario } from '../../src/datos/usuario';
import { textos } from '../../src/textos';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto } from '../../src/tema';

// Días que faltan para el 19 de febrero de 2027; 0 durante el evento; null después.
function diasParaElEvento(hoy: Date): number | null {
  const medianoche = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const dias = Math.round((new Date(2027, 1, 19).getTime() - medianoche.getTime()) / 86_400_000);
  return dias >= -2 ? Math.max(dias, 0) : null;
}

export default function Inicio() {
  const usuario = useUsuario();
  const agenda = useDatos(leerAgenda);
  const faltan = diasParaElEvento(ahora());

  return (
    <Pantalla>
      <EncabezadoPantalla
        mostrarLogo
        mostrarPerfil
        iniciales={iniciales(usuario?.nombre)}
        titulo={`Hola, ${usuario?.nombre ?? ''}`}
      />

      {faltan !== null && (
        <View
          style={estilos.cuenta}
          accessible
          accessibilityLabel={
            faltan === 0 ? 'Hoy es el hackatón' : `Faltan ${faltan} días para el Interact2Hack 2027, del 19 al 21 de febrero en el campus USFQ`
          }
        >
          <Text style={estilos.etiqueta}>Interact2Hack 2027</Text>
          {/* Único dato en lima de la pantalla. */}
          <Text style={estilos.display} maxFontSizeMultiplier={escalaMaximaBungee}>
            {faltan === 0 ? 'Hoy es el hackatón' : `${faltan} ${faltan === 1 ? 'día' : 'días'}`}
          </Text>
          <Text style={estilos.nota}>19–21 de febrero · Campus USFQ</Text>
        </View>
      )}

      <View style={estilos.seccion}>
        <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
          Próximo
        </Text>
        {agenda.estado.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.agenda} />}
        {agenda.estado.tipo === 'error' && (
          <EstadoPantalla tipo="error" mensaje={textos.error.agenda} accion={agenda.reintentar} />
        )}
        {agenda.estado.tipo === 'listo' &&
          (proximas(agenda.estado.datos, 2).length === 0 ? (
            <EstadoPantalla tipo="vacio" mensaje={textos.vacio.proximo} />
          ) : (
            proximas(agenda.estado.datos, 2).map((a) => (
              <TarjetaActividad key={a.id} hora={a.hora} titulo={a.actividad} lugar={a.lugar} />
            ))
          ))}
        <Boton variante="texto" texto="Ver agenda" alPresionar={() => router.navigate('/agenda')} />
      </View>

      <View style={estilos.accesos}>
        <Boton variante="secundario" texto="Ver retos" alPresionar={() => router.navigate('/retos')} anchoCompleto />
        <Boton variante="secundario" texto="Cuida a Nooby" alPresionar={() => router.navigate('/nooby')} anchoCompleto />
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cuenta: {
    marginTop: espacio.m,
    gap: espacio.s,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  etiqueta: { ...texto.etiqueta, color: colores.primario },
  display: { ...texto.display, color: colores.acento },
  nota: { ...texto.nota, color: colores.textoSuave },
  seccion: { gap: espacio.m, marginTop: espacio.xl },
  subtitulo: { ...texto.subtitulo, color: colores.texto },
  accesos: { gap: espacio.m, marginTop: espacio.m },
});
