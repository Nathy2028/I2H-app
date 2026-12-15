import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { EstadoPantalla } from '../components/EstadoPantalla';
import { useColeccion } from '../datos/admin';
import { edad, fechaLarga } from '../datos/cuenta';
import { resolverCambioReto } from '../datos/usuario';
import { textos } from '../textos';
import { colores, espacio, medida, radio, texto } from '../tema';

const SIN_RETO = 'Sin reto elegido';

const fecha = (v: { toDate?: () => Date } | undefined) =>
  v?.toDate ? v.toDate().toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

// Lista de participantes, agrupada por reto. Solo lectura. Firebase Auth nunca guarda contraseñas en Firestore.
export function Participantes() {
  const usuarios = useColeccion('usuarios');
  const retos = useColeccion('retos');

  if (usuarios.tipo === 'cargando' || retos.tipo === 'cargando')
    return <EstadoPantalla tipo="cargando" mensaje="Cargando los participantes" />;
  if (usuarios.tipo === 'error' || retos.tipo === 'error')
    return (
      <EstadoPantalla
        tipo="error"
        mensaje={textos.error.leerPanel}
        accion={() => {
          usuarios.reintentar();
          retos.reintentar();
        }}
      />
    );
  if (usuarios.datos.length === 0) return <EstadoPantalla tipo="vacio" mensaje={textos.vacio.participantes} />;

  const nombreReto = (id?: string) => {
    const r = retos.datos.find((x) => x.id === id);
    return r ? `${r.nombre} · ${r.categoria}` : SIN_RETO;
  };
  // Primero los retos en su orden; al final, quienes no eligieron.
  const ordenReto = (id?: string) => retos.datos.find((x) => x.id === id)?.orden ?? Infinity;
  const lista = [...usuarios.datos].sort(
    (a, b) => ordenReto(a.reto) - ordenReto(b.reto) || String(a.nombre).localeCompare(String(b.nombre)),
  );
  const cuantos = (id?: string) => lista.filter((u) => nombreReto(u.reto) === nombreReto(id)).length;

  const pendientes = lista.filter((u) => u.retoSolicitado);

  return (
    <View style={estilos.seccion}>
      {pendientes.length > 0 && (
        <View style={estilos.pendientes}>
          <Text style={estilos.tituloPendientes}>! Cambios de reto por aprobar ({pendientes.length})</Text>
          {pendientes.map((u) => (
            <View key={u.id} style={estilos.solicitud}>
              <View style={estilos.textosSolicitud}>
                <Text style={estilos.nombre}>{u.nombre || '(sin nombre)'}</Text>
                <Text style={estilos.dato}>
                  De «{nombreReto(u.reto)}» a «{nombreReto(u.retoSolicitado)}»
                </Text>
              </View>
              <View style={estilos.acciones}>
                <Boton
                  texto="Aprobar"
                  variante="secundario"
                  etiquetaAccesible={`Aprobar el cambio de reto de ${u.nombre}`}
                  alPresionar={() => resolverCambioReto(u.id, u.retoSolicitado, true).catch(console.warn)}
                />
                <Boton
                  texto="Rechazar"
                  variante="texto"
                  etiquetaAccesible={`Rechazar el cambio de reto de ${u.nombre}`}
                  alPresionar={() => resolverCambioReto(u.id, u.retoSolicitado, false).catch(console.warn)}
                />
              </View>
            </View>
          ))}
        </View>
      )}
      <Text style={estilos.total}>
        {lista.length} {lista.length === 1 ? 'persona registrada' : 'personas registradas'}
      </Text>
      {lista.map((u, i) => {
        const grupo = nombreReto(u.reto);
        const nuevoGrupo = i === 0 || grupo !== nombreReto(lista[i - 1].reto);
        return (
          <Fragment key={u.id}>
            {nuevoGrupo && (
              <Text style={estilos.grupo}>
                {grupo} ({cuantos(u.reto)})
              </Text>
            )}
            <View style={estilos.fila} accessible>
              <Text style={estilos.nombre}>{u.nombre || '(sin nombre)'}</Text>
              <Dato etiqueta="Correo" valor={u.correo} />
              <Dato etiqueta="Nacimiento" valor={u.nacimiento ? `${fechaLarga(u.nacimiento)} · ${edad(u.nacimiento, new Date())} años` : undefined} />
              <Dato etiqueta="Reto" valor={grupo} />
              {u.retoSolicitado ? <Dato etiqueta="Pide cambiar a" valor={nombreReto(u.retoSolicitado)} /> : null}
              <Dato etiqueta="Cuenta" valor={u.activo === false ? '✕ Desactivada' : '✓ Activa'} />
              <Dato etiqueta="Mentorías" valor={u.mentoriasHabilitadas ? '✓ Habilitadas' : 'No habilitadas'} />
              <Dato etiqueta="Registro" valor={fecha(u.creado)} />
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor?: string }) {
  return (
    <Text style={estilos.dato}>
      <Text style={estilos.datoEtiqueta}>{etiqueta}: </Text>
      {valor || '—'}
    </Text>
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
  pendientes: {
    gap: espacio.m,
    padding: espacio.l,
    marginBottom: espacio.l,
    backgroundColor: colores.avisoFondo,
    borderWidth: medida.linea,
    borderColor: colores.aviso,
    borderRadius: radio.ninguno,
  },
  tituloPendientes: { ...texto.tarjeta, color: colores.aviso },
  solicitud: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: espacio.s },
  textosSolicitud: { flex: 1, minWidth: medida.menuAdmin, gap: espacio.xs },
  acciones: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  dato: { ...texto.nota, color: colores.texto },
  datoEtiqueta: { color: colores.textoSuave },
});
