import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { Interruptor } from '../components/Interruptor';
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
  error: { ...texto.nota, color: colores.error },
});
