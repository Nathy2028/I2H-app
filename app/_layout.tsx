import { Bungee_400Regular } from '@expo-google-fonts/bungee/400Regular';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p/400Regular';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { BarraCarga, Nooby } from '../src/components/EstadoPantalla';
import { auth } from '../src/servicios/firebase';
import { colores, espacio, medida } from '../src/tema';

// El splash nativo se queda hasta que cargan las fuentes.
SplashScreen.preventAutoHideAsync();

// Tiempo mínimo del splash de la app, para que Nooby y el logo no aparezcan solo un instante.
const SPLASH_MINIMO_MS = 1200;

export default function Raiz() {
  const [fuentes] = useFonts({
    Bungee_400Regular,
    DMSans_400Regular,
    DMSans_600SemiBold,
    DMSans_700Bold,
    PressStart2P_400Regular,
  });
  // undefined = todavía no sabemos si hay sesión.
  const [usuario, setUsuario] = useState<User | null | undefined>(undefined);
  const [splashListo, setSplashListo] = useState(false);

  useEffect(() => onAuthStateChanged(auth, setUsuario), []);
  useEffect(() => {
    const t = setTimeout(() => setSplashListo(true), SPLASH_MINIMO_MS);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (fuentes) SplashScreen.hideAsync();
  }, [fuentes]);

  if (!fuentes) return null;

  return (
    <>
      <StatusBar style="light" />
      {usuario === undefined || !splashListo ? (
        <Splash />
      ) : (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }}>
          {/* Sin sesión no se ve nada (D2). */}
          <Stack.Protected guard={!!usuario}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="perfil" />
          </Stack.Protected>
          <Stack.Protected guard={!usuario}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      )}
    </>
  );
}

// DESIGN.md, sección 4: Nooby y logo centrados sobre fondo con brillo morado, y la barra de carga.
function Splash() {
  return (
    <View style={estilos.splash}>
      <Svg style={StyleSheet.absoluteFill} accessible={false}>
        <Defs>
          <RadialGradient id="brillo" cx="50%" cy="40%" r="62%">
            <Stop offset="0" stopColor={colores.primario} stopOpacity={medida.brillo} />
            <Stop offset="1" stopColor={colores.primario} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#brillo)" />
      </Svg>
      <Nooby tamano={medida.noobySplash} />
      <Image
        source={require('../assets/logo-i2h.png')}
        style={estilos.logo}
        resizeMode="contain"
        accessibilityLabel="Interact2Hack 2027"
      />
      <BarraCarga />
    </View>
  );
}

const estilos = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacio.xl,
    backgroundColor: colores.fondo,
  },
  logo: { width: medida.logoSplash, height: medida.logoSplash / 2 },
});
