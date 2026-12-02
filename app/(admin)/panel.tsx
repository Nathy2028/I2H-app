import { signOut } from 'firebase/auth';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Icono } from '../../src/components/Iconos';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Boton } from '../../src/components/Boton';
import { DialogoConfirmar } from '../../src/components/DialogoConfirmar';
import { EncabezadoPantalla } from '../../src/components/EncabezadoPantalla';
import { ClaveMentorias } from '../../src/admin/ClaveMentorias';
import { InterruptorDetalles } from '../../src/admin/InterruptorDetalles';
import { Participantes } from '../../src/admin/Participantes';
import { SolicitudesMentoria } from '../../src/admin/SolicitudesMentoria';
import { SeccionCrud } from '../../src/admin/SeccionCrud';
import * as config from '../../src/admin/secciones';
import { auth } from '../../src/servicios/firebase';
import { colores, espacio, medida, texto, toque } from '../../src/tema';

// Secciones del panel, en el orden de la spec 07.
const configuraciones = {
  Anuncios: config.anuncios,
  Retos: config.retos,
  Agenda: config.agenda,
  Jurado: config.jurado,
  Mentores: config.mentores,
  Auspiciantes: config.auspiciantes,
};
const secciones = [
  'Participantes',
  'Pedidos de mentoría',
  ...(Object.keys(configuraciones) as (keyof typeof configuraciones)[]),
  'Clave de mentorías',
] as const;
type Seccion = (typeof secciones)[number];

export default function Panel() {
  const [seccion, setSeccion] = useState<Seccion>('Participantes');
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  // Menú a la izquierda en pantallas anchas; en las angostas, un menú desplegable (hamburguesa).
  const lateral = useWindowDimensions().width >= medida.anchoMenuLateral;

  const opciones = (
    <View style={[estilos.opciones, lateral && estilos.opcionesLateral]}>
      {secciones.map((s) => (
        <Boton
          key={s}
          texto={s}
          variante={s === seccion ? 'secundario' : 'texto'}
          seleccionado={s === seccion}
          alPresionar={() => {
            setSeccion(s);
            setMenuAbierto(false);
          }}
          anchoCompleto
        />
      ))}
      <View style={lateral ? estilos.salirLateral : estilos.salirArriba}>
        <Boton texto="Cerrar sesión" variante="texto" alPresionar={() => setConfirmarSalida(true)} anchoCompleto />
      </View>
    </View>
  );
  const logo = (
    <Image
      source={require('../../assets/logo-i2h.png')}
      style={estilos.logo}
      resizeMode="contain"
      accessibilityLabel="Interact2Hack"
    />
  );

  return (
    <SafeAreaView style={[estilos.fondo, lateral && estilos.fila]}>
      {lateral ? (
        <View style={[estilos.menu, estilos.menuLateral]} accessibilityRole="menu">
          {logo}
          <Text style={estilos.etiqueta}>Panel de admin</Text>
          {opciones}
        </View>
      ) : (
        <View style={[estilos.menu, estilos.menuArriba]}>
          <View style={estilos.barra}>
            {logo}
            <Pressable
              onPress={() => setMenuAbierto(!menuAbierto)}
              accessibilityRole="button"
              accessibilityLabel={menuAbierto ? 'Cerrar el menú de secciones' : 'Abrir el menú de secciones'}
              accessibilityState={{ expanded: menuAbierto }}
              style={({ pressed }) => [estilos.hamburguesa, pressed && estilos.presionado]}
            >
              <Icono nombre={menuAbierto ? 'cerrar' : 'menu'} color={colores.texto} />
            </Pressable>
          </View>
          {menuAbierto && <View accessibilityRole="menu">{opciones}</View>}
        </View>
      )}

      <ScrollView style={estilos.contenido} contentContainerStyle={estilos.contenidoInterno}>
        <EncabezadoPantalla etiqueta="Panel de admin" titulo={seccion} />
        {/* key: al cambiar de sección, el formulario empieza vacío. */}
        {seccion === 'Participantes' ? (
          <Participantes />
        ) : seccion === 'Pedidos de mentoría' ? (
          <SolicitudesMentoria />
        ) : seccion === 'Clave de mentorías' ? (
          <ClaveMentorias />
        ) : (
          <SeccionCrud
            key={seccion}
            config={configuraciones[seccion]}
            antesDeLaLista={seccion === 'Retos' ? <InterruptorDetalles /> : undefined}
          />
        )}
      </ScrollView>

      <DialogoConfirmar
        visible={confirmarSalida}
        titulo="¿Cerrar sesión?"
        mensaje="¿Estás seguro? Tendrás que escribir el correo y la contraseña de admin para volver a entrar."
        textoConfirmar="Sí, cerrar sesión"
        alConfirmar={() => {
          setConfirmarSalida(false);
          signOut(auth);
        }}
        alCancelar={() => setConfirmarSalida(false)}
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondo },
  fila: { flexDirection: 'row' },
  menu: { gap: espacio.m, padding: espacio.l, backgroundColor: colores.tinta, borderColor: colores.borde },
  menuLateral: { width: medida.menuAdmin, borderRightWidth: medida.linea / 2 },
  menuArriba: { borderBottomWidth: medida.linea / 2 },
  logo: { width: medida.logo, height: medida.logo / 2 },
  etiqueta: { ...texto.etiqueta, color: colores.primario },
  opciones: { gap: espacio.xs },
  opcionesLateral: { flex: 1 },
  salirLateral: { marginTop: 'auto' },
  salirArriba: { marginTop: espacio.m, borderTopWidth: medida.linea / 2, borderColor: colores.borde },
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hamburguesa: {
    width: toque.minimo,
    height: toque.minimo,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: medida.linea,
    borderColor: colores.primario,
  },
  presionado: { backgroundColor: colores.primarioSuave },
  contenido: { flex: 1 },
  contenidoInterno: { padding: espacio.xl, gap: espacio.l, width: '100%', maxWidth: medida.anchoMaximo * 2 },
});
