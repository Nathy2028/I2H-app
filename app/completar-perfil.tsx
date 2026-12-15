import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../src/components/Boton';
import { CampoFecha } from '../src/components/CampoFecha';
import { CampoTexto } from '../src/components/CampoTexto';
import { EncabezadoPantalla } from '../src/components/EncabezadoPantalla';
import { Pantalla } from '../src/components/Pantalla';
import { leerFecha } from '../src/datos/cuenta';
import { guardarNacimiento, guardarNombre, useUsuario } from '../src/datos/usuario';
import { auth } from '../src/servicios/firebase';
import { textos } from '../src/textos';
import { colores, espacio, texto } from '../src/tema';

// «Confirma tus datos» (spec 12): quien entra con Google por primera vez, o tenía cuenta de antes y nunca dio su
// fecha de nacimiento, confirma su nombre y la da. (tabs)/_layout.tsx trae aquí a quien no tiene `nacimiento`.
export default function CompletarPerfil() {
  const usuario = useUsuario();
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState('');
  const [errorNombre, setErrorNombre] = useState<string>();
  const [errorFecha, setErrorFecha] = useState<string>();
  const [error, setError] = useState<string>();
  const [guardando, setGuardando] = useState(false);

  // El nombre (el de Google, o el que ya tenía) llega de Firestore después de abrir la pantalla.
  useEffect(() => {
    if (usuario?.nombre) setNombre((actual) => actual || usuario.nombre);
  }, [usuario?.nombre]);

  const continuar = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const nacimiento = leerFecha(fecha, new Date());
    setErrorNombre(nombre.trim() ? undefined : textos.error.nombreVacio);
    setErrorFecha(nacimiento ? undefined : textos.error.fecha);
    if (!nombre.trim() || !nacimiento) return;
    setError(undefined);
    setGuardando(true);
    try {
      if (nombre.trim() !== usuario?.nombre) await guardarNombre(uid, nombre.trim());
      await guardarNacimiento(uid, nacimiento);
      // Las pestañas llevan a elegir el reto si todavía no tiene uno.
      router.replace('/');
    } catch (e) {
      console.warn(e);
      setError(textos.error.guardar);
      setGuardando(false);
    }
  };

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla etiqueta={usuario?.reto ? undefined : 'Paso 1 de 2'} titulo="Confirma tus datos" />
      <Text style={estilos.nota}>{textos.cuenta.confirmaDatos}</Text>
      <View style={estilos.formulario}>
        <CampoTexto etiqueta="Nombre" valor={nombre} alCambiar={setNombre} error={errorNombre} obligatorio />
        <CampoFecha etiqueta="Fecha de nacimiento" valor={fecha} alCambiar={setFecha} error={errorFecha} />
        {error && (
          <Text style={estilos.error} accessibilityLiveRegion="polite">
            ✕ {error}
          </Text>
        )}
        <Text style={estilos.nota}>{textos.cuenta.aceptasTerminos}</Text>
        <Boton texto="Continuar" alPresionar={continuar} cargando={guardando} anchoCompleto />
        <Boton variante="texto" texto="Cerrar sesión" alPresionar={() => signOut(auth)} />
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  nota: { ...texto.nota, color: colores.textoSuave },
  formulario: { gap: espacio.l, marginTop: espacio.m },
  error: { ...texto.cuerpo, color: colores.error },
});
