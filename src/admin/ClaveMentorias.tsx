import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { CampoTexto } from '../components/CampoTexto';
import { EstadoPantalla } from '../components/EstadoPantalla';
import { fijarDocumento, useDocumento } from '../datos/admin';
import { textos } from '../textos';
import { colores, espacio, medida, radio, texto } from '../tema';

// Clave de mentorías (spec 07): privado/mentorias.clave. Solo el admin la lee (reglas de Firestore).
export function ClaveMentorias() {
  const lectura = useDocumento('privado/mentorias');
  const [visible, setVisible] = useState(false);
  const [nueva, setNueva] = useState('');
  const [error, setError] = useState<string>();
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string }>();
  const [guardando, setGuardando] = useState(false);

  if (lectura.tipo === 'cargando') return <EstadoPantalla tipo="cargando" mensaje="Cargando la clave" />;
  if (lectura.tipo === 'error')
    return <EstadoPantalla tipo="error" mensaje={textos.error.leerPanel} accion={lectura.reintentar} />;
  const actual: string | undefined = lectura.datos?.clave;

  const guardar = async () => {
    setAviso(undefined);
    // Mínimo 6 caracteres (S10).
    if (nueva.trim().length < 6) return setError(textos.error.claveCorta);
    setError(undefined);
    setGuardando(true);
    try {
      await fijarDocumento('privado/mentorias', { clave: nueva.trim() });
      setNueva('');
      setAviso({ ok: true, texto: textos.exito.guardado });
    } catch (e) {
      console.warn(e);
      setAviso({ ok: false, texto: textos.error.guardar });
    }
    setGuardando(false);
  };

  return (
    <View style={estilos.seccion}>
      <View style={estilos.caja}>
        <Text style={estilos.etiqueta}>Clave actual</Text>
        <View style={estilos.fila}>
          <Text style={estilos.clave} accessibilityLabel={visible ? actual : 'Clave oculta'}>
            {actual ? (visible ? actual : `${actual.slice(0, 4)}${'•'.repeat(Math.max(actual.length - 4, 4))}`) : 'Todavía no hay clave.'}
          </Text>
          {actual && (
            <Boton texto={visible ? 'Ocultar' : 'Mostrar'} variante="texto" alPresionar={() => setVisible(!visible)} />
          )}
        </View>
        <Text style={estilos.nota}>Cambiarla no quita el acceso a quienes ya la usaron (S9).</Text>
      </View>

      <View style={estilos.caja}>
        <CampoTexto
          etiqueta="Nueva clave"
          tipo="contrasena"
          valor={nueva}
          alCambiar={setNueva}
          ayuda="Mínimo 6 caracteres."
          error={error}
          obligatorio
        />
        {aviso && (
          <Text style={aviso.ok ? estilos.ok : estilos.error} accessibilityLiveRegion="polite">
            {aviso.ok ? '✓' : '✕'} {aviso.texto}
          </Text>
        )}
        <Boton texto="Guardar clave" alPresionar={guardar} cargando={guardando} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  seccion: { gap: espacio.xl },
  caja: {
    gap: espacio.m,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  etiqueta: { ...texto.etiqueta, color: colores.primario },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacio.m },
  clave: { ...texto.dato, color: colores.texto },
  nota: { ...texto.nota, color: colores.textoSuave },
  ok: { ...texto.cuerpo, color: colores.exito },
  error: { ...texto.cuerpo, color: colores.error },
});
