import { router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../src/components/Boton';
import { CampoTexto } from '../../src/components/CampoTexto';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { mensajeError } from '../../src/datos/acceso';
import { auth } from '../../src/servicios/firebase';
import { colores, espacio, texto } from '../../src/tema';

export default function IniciarSesion() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string>();
  const [cargando, setCargando] = useState(false);

  const entrar = async () => {
    setError(undefined);
    setCargando(true);
    try {
      // Al iniciar sesión, app/_layout.tsx cambia a las pestañas.
      await signInWithEmailAndPassword(auth, correo.trim(), contrasena);
    } catch (e) {
      setError(mensajeError(e));
      setCargando(false);
    }
  };

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla mostrarLogo etiqueta="19–21 de febrero" titulo="Iniciar sesión" />
      <View style={estilos.formulario}>
        <CampoTexto etiqueta="Correo" tipo="correo" valor={correo} alCambiar={setCorreo} />
        <CampoTexto etiqueta="Contraseña" tipo="contrasena" valor={contrasena} alCambiar={setContrasena} error={error} />
        <Boton variante="texto" texto="¿Olvidaste tu contraseña?" alPresionar={() => router.push('/recuperar')} />
        <Boton texto="Entrar" alPresionar={entrar} cargando={cargando} anchoCompleto />
      </View>
      <View style={estilos.pie}>
        <Text style={estilos.nota}>¿No tienes cuenta?</Text>
        <Boton variante="texto" texto="Crear cuenta" alPresionar={() => router.push('/registro')} />
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  formulario: { gap: espacio.l, marginTop: espacio.xl },
  pie: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: espacio.xl },
  nota: { ...texto.nota, color: colores.textoSuave },
});
