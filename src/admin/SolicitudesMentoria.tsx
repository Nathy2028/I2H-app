import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EstadoPantalla } from '../components/EstadoPantalla';
import { useColeccion, type Documento } from '../datos/admin';
import { textos } from '../textos';
import { colores, espacio, medida, radio, texto } from '../tema';

const fechaHora = (v: { toDate?: () => Date } | undefined) =>
  v?.toDate
    ? v.toDate().toLocaleString('es-EC', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
    : '—';

// Registro de quién pidió mentoría a quién (solo lectura), agrupado por mentor y del más nuevo al más viejo.
export function SolicitudesMentoria() {
  const solicitudes = useColeccion('solicitudesMentoria');
  const retos = useColeccion('retos');

  if (solicitudes.tipo === 'cargando' || retos.tipo === 'cargando')
    return <EstadoPantalla tipo="cargando" mensaje="Cargando los pedidos" />;
  if (solicitudes.tipo === 'error' || retos.tipo === 'error')
    return (
      <EstadoPantalla
        tipo="error"
        mensaje={textos.error.leerPanel}
        accion={() => {
          solicitudes.reintentar();
          retos.reintentar();
        }}
      />
    );
  if (solicitudes.datos.length === 0) return <EstadoPantalla tipo="vacio" mensaje={textos.vacio.solicitudes} />;

  const nombreReto = (id?: string) => retos.datos.find((r) => r.id === id)?.nombre ?? 'Sin reto elegido';
  const momento = (d: Documento) => d.creado?.toMillis?.() ?? 0;
  const lista = [...solicitudes.datos].sort(
    (a, b) => String(a.mentorNombre).localeCompare(String(b.mentorNombre)) || momento(b) - momento(a),
  );
  const cuantos = (mentor: string) => lista.filter((s) => s.mentor === mentor).length;

  return (
    <View style={estilos.seccion}>
      <Text style={estilos.total}>
        {lista.length} {lista.length === 1 ? 'pedido de mentoría' : 'pedidos de mentoría'}
      </Text>
      {lista.map((s, i) => (
        <Fragment key={s.id}>
          {(i === 0 || s.mentor !== lista[i - 1].mentor) && (
            <Text style={estilos.grupo}>
              {s.mentorNombre} ({cuantos(s.mentor)})
            </Text>
          )}
          <View style={estilos.fila} accessible>
            <Text style={estilos.nombre}>{s.nombre || '(sin nombre)'}</Text>
            <Text style={estilos.dato}>
              <Text style={estilos.datoEtiqueta}>Correo: </Text>
              {s.correo || '—'}
            </Text>
            <Text style={estilos.dato}>
              <Text style={estilos.datoEtiqueta}>Reto: </Text>
              {nombreReto(s.reto)}
            </Text>
            <Text style={estilos.dato}>
              <Text style={estilos.datoEtiqueta}>Pedido: </Text>
              {fechaHora(s.creado)}
            </Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  seccion: { gap: espacio.m },
  total: { ...texto.cuerpo, color: colores.textoSuave },
  grupo: { ...texto.etiqueta, color: colores.primario, marginTop: espacio.m },
  fila: {
    gap: espacio.xs,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  nombre: { ...texto.tarjeta, color: colores.texto },
  dato: { ...texto.nota, color: colores.texto },
  datoEtiqueta: { color: colores.textoSuave },
});
