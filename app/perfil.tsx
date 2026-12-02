import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { StyleSheet, Text } from 'react-native';
import { Boton } from '../src/components/Boton';
import { EncabezadoPantalla } from '../src/components/EncabezadoPantalla';
import { Pantalla } from '../src/components/Pantalla';
import { useUsuario } from '../src/datos/usuario';
import { auth } from '../src/servicios/firebase';
import { colores, texto } from '../src/tema';

// Perfil mínimo de la spec 01: nombre y cerrar sesión. El resto es de la épica E8.
export default function Perfil() {
  const usuario = useUsuario();
  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla etiqueta="Tu cuenta" titulo="Perfil" alVolver={() => router.back()} />
      <Text style={estilos.nombre}>{usuario?.nombre ?? ''}</Text>
      <Text style={estilos.correo}>{auth.currentUser?.email ?? ''}</Text>
      <Boton variante="secundario" texto="Cerrar sesión" alPresionar={() => signOut(auth)} anchoCompleto />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  nombre: { ...texto.tarjeta, color: colores.texto },
  correo: { ...texto.nota, color: colores.textoSuave },
});
