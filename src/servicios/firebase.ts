import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

// Los valores salen de .env (ver .env.example). Nunca se escriben aquí.
const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Con recarga en caliente el módulo se evalúa otra vez: se reutiliza la app ya creada.
const primeraVez = getApps().length === 0;
const app = primeraVez ? initializeApp(config) : getApp();

// La sesión sigue al cerrar y abrir la app: en el teléfono se guarda en AsyncStorage;
// en la web, getAuth ya la guarda en el navegador.
export const auth =
  primeraVez && Platform.OS !== 'web'
    ? initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })
    : getAuth(app);

// Los correos de Firebase (verificar, recuperar contraseña) llegan en español (spec 12).
auth.languageCode = 'es';

export const db = getFirestore(app);
