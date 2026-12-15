import Constants, { ExecutionEnvironment } from 'expo-constants';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Platform } from 'react-native';
import { auth, db } from '../servicios/firebase';
import { crearUsuario, reactivarCuenta, setRevisandoCuenta } from './usuario';

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

// Spec 12: Google solo en la APK de Android (development build). En Expo Go no existe el módulo nativo, en iPhone
// haría falta la cuenta de Apple Developer y en la web solo entra el admin.
export const googleDisponible =
  Platform.OS === 'android' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient && !!WEB_CLIENT_ID;

/**
 * Entra con Google y deja la cuenta lista: sin documento, lo crea con el nombre y el correo de Google (sin fecha,
 * así aparece «Confirma tus datos»); una cuenta eliminada (D26) vuelve a estar activa con su nombre.
 */
export async function entrarConGoogle(): Promise<'listo' | 'cancelado'> {
  // Se carga aquí y no arriba: importarlo en Expo Go rompería la app (no tiene el módulo nativo).
  const { GoogleSignin } = require('@react-native-google-signin/google-signin') as typeof import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const respuesta = await GoogleSignin.signIn();
  if (respuesta.type !== 'success' || !respuesta.data.idToken) return 'cancelado';

  // app/_layout.tsx espera a que terminemos: así no entra antes de crear o reactivar la cuenta.
  setRevisandoCuenta(true);
  try {
    const { user } = await signInWithCredential(auth, GoogleAuthProvider.credential(respuesta.data.idToken));
    const datos = (await getDoc(doc(db, 'usuarios', user.uid))).data();
    if (!datos) await crearUsuario(user.uid, user.displayName ?? respuesta.data.user.name ?? '', user.email ?? '');
    else if (datos.activo === false) await reactivarCuenta(user.uid, String(datos.nombre ?? user.displayName ?? ''));
    return 'listo';
  } finally {
    setRevisandoCuenta(false);
  }
}
