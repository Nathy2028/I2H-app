import { Stack } from 'expo-router';
import { colores } from '../../src/tema';

// Panel de admin: solo existe en la web y solo para la cuenta de admins/{uid} (app/_layout.tsx).
export const unstable_settings = { anchor: 'panel' };

export default function LayoutAdmin() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }} />;
}
