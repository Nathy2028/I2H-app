import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Aviso } from '../../src/components/Aviso';
import { BannerAuspiciantes } from '../../src/components/BannerAuspiciantes';
import { Boton } from '../../src/components/Boton';
import { useAuspiciantes } from '../../src/datos/auspiciantes';
import { TarjetaAnuncio } from '../../src/components/TarjetaAnuncio';
import { haceCuanto, momento, useAnuncios, useUltimoVisto } from '../../src/datos/anuncios';
import { useRetos } from '../../src/datos/retos';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../src/components/EstadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { TarjetaActividad } from '../../src/components/TarjetaActividad';
import { TarjetaPersona } from '../../src/components/TarjetaPersona';
import { proximas, useAgenda, useAhora } from '../../src/datos/agenda';
import { useJueces } from '../../src/datos/jueces';
import { resumenMentoria, useMentoresDisponibles } from '../../src/datos/mentores';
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
  const agenda = useAgenda();
  // Se renueva cada minuto: «Próximo» y la cuenta regresiva no se quedan viejos con la pestaña abierta.
  const momentoActual = useAhora();
  const siguientes = proximas(agenda.actividades, 2, momentoActual);
  const mentores = useMentoresDisponibles();
  const jurado = useJueces();
  const auspiciantes = useAuspiciantes();
  const { retos } = useRetos();
  const anuncios = useAnuncios();
  const ultimoAnuncio = anuncios.anuncios[0];
  const { visto } = useUltimoVisto();
  const nombreReto = (id?: string) => retos.find((r) => r.id === id)?.nombre ?? '';
  const faltan = diasParaElEvento(momentoActual);

  return (
    <Pantalla>
      <EncabezadoPantalla
        mostrarLogo
        mostrarPerfil
        iniciales={iniciales(usuario?.nombre)}
        titulo={`Hola, ${usuario?.nombre ?? ''}`}
      />

      {/* La cuenta regresiva va arriba, justo debajo del saludo. */}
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

      {usuario?.retoSolicitado && (
        <Aviso
          titulo="Cambio de reto por aprobar"
          mensaje={textos.aviso.retoPendiente(nombreReto(usuario.retoSolicitado), nombreReto(usuario.reto))}
        />
      )}

      {/* DESIGN.md, Inicio: el último anuncio, con «Ver todos». */}
      <View style={estilos.seccion}>
        <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
          Anuncios
        </Text>
        {anuncios.lectura.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.anuncios} />}
        {anuncios.lectura.tipo === 'error' && (
          <EstadoPantalla tipo="error" mensaje={textos.error.anuncios} accion={anuncios.lectura.reintentar} />
        )}
        {anuncios.lectura.tipo === 'listo' &&
          (ultimoAnuncio ? (
            <TarjetaAnuncio
              titulo={ultimoAnuncio.titulo}
              mensaje={ultimoAnuncio.mensaje}
              hora={haceCuanto(momento(ultimoAnuncio))}
              nuevo={visto !== undefined && momento(ultimoAnuncio) > visto}
            />
          ) : (
            <EstadoPantalla tipo="vacio" mensaje={textos.vacio.anuncios} />
          ))}
        {anuncios.anuncios.length > 0 && (
          <Boton
            variante="texto"
            texto={`Ver todos (${anuncios.anuncios.length})`}
            etiquetaAccesible="Ver todos los anuncios"
            alPresionar={() => router.push('/anuncios')}
          />
        )}
      </View>

      {/* Auspiciantes como anuncio: sin ninguno cargado en el panel, la sección no aparece. */}
      {(auspiciantes.lectura.tipo !== 'listo' || auspiciantes.auspiciantes.length > 0) && (
        <View style={estilos.seccion}>
          <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
            Auspiciantes
          </Text>
          {auspiciantes.lectura.tipo === 'cargando' && (
            <EstadoPantalla tipo="cargando" mensaje={textos.cargando.auspiciantes} />
          )}
          {auspiciantes.lectura.tipo === 'error' && (
            <EstadoPantalla tipo="error" mensaje={textos.error.auspiciantes} accion={auspiciantes.lectura.reintentar} />
          )}
          {auspiciantes.lectura.tipo === 'listo' && (
            <BannerAuspiciantes
              auspiciantes={auspiciantes.auspiciantes}
              alElegir={(id) => router.push({ pathname: '/persona/[tipo]/[id]', params: { tipo: 'auspiciante', id } })}
            />
          )}
        </View>
      )}

      <View style={estilos.seccion}>
        <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
          Próximo
        </Text>
        {agenda.lectura.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.agenda} />}
        {agenda.lectura.tipo === 'error' && (
          <EstadoPantalla tipo="error" mensaje={textos.error.agenda} accion={agenda.lectura.reintentar} />
        )}
        {agenda.lectura.tipo === 'listo' &&
          (siguientes.length === 0 ? (
            <EstadoPantalla tipo="vacio" mensaje={textos.vacio.proximo} />
          ) : (
            siguientes.map((a) => <TarjetaActividad key={a.id} hora={a.hora} titulo={a.actividad} lugar={a.lugar} />)
          ))}
        <Boton variante="texto" texto="Ver agenda" alPresionar={() => router.navigate('/agenda')} />
      </View>

      <View style={estilos.seccion}>
        <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
          Mentores disponibles
        </Text>
        {mentores.lectura.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.mentores} />}
        {mentores.lectura.tipo === 'error' && (
          <EstadoPantalla tipo="error" mensaje={textos.error.mentores} accion={mentores.lectura.reintentar} />
        )}
        {mentores.lectura.tipo === 'listo' &&
          (mentores.mentores.length === 0 ? (
            <EstadoPantalla tipo="vacio" mensaje={textos.vacio.mentores} />
          ) : (
            mentores.mentores.map((m) => (
              <TarjetaPersona
                key={m.id}
                tipo="mentor"
                nombre={m.nombre}
                detalle={m.cargo}
                extra={resumenMentoria(m)}
                imagen={m.foto || undefined}
                alPresionar={() => router.push({ pathname: '/persona/[tipo]/[id]', params: { tipo: 'mentor', id: m.id } })}
              />
            ))
          ))}
      </View>

      {/* Jurado (D12): se ve desde siempre; sin jueces cargados en el panel, la sección no aparece. */}
      {(jurado.lectura.tipo !== 'listo' || jurado.jueces.length > 0) && (
        <View style={estilos.seccion}>
          <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
            Jurado
          </Text>
          {jurado.lectura.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.jueces} />}
          {jurado.lectura.tipo === 'error' && (
            <EstadoPantalla tipo="error" mensaje={textos.error.jueces} accion={jurado.lectura.reintentar} />
          )}
          {jurado.lectura.tipo === 'listo' &&
            jurado.jueces.map((j) => (
              <TarjetaPersona
                key={j.id}
                tipo="juez"
                nombre={j.nombre}
                detalle={j.credenciales}
                imagen={j.foto || undefined}
                alPresionar={() => router.push({ pathname: '/persona/[tipo]/[id]', params: { tipo: 'juez', id: j.id } })}
              />
            ))}
        </View>
      )}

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
  // Bungee con interlineado 40/40 corta las tildes en Android («DÍAS»): el relleno superior les da espacio.
  display: { ...texto.display, color: colores.acento, paddingTop: espacio.s },
  nota: { ...texto.nota, color: colores.textoSuave },
  seccion: { gap: espacio.m, marginTop: espacio.xl },
  subtitulo: { ...texto.subtitulo, color: colores.texto },
  accesos: { gap: espacio.m, marginTop: espacio.m },
});
