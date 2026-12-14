import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { CampoTexto } from '../components/CampoTexto';
import { Interruptor } from '../components/Interruptor';
import { Selector } from '../components/Selector';
import { dias } from '../datos/dias';
import type { BloqueFormulario } from '../datos/horariosMentores';
import { lugares } from '../datos/lugares';
import { textos } from '../textos';
import { colores, espacio, medida, radio, texto, toque } from '../tema';
import { elegirImagen } from './elegirImagen';

type Comun = { etiqueta: string; ayuda?: string; error?: string; obligatorio?: boolean };

const Etiqueta = ({ etiqueta, obligatorio }: Comun) => (
  <Text style={estilos.etiqueta}>
    {etiqueta}
    {obligatorio ? ' *' : ''}
  </Text>
);

const Ayuda = ({ ayuda, error }: Comun) =>
  error ? (
    <Text style={estilos.error} accessibilityLiveRegion="polite">
      ✕ {error}
    </Text>
  ) : ayuda ? (
    <Text style={estilos.ayuda}>{ayuda}</Text>
  ) : null;

// Imagen desde un archivo del computador, con vista previa.
export function CampoImagen(
  props: Comun & { valor: string; alCambiar: (v: string) => void; formato: 'foto' | 'logo' },
) {
  const { etiqueta, valor, alCambiar, formato } = props;
  const [fallo, setFallo] = useState(false);
  const elegir = async () => {
    setFallo(false);
    try {
      const imagen = await elegirImagen(formato);
      if (imagen) alCambiar(imagen);
    } catch {
      setFallo(true);
    }
  };
  return (
    <View style={estilos.campo}>
      <Etiqueta {...props} />
      <View style={estilos.fila}>
        <View style={formato === 'logo' ? estilos.marcoLogo : estilos.marcoFoto}>
          {valor ? (
            <Image
              source={{ uri: valor }}
              style={estilos.imagen}
              resizeMode={formato === 'logo' ? 'contain' : 'cover'}
              accessibilityLabel={`${etiqueta} elegida`}
            />
          ) : (
            <Text style={estilos.sinImagen}>Sin imagen</Text>
          )}
        </View>
        <Boton
          texto={valor ? 'Cambiar imagen' : 'Elegir imagen'}
          variante="secundario"
          etiquetaAccesible={`${valor ? 'Cambiar' : 'Elegir'} ${etiqueta.toLowerCase()}`}
          alPresionar={elegir}
        />
        {valor ? (
          <Boton texto="Quitar" variante="texto" etiquetaAccesible={`Quitar ${etiqueta.toLowerCase()}`} alPresionar={() => alCambiar('')} />
        ) : null}
      </View>
      <Ayuda {...props} error={props.error ?? (fallo ? textos.error.imagen : undefined)} />
    </View>
  );
}

const opcionesDia = dias.map((d) => ({ valor: d.id, texto: d.texto }));
const opcionesLugar = lugares.map((l) => ({ valor: l, texto: l }));

// Horarios de un mentor (spec 07): bloques con día, horario con guion y uno o varios de los 5 lugares.
export function CampoBloques(
  props: Comun & {
    valor: BloqueFormulario[];
    alCambiar: (v: BloqueFormulario[]) => void;
    /** Un error por bloque, en el mismo orden. */
    errores?: (string | undefined)[];
  },
) {
  const { etiqueta, valor, alCambiar, errores } = props;
  const cambiar = (i: number, cambio: Partial<BloqueFormulario>) =>
    alCambiar(valor.map((b, j) => (j === i ? { ...b, ...cambio } : b)));
  return (
    <View style={estilos.campo}>
      <Etiqueta {...props} />
      {valor.map((b, i) => (
        <View key={i} style={[estilos.bloque, errores?.[i] ? estilos.bloqueError : null]}>
          <Text style={estilos.tituloBloque}>Horario {i + 1}</Text>
          <Selector etiqueta="Día" opciones={opcionesDia} valor={b.dia} alCambiar={(dia) => cambiar(i, { dia })} obligatorio />
          <CampoTexto
            etiqueta="Horario"
            valor={b.horario}
            alCambiar={(horario) => cambiar(i, { horario })}
            ayuda="Con guion, por ejemplo 12:00-14:00."
            obligatorio
          />
          <Selector
            varios
            etiqueta="Lugares"
            opciones={opcionesLugar}
            valor={b.lugares}
            alCambiar={(lugares) => cambiar(i, { lugares })}
            obligatorio
          />
          {errores?.[i] ? (
            <Text style={estilos.error} accessibilityLiveRegion="polite">
              ✕ {errores[i]}
            </Text>
          ) : null}
          <Boton
            texto="Quitar horario"
            variante="texto"
            etiquetaAccesible={`Quitar el horario ${i + 1}`}
            alPresionar={() => alCambiar(valor.filter((_, j) => j !== i))}
          />
        </View>
      ))}
      <Boton
        texto="Añadir horario"
        variante="secundario"
        alPresionar={() => alCambiar([...valor, { dia: '', horario: '', lugares: [] }])}
      />
      <Ayuda {...props} />
    </View>
  );
}

// Interruptor sí/no con el estado dicho en texto, no solo con color.
export function CampoInterruptor(props: Comun & { valor: boolean; alCambiar: (v: boolean) => void; textoSi: string; textoNo: string }) {
  const { etiqueta, valor, alCambiar, textoSi, textoNo } = props;
  return (
    <View style={estilos.campo}>
      <Interruptor valor={valor} alCambiar={alCambiar} etiqueta={etiqueta} textoSi={textoSi} textoNo={textoNo} />
      <Ayuda {...props} />
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: { gap: espacio.s },
  etiqueta: { ...texto.etiquetaCampo, color: colores.texto },
  fila: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: espacio.m, minHeight: toque.minimo },
  marcoFoto: {
    width: medida.nooby,
    height: medida.nooby,
    borderRadius: radio.circulo,
    overflow: 'hidden',
    backgroundColor: colores.primarioProfundo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcoLogo: {
    width: medida.nooby * 1.5,
    height: medida.nooby,
    backgroundColor: colores.fondo,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagen: { width: '100%', height: '100%' },
  sinImagen: { ...texto.nota, color: colores.textoSuave, textAlign: 'center' },
  ayuda: { ...texto.nota, color: colores.textoSuave },
  bloque: {
    gap: espacio.m,
    padding: espacio.l,
    backgroundColor: colores.fondo,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
  },
  bloqueError: { borderColor: colores.error },
  tituloBloque: { ...texto.etiqueta, color: colores.primario },
  error: { ...texto.nota, color: colores.error },
});
