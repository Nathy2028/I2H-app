import { StyleSheet, Text, View } from 'react-native';
import { Interruptor } from '../components/Interruptor';
import { fijarDocumento, useDocumento } from '../datos/admin';
import { colores, espacio, medida, radio, texto } from '../tema';

// «Mostrar detalles de los retos en la app»: cambia config/evento.detallesRetosVisibles (D24).
export function InterruptorDetalles() {
  const lectura = useDocumento('config/evento');
  const activo = lectura.tipo === 'listo' && lectura.datos?.detallesRetosVisibles === true;

  return (
    <View style={[estilos.caja, activo && estilos.activo]}>
      <Text style={estilos.titulo}>Mostrar detalles de los retos en la app</Text>
      {lectura.tipo === 'error' ? (
        <Text style={estilos.error}>✕ No pudimos leer este ajuste.</Text>
      ) : (
        <Interruptor
          valor={activo}
          deshabilitado={lectura.tipo !== 'listo'}
          alCambiar={(v) => fijarDocumento('config/evento', { detallesRetosVisibles: v })}
          etiqueta="Mostrar detalles de los retos en la app"
          textoSi="Activo: los participantes ven los detalles de cada reto."
          textoNo="Inactivo: los participantes solo ven la descripción general."
        />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    gap: espacio.s,
    padding: espacio.l,
    marginBottom: espacio.xl,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  activo: { borderColor: colores.acento },
  titulo: { ...texto.tarjeta, color: colores.texto },
  error: { ...texto.nota, color: colores.error },
});
