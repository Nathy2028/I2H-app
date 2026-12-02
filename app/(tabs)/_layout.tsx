import { Tabs } from 'expo-router/tabs';
import { BarraPestanas } from '../../src/components/BarraPestanas';
import { colores } from '../../src/tema';

export default function LayoutPestanas() {
  return (
    <Tabs
      tabBar={(props) => <BarraPestanas {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colores.fondo } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="agenda" options={{ title: 'Agenda' }} />
      <Tabs.Screen name="retos" options={{ title: 'Retos' }} />
      <Tabs.Screen name="mapa" options={{ title: 'Mapa' }} />
      <Tabs.Screen name="nooby" options={{ title: 'Nooby' }} />
    </Tabs>
  );
}
