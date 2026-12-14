import { Fragment, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { CampoTexto } from '../components/CampoTexto';
import { EstadoPantalla } from '../components/EstadoPantalla';
import { Selector } from '../components/Selector';
import {
  campoBorrado,
  eliminarDocumento,
  fijarDocumento,
  guardarDocumento,
  leerDocumento,
  useColeccion,
  type Documento,
} from '../datos/admin';
import { aBloques, aFormulario, validarBloques, type BloqueFormulario } from '../datos/horariosMentores';
import { esUrlSitio } from '../datos/reglasAuspiciantes';
import { textos } from '../textos';
import { colores, escalaMaximaBungee, espacio, medida, radio, texto } from '../tema';
import { CampoBloques, CampoImagen, CampoInterruptor } from './Campos';

export type Campo = {
  clave: string;
  etiqueta: string;
  tipo?: 'texto' | 'parrafo' | 'numero' | 'hora' | 'opciones' | 'lista' | 'imagen' | 'booleano' | 'telefono' | 'url' | 'bloques';
  opciones?: readonly { valor: string; texto: string }[];
  /** Para tipo imagen: foto redonda (JPEG) o logo (PNG con transparencia). */
  formato?: 'foto' | 'logo';
  /** Para tipo booleano: cómo se dice cada estado. */
  textoSi?: string;
  textoNo?: string;
  opcional?: boolean;
  ayuda?: string;
};

export type ConfigSeccion = {
  coleccion: string;
  campos: Campo[];
  ordenar: (a: Documento, b: Documento) => number;
  fila: (d: Documento) => { titulo: string; detalle?: string };
  /** Título del grupo de cada fila (la agenda se agrupa por día). */
  grupo?: (d: Documento) => string;
  /** Campos extra al crear, por ejemplo la fecha de un anuncio. */
  alCrear?: () => Record<string, unknown>;
  /** Campos que se guardan en otra colección con el mismo id (retos → retosDetalles, D24). */
  aparte?: { coleccion: string; campos: string[] };
  /** Interruptor directo en cada fila de la lista (por ejemplo, mentor disponible). Debe ser un campo booleano. */
  alternarEnFila?: string;
  /** Campos de un formato viejo que se borran al guardar cambios (mentores: dia, lugar y horarios). */
  borrarAlEditar?: string[];
};

const SI = 'si'; // valor de un booleano en el formulario

type Valores = Record<string, string>;

// Los horarios de un mentor viajan en el formulario como JSON de BloqueFormulario[].
const leerBloques = (v: string): BloqueFormulario[] => (v ? JSON.parse(v) : []);

const vacio = (campos: Campo[]) => Object.fromEntries(campos.map((c) => [c.clave, ''])) as Valores;

// Valida un campo y devuelve el mensaje de error, o nada si está bien.
function validar(c: Campo, v: string): string | undefined {
  if (c.tipo === 'booleano') return undefined;
  if (c.tipo === 'bloques') return leerBloques(v).length === 0 && !c.opcional ? textos.error.sinBloques : undefined;
  if (!v.trim()) return c.opcional ? undefined : textos.error.completaCampo;
  if (c.tipo === 'numero' && !Number.isFinite(Number(v))) return textos.error.numero;
  if (c.tipo === 'hora' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.trim())) return textos.error.hora;
  if (c.tipo === 'telefono' && !/^\+?[\d\s-]{7,20}$/.test(v.trim())) return textos.error.telefono;
  if (c.tipo === 'url' && !esUrlSitio(v.trim())) return textos.error.url;
  return undefined;
}

// Del formulario a Firestore.
function convertir(c: Campo, v: string): unknown {
  if (c.tipo === 'numero') return Number(v);
  if (c.tipo === 'booleano') return v === SI;
  if (c.tipo === 'lista') return v.split(',').map((x) => x.trim()).filter(Boolean);
  if (c.tipo === 'imagen') return v;
  if (c.tipo === 'bloques') return aBloques(leerBloques(v));
  return v.trim();
}

// De Firestore al formulario.
const aTexto = (v: unknown) =>
  typeof v === 'boolean' ? (v ? SI : '') : Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v);

// Formulario para añadir y editar, y lista con «Editar» y «Eliminar» (spec 07).
export function SeccionCrud({ config, antesDeLaLista }: { config: ConfigSeccion; antesDeLaLista?: ReactNode }) {
  const lectura = useColeccion(config.coleccion);
  const [valores, setValores] = useState<Valores>(() => vacio(config.campos));
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [erroresBloques, setErroresBloques] = useState<Record<string, (string | undefined)[]>>({});
  const [editando, setEditando] = useState<string | null>(null);
  const [aEliminar, setAEliminar] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string }>();

  const limpiar = () => {
    setValores(vacio(config.campos));
    setErrores({});
    setErroresBloques({});
    setEditando(null);
  };

  const editar = async (d: Documento) => {
    const extra = config.aparte ? await leerDocumento(`${config.aparte.coleccion}/${d.id}`) : null;
    setValores(
      Object.fromEntries(
        config.campos.map((c) => [
          c.clave,
          c.tipo === 'bloques' ? JSON.stringify(aFormulario(d[c.clave])) : aTexto(extra?.[c.clave] ?? d[c.clave]),
        ]),
      ),
    );
    setErrores({});
    setErroresBloques({});
    setAviso(undefined);
    setEditando(d.id);
  };

  const guardar = async () => {
    const nuevos = Object.fromEntries(config.campos.map((c) => [c.clave, validar(c, valores[c.clave])]));
    // Cada horario de un mentor tiene su propio error (día, horario, lugares o cruce con otro).
    const porBloque = Object.fromEntries(
      config.campos.filter((c) => c.tipo === 'bloques').map((c) => [c.clave, validarBloques(leerBloques(valores[c.clave]))]),
    );
    setErrores(nuevos);
    setErroresBloques(porBloque);
    setAviso(undefined);
    if (Object.values(nuevos).some(Boolean) || Object.values(porBloque).some((l) => l.some(Boolean))) return;

    const aparte = new Set(config.aparte?.campos);
    const principal: Record<string, unknown> = {};
    const extra: Record<string, unknown> = {};
    for (const c of config.campos) (aparte.has(c.clave) ? extra : principal)[c.clave] = convertir(c, valores[c.clave]);
    if (editando) for (const clave of config.borrarAlEditar ?? []) principal[clave] = campoBorrado();

    setGuardando(true);
    try {
      const id = await guardarDocumento(config.coleccion, editando, principal, editando ? undefined : config.alCrear?.());
      if (config.aparte) await fijarDocumento(`${config.aparte.coleccion}/${id}`, extra);
      limpiar();
      setAviso({ ok: true, texto: textos.exito.guardado });
    } catch (e) {
      console.warn(e);
      setAviso({ ok: false, texto: textos.error.guardar });
    }
    setGuardando(false);
  };

  const eliminar = async (id: string) => {
    setAEliminar(null);
    try {
      await eliminarDocumento(config.coleccion, id);
      if (config.aparte) await eliminarDocumento(config.aparte.coleccion, id);
      if (editando === id) limpiar();
    } catch (e) {
      console.warn(e);
      setAviso({ ok: false, texto: textos.error.eliminar });
    }
  };

  const ordenados = lectura.tipo === 'listo' ? [...lectura.datos].sort(config.ordenar) : [];
  const alternar = config.campos.find((c) => c.clave === config.alternarEnFila && c.tipo === 'booleano');

  return (
    <View style={estilos.seccion}>
      <View style={estilos.formulario}>
        <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
          {editando ? 'Editar' : 'Añadir'}
        </Text>
        {config.campos.map((c) =>
          c.tipo === 'bloques' ? (
            <CampoBloques
              key={c.clave}
              etiqueta={c.etiqueta}
              valor={leerBloques(valores[c.clave])}
              alCambiar={(v) => setValores({ ...valores, [c.clave]: JSON.stringify(v) })}
              errores={erroresBloques[c.clave]}
              ayuda={c.ayuda}
              error={errores[c.clave]}
              obligatorio={!c.opcional}
            />
          ) : c.tipo === 'imagen' ? (
            <CampoImagen
              key={c.clave}
              etiqueta={c.etiqueta}
              formato={c.formato ?? 'foto'}
              valor={valores[c.clave]}
              alCambiar={(v) => setValores({ ...valores, [c.clave]: v })}
              ayuda={c.ayuda}
              error={errores[c.clave]}
              obligatorio={!c.opcional}
            />
          ) : c.tipo === 'booleano' ? (
            <CampoInterruptor
              key={c.clave}
              etiqueta={c.etiqueta}
              textoSi={c.textoSi ?? 'Sí'}
              textoNo={c.textoNo ?? 'No'}
              valor={valores[c.clave] === SI}
              alCambiar={(v) => setValores({ ...valores, [c.clave]: v ? SI : '' })}
              ayuda={c.ayuda}
            />
          ) : c.tipo === 'opciones' ? (
            <Selector
              key={c.clave}
              etiqueta={c.etiqueta}
              opciones={c.opciones ?? []}
              valor={valores[c.clave]}
              alCambiar={(v) => setValores({ ...valores, [c.clave]: v })}
              error={errores[c.clave]}
              obligatorio={!c.opcional}
            />
          ) : (
            <CampoTexto
              key={c.clave}
              etiqueta={c.etiqueta}
              tipo={c.tipo === 'parrafo' || c.tipo === 'numero' || c.tipo === 'telefono' || c.tipo === 'url' ? c.tipo : 'texto'}
              valor={valores[c.clave]}
              alCambiar={(v) => setValores({ ...valores, [c.clave]: v })}
              ayuda={c.ayuda}
              error={errores[c.clave]}
              obligatorio={!c.opcional}
            />
          ),
        )}
        {aviso && (
          <Text style={aviso.ok ? estilos.ok : estilos.error} accessibilityLiveRegion="polite">
            {aviso.ok ? '✓' : '✕'} {aviso.texto}
          </Text>
        )}
        <View style={estilos.acciones}>
          <Boton texto={editando ? 'Guardar cambios' : 'Añadir'} alPresionar={guardar} cargando={guardando} />
          {editando && <Boton texto="Cancelar" variante="texto" alPresionar={limpiar} />}
        </View>
      </View>

      {antesDeLaLista}

      <Text style={estilos.subtitulo} accessibilityRole="header" maxFontSizeMultiplier={escalaMaximaBungee}>
        Cargado
      </Text>
      {lectura.tipo === 'cargando' && <EstadoPantalla tipo="cargando" mensaje="Cargando" />}
      {lectura.tipo === 'error' && (
        <EstadoPantalla tipo="error" mensaje={textos.error.leerPanel} accion={lectura.reintentar} />
      )}
      {lectura.tipo === 'listo' && ordenados.length === 0 && (
        <EstadoPantalla tipo="vacio" mensaje={textos.vacio.panel} />
      )}
      {ordenados.map((d, i) => {
        const { titulo, detalle } = config.fila(d);
        const grupo = config.grupo?.(d);
        const nuevoGrupo = grupo && grupo !== config.grupo?.(ordenados[i - 1] ?? {});
        return (
          <Fragment key={d.id}>
            {nuevoGrupo && <Text style={estilos.grupo}>{grupo}</Text>}
            <View style={[estilos.fila, editando === d.id && estilos.filaEditando]}>
              <View style={estilos.textosFila}>
                <Text style={estilos.titulo}>{titulo}</Text>
                {detalle ? <Text style={estilos.detalle}>{detalle}</Text> : null}
              </View>
              {alternar && (
                <CampoInterruptor
                  etiqueta={`${alternar.etiqueta}: ${titulo}`}
                  textoSi={alternar.textoSi ?? 'Sí'}
                  textoNo={alternar.textoNo ?? 'No'}
                  valor={d[alternar.clave] === true}
                  alCambiar={(v) =>
                    guardarDocumento(config.coleccion, d.id, { [alternar.clave]: v }).catch((e) => {
                      console.warn(e);
                      setAviso({ ok: false, texto: textos.error.guardar });
                    })
                  }
                />
              )}
              {aEliminar === d.id ? (
                <View style={estilos.accionesFila}>
                  <Text style={estilos.pregunta}>¿Eliminar?</Text>
                  <Boton texto="Sí" variante="texto" etiquetaAccesible={`Sí, eliminar ${titulo}`} alPresionar={() => eliminar(d.id)} />
                  <Boton texto="No" variante="texto" etiquetaAccesible="No eliminar" alPresionar={() => setAEliminar(null)} />
                </View>
              ) : (
                <View style={estilos.accionesFila}>
                  <Boton texto="Editar" variante="texto" etiquetaAccesible={`Editar ${titulo}`} alPresionar={() => editar(d)} />
                  <Boton
                    texto="Eliminar"
                    variante="texto"
                    etiquetaAccesible={`Eliminar ${titulo}`}
                    alPresionar={() => setAEliminar(d.id)}
                  />
                </View>
              )}
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  seccion: { gap: espacio.m },
  formulario: {
    gap: espacio.l,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
    marginBottom: espacio.xl,
  },
  subtitulo: { ...texto.subtitulo, color: colores.texto },
  acciones: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  ok: { ...texto.cuerpo, color: colores.exito },
  error: { ...texto.cuerpo, color: colores.error },
  grupo: { ...texto.etiqueta, color: colores.primario, marginTop: espacio.m },
  fila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacio.s,
    padding: espacio.l,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  filaEditando: { borderColor: colores.primario },
  textosFila: { flex: 1, minWidth: medida.menuAdmin, gap: espacio.xs },
  titulo: { ...texto.tarjeta, color: colores.texto },
  detalle: { ...texto.nota, color: colores.textoSuave },
  accionesFila: { flexDirection: 'row', alignItems: 'center' },
  pregunta: { ...texto.nota, color: colores.texto },
});
