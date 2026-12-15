import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { mensajeError } from '../datos/acceso';
import { entrarConGoogle, googleDisponible } from '../datos/google';
import { colores, espacio, texto } from '../tema';
import { Boton } from './Boton';

// «Continuar con Google» (spec 12). No se dibuja donde Google no funciona (Expo Go, iPhone, web).
export function BotonGoogle() {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string>();
  if (!googleDisponible) return null;

  const entrar = async () => {
    setError(undefined);
    setCargando(true);
    try {
      await entrarConGoogle();
    } catch (e) {
      setError(mensajeError(e));
    }
    setCargando(false);
  };

  return (
    <View style={estilos.bloque}>
      <Text style={estilos.o} accessible={false}>
        o
      </Text>
      <Boton variante="secundario" texto="Continuar con Google" alPresionar={entrar} cargando={cargando} anchoCompleto />
      {error && (
        <Text style={estilos.error} accessibilityLiveRegion="polite">
          ✕ {error}
        </Text>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { gap: espacio.m },
  o: { ...texto.nota, color: colores.textoSuave, textAlign: 'center' },
  error: { ...texto.cuerpo, color: colores.error },
});
