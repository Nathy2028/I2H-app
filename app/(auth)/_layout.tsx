import { Stack } from 'expo-router';
import { colores } from '../../src/tema';

// Sin sesión, la primera pantalla es iniciar sesión.
export const unstable_settings = { initialRouteName: 'login' };

export default function LayoutAcceso() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }} />;
}
