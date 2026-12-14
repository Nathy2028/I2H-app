import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../../src/components/Boton';
import { CampoTexto } from '../../../src/components/CampoTexto';
import { EncabezadoPantalla } from '../../../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../../../src/components/EstadoPantalla';
import { Pantalla } from '../../../src/components/Pantalla';
import { textos } from '../../../src/textos';
import { agruparPorDia } from '../../../src/datos/horariosMentores';
import { pedirMentoria, useMentor, type Mentor } from '../../../src/datos/mentores';
import { iniciales, useUsuario } from '../../../src/datos/usuario';
import { esUrlSitio, useAuspiciante, type Auspiciante } from '../../../src/datos/auspiciantes';
import { useJuez, type Juez } from '../../../src/datos/jueces';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto } from '../../../src/tema';

// Página de una persona (DESIGN.md, «Auspiciantes, mentores y jueces»): auspiciante, juez o mentor.
export default function Persona() {
  const { tipo, id } = useLocalSearchParams<{ tipo: string; id: string }>();
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  if (tipo === 'auspiciante') return <PaginaAuspiciante id={id} volver={volver} />;
  if (tipo === 'juez') return <PaginaJuez id={id} volver={volver} />;
  if (tipo !== 'mentor') {
    return (
      <Pantalla conPestanas={false}>
        <EncabezadoPantalla titulo="Perfil" alVolver={volver} />
        <EstadoPantalla tipo="vacio" mensaje={textos.muyPronto} />
      </Pantalla>
    );
  }
  return <PaginaMentor id={id} volver={volver} />;
}

// Página del juez (D12): foto (o iniciales), nombre, «Jurado» y sus credenciales.
function PaginaJuez({ id, volver }: { id: string; volver: () => void }) {
  const lectura = useJuez(id);
  if (lectura.tipo !== 'listo' || !lectura.datos) {
    return (
      <Pantalla conPestanas={false}>
        <EncabezadoPantalla etiqueta="Jurado" titulo="Jurado" alVolver={volver} />
        {lectura.tipo === 'cargando' ? (
          <EstadoPantalla tipo="cargando" mensaje={textos.cargando.juez} />
        ) : (
          <EstadoPantalla tipo="error" mensaje={textos.error.juez} accion={lectura.reintentar} />
        )}
      </Pantalla>
    );
  }
  const j = lectura.datos as Omit<Juez, 'id'>;
  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla etiqueta="Jurado" titulo={j.nombre} alVolver={volver} />
      <View style={estilos.cabecera}>
        {j.foto ? (
          <Image source={{ uri: j.foto }} style={estilos.foto} accessibilityLabel={`Foto de ${j.nombre}`} />
        ) : (
          <View style={[estilos.foto, estilos.sinFoto]}>
            <Text style={estilos.iniciales} maxFontSizeMultiplier={escalaMaximaBungee}>
              {iniciales(j.nombre)}
            </Text>
          </View>
        )}
      </View>
      {j.credenciales ? (
        <View style={estilos.caja}>
          <Text style={estilos.etiqueta}>Credenciales</Text>
          <Text style={estilos.cuerpo}>{j.credenciales}</Text>
        </View>
      ) : null}
    </Pantalla>
  );
}

// Logo grande, descripción y, si el panel tiene su sitio web, «Visitar sitio web».
function PaginaAuspiciante({ id, volver }: { id: string; volver: () => void }) {
  const lectura = useAuspiciante(id);
  const [sinAbrir, setSinAbrir] = useState(false);

  if (lectura.tipo !== 'listo' || !lectura.datos) {
    return (
      <Pantalla conPestanas={false}>
        <EncabezadoPantalla etiqueta="Auspiciante" titulo="Auspiciante" alVolver={volver} />
        {lectura.tipo === 'cargando' ? (
          <EstadoPantalla tipo="cargando" mensaje={textos.cargando.auspiciante} />
        ) : (
          <EstadoPantalla tipo="error" mensaje={textos.error.auspiciante} accion={lectura.reintentar} />
        )}
      </Pantalla>
    );
  }
  const a = lectura.datos as Omit<Auspiciante, 'id'>;
  const url = esUrlSitio(a.url) ? a.url : null;

  const abrir = async () => {
    setSinAbrir(false);
    try {
      await Linking.openURL(url!);
    } catch {
      setSinAbrir(true);
    }
  };

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla etiqueta="Auspiciante" titulo={a.nombre} alVolver={volver} />
      <View style={estilos.logoGrande}>
        {a.logo ? (
          <Image source={{ uri: a.logo }} style={estilos.imagenLogo} resizeMode="contain" accessibilityLabel={`Logo de ${a.nombre}`} />
        ) : (
          <Text style={estilos.nombreLogo} maxFontSizeMultiplier={escalaMaximaBungee}>
            {a.nombre}
          </Text>
        )}
      </View>
      {a.descripcion ? <Text style={estilos.cuerpo}>{a.descripcion}</Text> : null}
      {url && (
        <Boton
          texto="Visitar sitio web"
          etiquetaAccesible={`Visitar el sitio web de ${a.nombre}`}
          alPresionar={abrir}
          anchoCompleto
        />
      )}
      {sinAbrir && (
        <Text style={estilos.error} accessibilityLiveRegion="polite">
          {textos.error.abrirSitio}
        </Text>
      )}
    </Pantalla>
  );
}

function PaginaMentor({ id, volver }: { id: string; volver: () => void }) {
  const usuario = useUsuario();
  const { mentor, solicitud, pedido, contacto } = useMentor(id);
  const [pidiendo, setPidiendo] = useState(false);
  const [clave, setClave] = useState('');
  const [error, setError] = useState<string>();
  const [enviando, setEnviando] = useState(false);

  if (mentor.tipo !== 'listo' || !mentor.datos) {
    return (
      <Pantalla conPestanas={false}>
        <EncabezadoPantalla etiqueta="Mentor" titulo="Mentor" alVolver={volver} />
        {mentor.tipo === 'cargando' ? (
          <EstadoPantalla tipo="cargando" mensaje={textos.cargando.mentores} />
        ) : (
          <EstadoPantalla tipo="error" mensaje={textos.error.mentor} accion={mentor.reintentar} />
        )}
      </Pantalla>
    );
  }
  const m = mentor.datos as Omit<Mentor, 'id'>;
  // «SÁB 20» y debajo «12:00-14:00 · Salón Azul, Casa Blanca», por día y por hora.
  const horarios = agruparPorDia(m.bloques);

  const confirmar = async () => {
    if (!clave.trim()) return setError(textos.error.escribeClave);
    setError(undefined);
    setEnviando(true);
    try {
      await pedirMentoria(id, m.nombre, clave.trim(), usuario);
      setPidiendo(false);
      setClave('');
    } catch (e) {
      const codigo = (e as { code?: string })?.code ?? '';
      // Las reglas rechazan el pedido cuando la clave no coincide con la del evento.
      setError(codigo === 'permission-denied' ? textos.error.claveMentorias : textos.error.sinConexion);
    }
    setEnviando(false);
  };

  const telefono: string | undefined = contacto.tipo === 'listo' ? contacto.datos?.telefono : undefined;
  const soloNumeros = telefono?.replace(/[^\d]/g, '') ?? '';

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla etiqueta="Mentor" titulo={m.nombre} alVolver={volver} />

      <View style={estilos.cabecera}>
        {m.foto ? (
          <Image source={{ uri: m.foto }} style={estilos.foto} accessibilityLabel={`Foto de ${m.nombre}`} />
        ) : (
          <View style={[estilos.foto, estilos.sinFoto]}>
            <Text style={estilos.iniciales} maxFontSizeMultiplier={escalaMaximaBungee}>
              {iniciales(m.nombre)}
            </Text>
          </View>
        )}
        <Text style={estilos.cargo}>{m.cargo}</Text>
      </View>

      {m.sobre ? <Text style={estilos.cuerpo}>{m.sobre}</Text> : null}

      <View style={estilos.caja}>
        <Text style={estilos.etiqueta}>Horarios</Text>
        {horarios.length === 0 ? (
          <Text style={estilos.cuerpo}>{textos.vacio.horariosMentor}</Text>
        ) : (
          horarios.map((g) => (
            <View key={g.dia} style={estilos.dia}>
              <Text style={estilos.tituloDia} maxFontSizeMultiplier={escalaMaximaBungee}>
                {g.titulo}
              </Text>
              {g.lineas.map((l) => (
                <Text key={l} style={estilos.cuerpo}>
                  {l}
                </Text>
              ))}
            </View>
          ))
        )}
      </View>

      {solicitud.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje="Revisando tu pedido" />}

      {pedido && (
        <View style={[estilos.caja, estilos.exito]} accessibilityLiveRegion="polite">
          <Text style={estilos.textoExito}>✓ {textos.exito.mentoria}</Text>
          {contacto.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje="Cargando el contacto" />}
          {contacto.tipo === 'error' && (
            <EstadoPantalla tipo="error" mensaje={textos.error.mentor} accion={contacto.reintentar} />
          )}
          {contacto.tipo === 'listo' &&
            (telefono ? (
              <>
                <Text style={estilos.etiqueta}>Teléfono</Text>
                <Text style={estilos.telefono} selectable maxFontSizeMultiplier={escalaMaximaBungee}>
                  {telefono}
                </Text>
                <View style={estilos.acciones}>
                  <Boton
                    texto="Llamar"
                    variante="secundario"
                    etiquetaAccesible={`Llamar a ${m.nombre}`}
                    alPresionar={() => Linking.openURL(`tel:${soloNumeros}`)}
                  />
                  <Boton
                    texto="Escribir por WhatsApp"
                    variante="texto"
                    etiquetaAccesible={`Escribir por WhatsApp a ${m.nombre}`}
                    alPresionar={() => Linking.openURL(`https://wa.me/${soloNumeros}`)}
                  />
                </View>
              </>
            ) : (
              <Text style={estilos.cuerpo}>{textos.error.sinTelefono}</Text>
            ))}
        </View>
      )}

      {solicitud.tipo === 'listo' && !pedido && !pidiendo && (
        <Boton texto="Pedir mentoría" alPresionar={() => setPidiendo(true)} anchoCompleto />
      )}

      {solicitud.tipo === 'listo' && !pedido && pidiendo && (
        <View style={estilos.caja}>
          <Text style={estilos.cuerpo}>
            Para confirmar que estás en el evento, escribe la clave de mentorías. Con ella te damos el teléfono de{' '}
            {m.nombre}.
          </Text>
          <CampoTexto
            etiqueta="Clave de mentorías"
            tipo="contrasena"
            valor={clave}
            alCambiar={setClave}
            ayuda="La organización la comparte durante el hackatón."
            error={error}
          />
          <Boton texto="Confirmar y ver el contacto" alPresionar={confirmar} cargando={enviando} anchoCompleto />
          <Boton
            texto="Cancelar"
            variante="texto"
            alPresionar={() => {
              setPidiendo(false);
              setError(undefined);
            }}
          />
        </View>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.l, marginTop: espacio.s },
  foto: { width: medida.nooby, height: medida.nooby, borderRadius: medida.nooby / 2 },
  sinFoto: { backgroundColor: colores.primarioProfundo, alignItems: 'center', justifyContent: 'center' },
  iniciales: { ...texto.titulo, color: colores.texto },
  cargo: { ...texto.tarjeta, color: colores.texto, flex: 1 },
  cuerpo: { ...texto.cuerpo, color: colores.texto },
  caja: {
    gap: espacio.m,
    padding: espacio.l,
    marginTop: espacio.m,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  exito: { backgroundColor: colores.exitoFondo, borderColor: colores.exito },
  textoExito: { ...texto.cuerpo, color: colores.exito },
  etiqueta: { ...texto.etiqueta, color: colores.primario },
  telefono: { ...texto.subtitulo, color: colores.texto },
  dia: { gap: espacio.xs },
  tituloDia: { ...texto.dato, color: colores.texto, marginTop: espacio.s },
  acciones: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: espacio.s },
  logoGrande: {
    height: medida.logoSplash / 2,
    marginVertical: espacio.m,
    padding: espacio.l,
    backgroundColor: colores.fondo,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagenLogo: { width: '100%', height: '100%' },
  nombreLogo: { ...texto.titulo, color: colores.texto, textAlign: 'center' },
  error: { ...texto.cuerpo, color: colores.error },
});
