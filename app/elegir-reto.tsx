import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../src/components/Boton';
import { EncabezadoPantalla } from '../src/components/EncabezadoPantalla';
import { EstadoPantalla } from '../src/components/EstadoPantalla';
import { Pantalla } from '../src/components/Pantalla';
import { SelectorTarjetas } from '../src/components/SelectorTarjetas';
import { useRetos } from '../src/datos/retos';
import { guardarReto } from '../src/datos/usuario';
import { auth } from '../src/servicios/firebase';
import { textos } from '../src/textos';
import { colores, espacio, texto } from '../src/tema';

// Paso 2 del registro: elegir el reto. Va después de crear la cuenta porque los retos
// solo se leen con sesión iniciada (D2, P10). (tabs)/_layout.tsx trae aquí a quien no tiene reto.
export default function ElegirReto() {
  const { lectura, retos } = useRetos();
  const [reto, setReto] = useState('');
  const [error, setError] = useState<string>();
  const [guardando, setGuardando] = useState(false);

  const continuar = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    if (!reto) return setError(textos.error.eligeReto);
    setError(undefined);
    setGuardando(true);
    try {
      await guardarReto(uid, reto);
      router.replace('/');
    } catch (e) {
      console.warn(e);
      setError(textos.error.guardar);
      setGuardando(false);
    }
  };

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla etiqueta="Paso 2 de 2" titulo="Elige tu reto" />
      <Text style={estilos.nota}>Elige el reto en el que vas a participar. Puedes cambiarlo después en tu perfil.</Text>
      {lectura.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje={textos.cargando.retos} />}
      {lectura.tipo === 'error' && (
        <EstadoPantalla tipo="error" mensaje={textos.error.retos} accion={lectura.reintentar} />
      )}
      {lectura.tipo === 'listo' && (
        <View style={estilos.formulario}>
          <SelectorTarjetas
            etiqueta="Reto *"
            opciones={retos.map((r) => ({
              valor: r.id,
              etiqueta: r.categoria,
              titulo: r.nombre,
              detalle: r.descripcionGeneral,
            }))}
            valor={reto}
            alCambiar={setReto}
            error={error}
          />
          <Boton texto="Continuar" alPresionar={continuar} cargando={guardando} anchoCompleto />
        </View>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  nota: { ...texto.nota, color: colores.textoSuave },
  formulario: { gap: espacio.l, marginTop: espacio.m },
});
