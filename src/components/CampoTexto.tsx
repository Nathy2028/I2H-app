import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colores, espacio, medida, radio, texto, toque } from '../tema';

type Props = {
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
  tipo?: 'texto' | 'correo' | 'contrasena';
  ayuda?: string;
  error?: string;
};

export function CampoTexto({ etiqueta, valor, alCambiar, tipo = 'texto', ayuda, error }: Props) {
  const [foco, setFoco] = useState(false);
  return (
    <View style={estilos.campo}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <TextInput
        value={valor}
        onChangeText={alCambiar}
        onFocus={() => setFoco(true)}
        onBlur={() => setFoco(false)}
        accessibilityLabel={etiqueta}
        accessibilityHint={error ?? ayuda}
        secureTextEntry={tipo === 'contrasena'}
        keyboardType={tipo === 'correo' ? 'email-address' : 'default'}
        autoCapitalize={tipo === 'texto' ? 'sentences' : 'none'}
        autoComplete={tipo === 'correo' ? 'email' : tipo === 'contrasena' ? 'password' : 'off'}
        autoCorrect={tipo === 'texto'}
        placeholderTextColor={colores.textoSuave}
        selectionColor={colores.primario}
        style={[estilos.entrada, foco && estilos.foco, !!error && estilos.conError]}
      />
      {error ? (
        <Text style={estilos.error} accessibilityLiveRegion="polite">
          ✕ {error}
        </Text>
      ) : ayuda ? (
        <Text style={estilos.ayuda}>{ayuda}</Text>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: { gap: espacio.s },
  etiqueta: { ...texto.etiquetaCampo, color: colores.texto },
  entrada: {
    ...texto.cuerpo,
    minHeight: toque.minimo,
    paddingHorizontal: espacio.m,
    color: colores.texto,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.bordeControl,
    borderRadius: radio.ninguno,
  },
  foco: { borderColor: colores.primario },
  conError: { borderColor: colores.error },
  ayuda: { ...texto.nota, color: colores.textoSuave },
  error: { ...texto.nota, color: colores.error },
});
