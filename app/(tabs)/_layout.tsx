import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { AnuncioEmergente } from '../../src/components/AnuncioEmergente';
import { BarraPestanas } from '../../src/components/BarraPestanas';
import { useRetos } from '../../src/datos/retos';
import { useUsuario } from '../../src/datos/usuario';
import { colores } from '../../src/tema';

export default function LayoutPestanas() {
  const usuario = useUsuario();
  const { retos } = useRetos();

  // Spec 12: sin fecha de nacimiento (Google por primera vez, o cuenta de antes), primero «Confirma tus datos».
  if (usuario && !usuario.nacimiento) return <Redirect href="/completar-perfil" />;
  // Paso 2 del registro: quien todavía no eligió reto lo elige antes de entrar (si ya hay retos cargados).
  if (usuario && !usuario.reto && retos.length > 0) return <Redirect href="/elegir-reto" />;

  return (
    <>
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
      {/* Un anuncio nuevo aparece encima de cualquier pestaña. */}
      <AnuncioEmergente />
    </>
  );
}
