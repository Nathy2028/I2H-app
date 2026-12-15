import { sendEmailVerification, signOut } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../src/components/Boton';
import { EncabezadoPantalla } from '../src/components/EncabezadoPantalla';
import { Pantalla } from '../src/components/Pantalla';
import { auth } from '../src/servicios/firebase';
import { textos } from '../src/textos';
import { colores, espacio, texto } from '../src/tema';

const ESPERA_REENVIO_S = 60;

type Mensaje = { tipo: 'ok' | 'aviso' | 'error'; texto: string };

// «Revisa tu correo» (spec 12). El enlace abre la página de Firebase; al volver aquí, la app lo nota sola.
// La raíz (app/_layout.tsx) muestra esta pantalla mientras la cuenta nueva no verifica su correo.
export default function VerificarCorreo() {
  const correo = auth.currentUser?.email ?? '';
  const [mensaje, setMensaje] = useState<Mensaje>();
  const [revisando, setRevisando] = useState(false);
  const [espera, setEspera] = useState(0);

  // reload trae emailVerified; getIdToken(true) avisa a la raíz (onIdTokenChanged).
  const revisar = useCallback(async (porBoton: boolean) => {
    const user = auth.currentUser;
    if (!user) return;
    if (porBoton) setRevisando(true);
    try {
      await user.reload();
      if (user.emailVerified) await user.getIdToken(true);
      else if (porBoton) setMensaje({ tipo: 'aviso', texto: textos.cuenta.sinVerificar });
    } catch (e) {
      console.warn(e);
      if (porBoton) setMensaje({ tipo: 'error', texto: textos.error.sinConexion });
    }
    setRevisando(false);
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (estado) => estado === 'active' && revisar(false));
    return () => sub.remove();
  }, [revisar]);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  const reenviar = async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      await sendEmailVerification(user);
      setMensaje({ tipo: 'ok', texto: textos.cuenta.reenviado });
      setEspera(ESPERA_REENVIO_S);
    } catch (e) {
      const codigo = (e as { code?: string })?.code ?? '';
      setMensaje({ tipo: 'error', texto: codigo === 'auth/too-many-requests' ? textos.cuenta.muchosIntentos : textos.error.sinConexion });
    }
  };

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla titulo="Revisa tu correo" />
      <View style={estilos.contenido}>
        <Text style={estilos.cuerpo}>{textos.cuenta.enviamosEnlace(correo)}</Text>
        <Text style={estilos.nota}>{textos.cuenta.noLlega}</Text>
        {mensaje && (
          <Text style={estilos[mensaje.tipo]} accessibilityLiveRegion="polite">
            {mensaje.tipo === 'ok' ? '✓' : mensaje.tipo === 'aviso' ? '!' : '✕'} {mensaje.texto}
          </Text>
        )}
        <Boton texto="Ya lo verifiqué" alPresionar={() => revisar(true)} cargando={revisando} anchoCompleto />
        <Boton
          variante="secundario"
          texto={espera > 0 ? `Reenviar correo (${espera} s)` : 'Reenviar correo'}
          etiquetaAccesible={espera > 0 ? `Reenviar correo, disponible en ${espera} segundos` : 'Reenviar correo'}
          alPresionar={reenviar}
          deshabilitado={espera > 0}
          anchoCompleto
        />
        <Boton variante="texto" texto="Cerrar sesión" alPresionar={() => signOut(auth)} />
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  contenido: { gap: espacio.l, marginTop: espacio.m },
  cuerpo: { ...texto.cuerpo, color: colores.texto },
  nota: { ...texto.nota, color: colores.textoSuave },
  ok: { ...texto.cuerpo, color: colores.exito },
  aviso: { ...texto.cuerpo, color: colores.aviso },
  error: { ...texto.cuerpo, color: colores.error },
});
