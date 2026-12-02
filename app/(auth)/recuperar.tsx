import { router } from 'expo-router';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../src/components/Boton';
import { CampoTexto } from '../../src/components/CampoTexto';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { Pantalla } from '../../src/components/Pantalla';
import { mensajeError } from '../../src/datos/acceso';
import { auth } from '../../src/servicios/firebase';
import { textos } from '../../src/textos';
import { colores, espacio, medida, texto } from '../../src/tema';

export default function Recuperar() {
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState<string>();
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);

  const enviar = async () => {
    setError(undefined);
    setCargando(true);
    try {
      await sendPasswordResetEmail(auth, correo.trim());
      setEnviado(true);
    } catch (e) {
      setError(mensajeError(e));
    }
    setCargando(false);
  };

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla titulo="Recuperar contraseña" alVolver={() => router.back()} />
      <View style={estilos.formulario}>
        <CampoTexto etiqueta="Correo" tipo="correo" valor={correo} alCambiar={setCorreo} error={error} />
        {enviado && (
          <View style={estilos.exito} accessibilityLiveRegion="polite" accessibilityRole="alert">
            <Text style={estilos.textoExito}>✓ {textos.exito.recuperar}</Text>
          </View>
        )}
        <Boton texto="Enviar correo" alPresionar={enviar} cargando={cargando} anchoCompleto />
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  formulario: { gap: espacio.l, marginTop: espacio.m },
  exito: { padding: espacio.l, backgroundColor: colores.exitoFondo, borderWidth: medida.linea, borderColor: colores.exito },
  textoExito: { ...texto.cuerpo, color: colores.exito },
});
