import { router } from 'expo-router';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../src/components/Boton';
import { BotonGoogle } from '../../src/components/BotonGoogle';
import { CampoTexto } from '../../src/components/CampoTexto';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { Pastilla } from '../../src/components/Pastilla';
import { mensajeError } from '../../src/datos/acceso';
import { esAdmin, soloAdmin } from '../../src/datos/admin';
import { estaInactiva, setRevisandoCuenta } from '../../src/datos/usuario';
import { auth } from '../../src/servicios/firebase';
import { textos } from '../../src/textos';
import { colores, espacio, medida, radio, texto } from '../../src/tema';

export default function IniciarSesion() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string>();
  const [cargando, setCargando] = useState(false);

  const [errorCorreo, setErrorCorreo] = useState<string>();

  const entrar = async () => {
    setError(undefined);
    setErrorCorreo(undefined);
    setCargando(true);
    // En la app, app/_layout.tsx espera a que revisemos si la cuenta está eliminada (spec 08).
    if (!soloAdmin) setRevisandoCuenta(true);
    try {
      // Al iniciar sesión, app/_layout.tsx cambia a las pestañas.
      const { user } = await signInWithEmailAndPassword(auth, correo.trim(), contrasena);
      if (soloAdmin && !(await esAdmin(user.uid))) {
        await signOut(auth);
        setError(textos.error.noAdmin);
        setCargando(false);
      }
      if (!soloAdmin && (await estaInactiva(user.uid))) {
        await signOut(auth);
        setError(textos.error.cuentaEliminada);
        setCargando(false);
      }
    } catch (e) {
      // Un correo mal escrito se marca en el campo de correo; lo demás, debajo de la contraseña.
      const mensaje = mensajeError(e);
      if (mensaje === textos.error.correoInvalido) setErrorCorreo(mensaje);
      else setError(mensaje);
      setCargando(false);
    }
    if (!soloAdmin) setRevisandoCuenta(false);
  };

  return (
    <Pantalla conPestanas={false}>
      {soloAdmin ? (
        <>
          <EncabezadoPantalla mostrarLogo etiqueta="Solo para la organización" titulo="Panel de admin" />
          <View style={estilos.aviso}>
            <Pastilla texto="Solo admin" variante="borde" etiquetaAccesible="Solo para la cuenta de admin" />
            <Text style={estilos.avisoTexto}>
              Esta página es solo para la organización del Interact2Hack. Desde aquí se cargan los retos, la agenda y los
              anuncios.
            </Text>
            <Text style={estilos.nota}>¿Participas en el evento? Entra desde la app en tu teléfono.</Text>
          </View>
        </>
      ) : (
        <EncabezadoPantalla mostrarLogo etiqueta="19–21 de febrero" titulo="Iniciar sesión" />
      )}

      <View style={estilos.formulario}>
        <CampoTexto
          etiqueta={soloAdmin ? 'Usuario' : 'Correo'}
          tipo="correo"
          valor={correo}
          alCambiar={setCorreo}
          ayuda={soloAdmin ? 'El correo de la cuenta de admin.' : undefined}
          error={errorCorreo}
        />
        <CampoTexto
          etiqueta={soloAdmin ? 'Clave' : 'Contraseña'}
          tipo="contrasena"
          valor={contrasena}
          alCambiar={setContrasena}
          error={error}
        />
        <Boton variante="texto" texto="¿Olvidaste tu contraseña?" alPresionar={() => router.push('/recuperar')} />
        <Boton texto={soloAdmin ? 'Entrar al panel' : 'Entrar'} alPresionar={entrar} cargando={cargando} anchoCompleto />
        <BotonGoogle />
      </View>

      {/* En la web no se crean cuentas: solo existe la cuenta de admin (D25). */}
      {!soloAdmin && (
        <View style={estilos.pie}>
          <Text style={estilos.nota}>¿No tienes cuenta?</Text>
          <Boton variante="texto" texto="Crear cuenta" alPresionar={() => router.push('/registro')} />
        </View>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  aviso: {
    gap: espacio.s,
    marginTop: espacio.l,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  avisoTexto: { ...texto.cuerpo, color: colores.texto },
  formulario: { gap: espacio.l, marginTop: espacio.xl },
  pie: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: espacio.xl },
  nota: { ...texto.nota, color: colores.textoSuave },
});
