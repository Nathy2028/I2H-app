import { Redirect, router } from 'expo-router';
import { createUserWithEmailAndPassword, sendEmailVerification, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../src/components/Boton';
import { BotonGoogle } from '../../src/components/BotonGoogle';
import { CampoFecha } from '../../src/components/CampoFecha';
import { CampoTexto } from '../../src/components/CampoTexto';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { mensajeError } from '../../src/datos/acceso';
import { leerFecha } from '../../src/datos/cuenta';
import { soloAdmin } from '../../src/datos/admin';
import { crearUsuario, estaInactiva, reactivarCuenta, setRevisandoCuenta } from '../../src/datos/usuario';
import { auth } from '../../src/servicios/firebase';
import { textos } from '../../src/textos';
import { colores, espacio, medida, radio, texto, toque } from '../../src/tema';

export default function CrearCuenta() {
  // En la web solo existe la cuenta de admin: no se crean cuentas.
  if (soloAdmin) return <Redirect href="/login" />;
  return <Formulario />;
}

function Formulario() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [fecha, setFecha] = useState('');
  const [errorFecha, setErrorFecha] = useState<string>();
  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [acepta, setAcepta] = useState(false);
  const [error, setError] = useState<string>();
  const [errorConfirmar, setErrorConfirmar] = useState<string>();
  const [cargando, setCargando] = useState(false);

  const crear = async () => {
    setError(undefined);
    setErrorConfirmar(undefined);
    setErrorFecha(undefined);
    const nacimiento = leerFecha(fecha, new Date());
    if (!nacimiento) return setErrorFecha(textos.error.fecha);
    if (contrasena.length < 8) return setError(textos.error.contrasenaCorta);
    if (confirmar !== contrasena) return setErrorConfirmar(textos.error.contrasenasDistintas);
    setCargando(true);
    // app/_layout.tsx espera a que terminemos: así no entra antes de guardar o reactivar la cuenta.
    setRevisandoCuenta(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, correo.trim(), contrasena);
      await crearUsuario(user.uid, nombre.trim(), correo.trim(), nacimiento);
      // Spec 12: si este envío falla, «Revisa tu correo» deja pedir otro.
      await sendEmailVerification(user).catch(console.warn);
    } catch (e) {
      const codigo = (e as { code?: string })?.code ?? '';
      if (codigo === 'auth/email-already-in-use') await volverConElMismoCorreo(nacimiento);
      else {
        setError(mensajeError(e));
        setCargando(false);
      }
    }
    setRevisandoCuenta(false);
  };

  // Ese correo ya tiene cuenta (D26, spec 08): con la misma contraseña, una cuenta eliminada vuelve
  // a estar activa con el nombre nuevo; una cuenta activa sigue pidiendo que inicies sesión.
  const volverConElMismoCorreo = async (nacimiento: string) => {
    try {
      const { user } = await signInWithEmailAndPassword(auth, correo.trim(), contrasena);
      if (await estaInactiva(user.uid)) return await reactivarCuenta(user.uid, nombre.trim(), nacimiento);
      await signOut(auth);
      setError(textos.error.correoExiste);
    } catch (e) {
      const codigo = (e as { code?: string })?.code ?? '';
      setError(
        codigo === 'auth/invalid-credential' || codigo === 'auth/wrong-password'
          ? textos.error.correoTuvoCuenta
          : mensajeError(e),
      );
      if (auth.currentUser) await signOut(auth);
    }
    setCargando(false);
  };

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla etiqueta="Paso 1 de 2" titulo="Crear cuenta" alVolver={() => router.back()} />
      <Text style={estilos.nota}>No necesitas estar inscrito en el evento para usar la app.</Text>
      <View style={estilos.formulario}>
        <CampoTexto etiqueta="Nombre" valor={nombre} alCambiar={setNombre} />
        <CampoTexto etiqueta="Correo" tipo="correo" valor={correo} alCambiar={setCorreo} />
        <CampoFecha etiqueta="Fecha de nacimiento" valor={fecha} alCambiar={setFecha} error={errorFecha} />
        <CampoTexto
          etiqueta="Contraseña"
          tipo="contrasena"
          valor={contrasena}
          alCambiar={setContrasena}
          ayuda="Mínimo 8 caracteres."
          error={error}
        />
        <CampoTexto
          etiqueta="Confirmar contraseña"
          tipo="contrasena"
          valor={confirmar}
          alCambiar={setConfirmar}
          error={errorConfirmar}
        />
        <Pressable
          onPress={() => setAcepta(!acepta)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: acepta }}
          accessibilityLabel="Acepto los términos de uso y la política de privacidad"
          style={estilos.casilla}
        >
          <View style={[estilos.caja, acepta && estilos.cajaMarcada]}>
            {acepta && <Text style={estilos.check}>✓</Text>}
          </View>
          <Text style={estilos.textoCasilla}>Acepto los términos de uso y la política de privacidad</Text>
        </Pressable>
        <Boton
          texto="Crear cuenta"
          alPresionar={crear}
          cargando={cargando}
          deshabilitado={!acepta || !nombre.trim() || !correo.trim() || !fecha || !confirmar}
          anchoCompleto
        />
        <BotonGoogle />
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  nota: { ...texto.nota, color: colores.textoSuave },
  formulario: { gap: espacio.l, marginTop: espacio.m },
  casilla: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, minHeight: toque.minimo },
  caja: {
    width: espacio.xl,
    height: espacio.xl,
    borderWidth: medida.linea,
    borderColor: colores.bordeControl,
    borderRadius: radio.ninguno,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cajaMarcada: { borderColor: colores.primario, backgroundColor: colores.primario },
  check: { ...texto.boton, color: colores.sobrePrimario },
  textoCasilla: { ...texto.nota, color: colores.texto, flex: 1 },
});
