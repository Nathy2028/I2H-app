import { router } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../src/components/Boton';
import { CampoTexto } from '../../src/components/CampoTexto';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { mensajeError } from '../../src/datos/acceso';
import { crearUsuario } from '../../src/datos/usuario';
import { auth } from '../../src/servicios/firebase';
import { textos } from '../../src/textos';
import { colores, espacio, medida, radio, texto, toque } from '../../src/tema';

export default function CrearCuenta() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [acepta, setAcepta] = useState(false);
  const [error, setError] = useState<string>();
  const [cargando, setCargando] = useState(false);

  const crear = async () => {
    setError(undefined);
    if (contrasena.length < 8) return setError(textos.error.contrasenaCorta);
    setCargando(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, correo.trim(), contrasena);
      await crearUsuario(user.uid, nombre.trim(), correo.trim());
    } catch (e) {
      setError(mensajeError(e));
      setCargando(false);
    }
  };

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla titulo="Crear cuenta" alVolver={() => router.back()} />
      <Text style={estilos.nota}>No necesitas estar inscrito en el evento para usar la app.</Text>
      <View style={estilos.formulario}>
        <CampoTexto etiqueta="Nombre" valor={nombre} alCambiar={setNombre} />
        <CampoTexto etiqueta="Correo" tipo="correo" valor={correo} alCambiar={setCorreo} />
        <CampoTexto
          etiqueta="Contraseña"
          tipo="contrasena"
          valor={contrasena}
          alCambiar={setContrasena}
          ayuda="Mínimo 8 caracteres."
          error={error}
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
          deshabilitado={!acepta || !nombre.trim() || !correo.trim()}
          anchoCompleto
        />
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
