import { Bungee_400Regular } from '@expo-google-fonts/bungee/400Regular';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p/400Regular';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onIdTokenChanged, signOut, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { BarraCarga } from '../src/components/EstadoPantalla';
import { NoobySplash } from '../src/components/NoobySplash';
import { esAdmin, soloAdmin } from '../src/datos/admin';
import { necesitaVerificar } from '../src/datos/cuenta';
import { useRevisandoCuenta } from '../src/datos/usuario';
import { auth, db } from '../src/servicios/firebase';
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
  // En la web solo entra el admin: una cuenta que no está en admins/{uid} se cierra al momento.
  const [adminRevisado, setAdminRevisado] = useState<string | null>(null);

  // En la app: si usuarios/{uid} dice activo: false, la cuenta está eliminada (D26, spec 08). Sin el documento
  // (recién registrada o sin conexión) cuenta como activa.
  const [cuenta, setCuenta] = useState<{ uid: string; activa: boolean } | null>(null);
  const revisando = useRevisandoCuenta();

  // onIdTokenChanged (no onAuthStateChanged): «Ya lo verifiqué» refresca el token y así la raíz ve emailVerified.
  // El objeto User es el mismo, por eso se cuenta cada cambio para volver a dibujar.
  const [, setCambios] = useState(0);
  useEffect(
    () =>
      onIdTokenChanged(auth, (u) => {
        setUsuario(u);
        setCambios((c) => c + 1);
      }),
    [],
  );
  useEffect(() => {
    if (soloAdmin || !usuario) return;
    const uid = usuario.uid;
    return onSnapshot(
      doc(db, 'usuarios', uid),
      (s) => {
        const activa = s.data()?.activo !== false;
        // «Eliminada» solo cuando el servidor lo confirmó: si se cerrara la sesión con el cambio todavía
        // en cola, Firestore no lo enviaría. «Activa» (reactivar) vale aunque esté en camino.
        if (!activa && s.metadata.hasPendingWrites) return;
        setCuenta({ uid, activa });
      },
      () => setCuenta({ uid, activa: true }),
    );
  }, [usuario]);
  // Eliminada en otro teléfono, o al abrir la app con la sesión guardada: se cierra la sesión.
  // Mientras el login o el registro la revisan, ellos deciden (para mostrar su mensaje).
  useEffect(() => {
    if (cuenta && !cuenta.activa && usuario?.uid === cuenta.uid && !revisando) signOut(auth);
  }, [cuenta, usuario, revisando]);
  useEffect(() => {
    if (!soloAdmin || !usuario) return;
    esAdmin(usuario.uid).then((si) => (si ? setAdminRevisado(usuario.uid) : signOut(auth)));
  }, [usuario]);
  useEffect(() => {
    const t = setTimeout(() => setSplashListo(true), SPLASH_MINIMO_MS);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (fuentes) SplashScreen.hideAsync();
  }, [fuentes]);

  if (!fuentes) return null;

  // Mientras se revisa si es admin, sigue en la pantalla de acceso (así el error se ve ahí).
  const dentro =
    !!usuario &&
    (soloAdmin
      ? adminRevisado === usuario.uid
      : !revisando && cuenta?.uid === usuario.uid && cuenta.activa);
  // Spec 12: una cuenta nueva con contraseña solo ve «Revisa tu correo» hasta verificarlo.
  const verificar =
    !soloAdmin &&
    !!usuario &&
    necesitaVerificar({
      emailVerified: usuario.emailVerified,
      creado: usuario.metadata.creationTime,
      proveedores: usuario.providerData.map((p) => p.providerId),
    });
  // Con sesión, el splash sigue hasta saber si la cuenta está activa (no se ve el login un instante).
  const esperandoCuenta = !soloAdmin && !!usuario && !revisando && cuenta?.uid !== usuario.uid;

  return (
    <>
      <StatusBar style="light" />
      {usuario === undefined || !splashListo || esperandoCuenta ? (
        <Splash />
      ) : (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }}>
          {/* Sin sesión no se ve nada (D2). La app es para participantes; la web, solo el panel de admin (D16, D25). */}
          <Stack.Protected guard={dentro && !soloAdmin && !verificar}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="perfil" />
            <Stack.Screen name="anuncios" />
            <Stack.Screen name="persona/[tipo]/[id]" />
            <Stack.Screen name="completar-perfil" options={{ gestureEnabled: false }} />
            <Stack.Screen name="elegir-reto" options={{ gestureEnabled: false }} />
          </Stack.Protected>
          <Stack.Protected guard={dentro && verificar}>
            <Stack.Screen name="verificar-correo" options={{ gestureEnabled: false }} />
          </Stack.Protected>
          <Stack.Protected guard={dentro && soloAdmin}>
            <Stack.Screen name="(admin)" />
          </Stack.Protected>
          <Stack.Protected guard={!dentro}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      )}
    </>
  );
}

// DESIGN.md, sección 4: Nooby (splash art pestañeando) y logo centrados sobre fondo con brillo morado, y la barra
// de carga. En la web es también la carga del panel de admin mientras Firebase revisa la sesión (spec 07).
function Splash() {
  return (
    <View style={estilos.splash}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="brillo" cx="50%" cy="40%" r="62%">
            <Stop offset="0" stopColor={colores.primario} stopOpacity={medida.brillo} />
            <Stop offset="1" stopColor={colores.primario} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#brillo)" />
      </Svg>
      <NoobySplash pixel={medida.pixelSplash} />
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
