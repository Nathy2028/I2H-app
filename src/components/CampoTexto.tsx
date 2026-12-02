import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colores, espacio, medida, radio, texto, toque } from '../tema';
import { Icono } from './Iconos';

type Props = {
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
  tipo?: 'texto' | 'correo' | 'contrasena' | 'numero' | 'parrafo' | 'url' | 'telefono';
  ayuda?: string;
  error?: string;
  /** Marca el campo como obligatorio en la etiqueta («*»). */
  obligatorio?: boolean;
};

export function CampoTexto({ etiqueta, valor, alCambiar, tipo = 'texto', ayuda, error, obligatorio }: Props) {
  const [foco, setFoco] = useState(false);
  const [visible, setVisible] = useState(false);
  const esContrasena = tipo === 'contrasena';
  return (
    <View style={estilos.campo}>
      <Text style={estilos.etiqueta}>
        {etiqueta}
        {obligatorio ? ' *' : ''}
      </Text>
      <View style={[estilos.caja, foco && estilos.foco, !!error && estilos.conError]}>
        <TextInput
          value={valor}
          onChangeText={alCambiar}
          onFocus={() => setFoco(true)}
          onBlur={() => setFoco(false)}
          accessibilityLabel={obligatorio ? `${etiqueta}, obligatorio` : etiqueta}
          accessibilityHint={error ?? ayuda}
          secureTextEntry={esContrasena && !visible}
          keyboardType={
            tipo === 'correo' ? 'email-address' : tipo === 'numero' ? 'number-pad' : tipo === 'url' ? 'url' : tipo === 'telefono' ? 'phone-pad' : 'default'
          }
          autoCapitalize={tipo === 'texto' || tipo === 'parrafo' ? 'sentences' : 'none'}
          autoComplete={tipo === 'correo' ? 'email' : esContrasena ? 'password' : 'off'}
          autoCorrect={tipo === 'texto' || tipo === 'parrafo'}
          multiline={tipo === 'parrafo'}
          numberOfLines={tipo === 'parrafo' ? 4 : undefined}
          textAlignVertical={tipo === 'parrafo' ? 'top' : 'center'}
          placeholderTextColor={colores.textoSuave}
          selectionColor={colores.primario}
          style={[estilos.entrada, tipo === 'parrafo' && estilos.parrafo]}
        />
        {esContrasena && (
          <Pressable
            onPress={() => setVisible(!visible)}
            accessibilityRole="button"
            accessibilityLabel={visible ? `Ocultar ${etiqueta.toLowerCase()}` : `Mostrar ${etiqueta.toLowerCase()}`}
            style={estilos.ojo}
          >
            <Icono nombre={visible ? 'ojoCerrado' : 'ojo'} color={colores.textoSuave} />
          </Pressable>
        )}
      </View>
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
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: toque.minimo,
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.bordeControl,
    borderRadius: radio.ninguno,
  },
  entrada: {
    ...texto.cuerpo,
    flex: 1,
    alignSelf: 'stretch',
    paddingHorizontal: espacio.m,
    color: colores.texto,
    outlineWidth: 0, // en la web el foco ya se marca con el borde morado
  },
  parrafo: { minHeight: toque.minimo * 2, paddingVertical: espacio.m },
  ojo: { width: toque.minimo, height: toque.minimo, alignItems: 'center', justifyContent: 'center' },
  foco: { borderColor: colores.primario },
  conError: { borderColor: colores.error },
  ayuda: { ...texto.nota, color: colores.textoSuave },
  error: { ...texto.nota, color: colores.error },
});
