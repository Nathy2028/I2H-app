import { router } from 'expo-router';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut,
  updatePassword,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../src/components/Boton';
import { CampoFecha } from '../src/components/CampoFecha';
import { CampoTexto } from '../src/components/CampoTexto';
import { DialogoConfirmar } from '../src/components/DialogoConfirmar';
import { EncabezadoPantalla } from '../src/components/EncabezadoPantalla';
import { NoobySplash } from '../src/components/NoobySplash';
import { Pantalla } from '../src/components/Pantalla';
import { mensajeError } from '../src/datos/acceso';
import { aTextoFecha, leerFecha } from '../src/datos/cuenta';
import { SelectorTarjetas } from '../src/components/SelectorTarjetas';
import { useRetos } from '../src/datos/retos';
import { Aviso } from '../src/components/Aviso';
import {
  cancelarCambioReto,
  desactivarCuenta,
  guardarNacimiento,
  guardarNombre,
  guardarReto,
  solicitarCambioReto,
  useUsuario,
} from '../src/datos/usuario';
import { auth } from '../src/servicios/firebase';
import { textos } from '../src/textos';
import { colores, espacio, medida, radio, texto } from '../src/tema';

type Errores = Partial<Record<'nombre' | 'fecha' | 'correo' | 'nueva' | 'confirmar' | 'actual' | 'general', string>>;

export default function Perfil() {
  const usuario = useUsuario();
  const correoActual = auth.currentUser?.email ?? '';

  const { retos } = useRetos();
  const [nombre, setNombre] = useState('');
  const [reto, setReto] = useState('');
  const [fecha, setFecha] = useState('');
  const [correo, setCorreo] = useState(correoActual);
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [actual, setActual] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [exito, setExito] = useState<string>();
  const [cargando, setCargando] = useState(false);
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string>();
  const [eliminando, setEliminando] = useState(false);

  // Eliminar desactiva la cuenta sin borrar nada y cierra la sesión (D26, spec 08).
  const eliminar = async () => {
    setConfirmarEliminar(false);
    setErrorEliminar(undefined);
    const user = auth.currentUser;
    if (!user) return;
    setEliminando(true);
    try {
      // Se espera a que el servidor confirme (sin conexión, Firestore esperaría para siempre: 15 s y error).
      await Promise.race([
        desactivarCuenta(user.uid),
        new Promise((_, fallar) => setTimeout(() => fallar(new Error('Sin respuesta del servidor')), 15_000)),
      ]);
      await signOut(auth);
    } catch (e) {
      console.warn(e);
      setErrorEliminar(textos.error.eliminarCuenta);
      setEliminando(false);
    }
  };

  // El nombre llega de Firestore después de abrir la pantalla.
  useEffect(() => {
    if (usuario?.nombre) setNombre(usuario.nombre);
  }, [usuario?.nombre]);
  useEffect(() => {
    if (usuario?.nacimiento) setFecha(aTextoFecha(usuario.nacimiento));
  }, [usuario?.nacimiento]);
  // El selector muestra el reto pedido (si hay una solicitud) o el actual.
  const retoElegido = usuario?.retoSolicitado ?? usuario?.reto ?? '';
  useEffect(() => {
    if (retoElegido) setReto(retoElegido);
  }, [retoElegido]);

  const cambiaNombre = nombre.trim() !== (usuario?.nombre ?? '');
  const cambiaFecha = fecha !== (usuario?.nacimiento ? aTextoFecha(usuario.nacimiento) : '');
  const nacimiento = leerFecha(fecha, new Date());
  const cambiaReto = !!reto && reto !== retoElegido;
  // Con un reto ya asignado, cambiarlo es una solicitud que aprueba el admin.
  const pideAprobacion = cambiaReto && !!usuario?.reto && reto !== usuario.reto;
  const nombreReto = (id?: string) => retos.find((r) => r.id === id)?.nombre ?? '';
  const cambiaCorreo = correo.trim() !== correoActual;
  const cambiaContrasena = nueva.length > 0;
  const pideActual = cambiaCorreo || cambiaContrasena;

  const guardar = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setExito(undefined);
    const nuevosErrores: Errores = {};
    if (!nombre.trim()) nuevosErrores.nombre = textos.error.nombreVacio;
    if (cambiaFecha && !nacimiento) nuevosErrores.fecha = textos.error.fecha;
    if (cambiaContrasena && nueva.length < 8) nuevosErrores.nueva = textos.error.contrasenaCorta;
    else if (cambiaContrasena && confirmar !== nueva) nuevosErrores.confirmar = textos.error.contrasenasDistintas;
    if (pideActual && !actual) nuevosErrores.actual = textos.error.contrasenaActual;
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setCargando(true);
    try {
      // Firebase pide volver a confirmar la contraseña para cambiar correo o contraseña.
      if (pideActual) await reauthenticateWithCredential(user, EmailAuthProvider.credential(correoActual, actual));
      if (cambiaContrasena) await updatePassword(user, nueva);
      // El correo cambia cuando la persona abre el enlace que le llega al correo nuevo.
      if (cambiaCorreo) await verifyBeforeUpdateEmail(user, correo.trim());
      if (cambiaNombre) await guardarNombre(user.uid, nombre.trim());
      if (cambiaFecha && nacimiento) await guardarNacimiento(user.uid, nacimiento);
      if (cambiaReto)
        await (usuario?.reto ? solicitarCambioReto(user.uid, reto, usuario.reto) : guardarReto(user.uid, reto));
      setExito(
        cambiaCorreo
          ? textos.exito.correoPendiente(correo.trim())
          : pideAprobacion
            ? textos.exito.retoSolicitado
            : textos.exito.perfil,
      );
      setNueva('');
      setConfirmar('');
      setActual('');
    } catch (e) {
      const codigo = (e as { code?: string })?.code ?? '';
      if (codigo === 'auth/invalid-credential' || codigo === 'auth/wrong-password')
        setErrores({ actual: textos.error.contrasenaActualIncorrecta });
      else if (codigo === 'auth/email-already-in-use' || codigo === 'auth/invalid-email')
        setErrores({ correo: mensajeError(e) });
      else setErrores({ general: mensajeError(e) });
    }
    setCargando(false);
  };

  return (
    <Pantalla conPestanas={false}>
      <EncabezadoPantalla etiqueta="Tu cuenta" titulo="Perfil" alVolver={() => router.back()} />
      {/* Nooby solo y centrado, fuera de tarjetas y campos (DESIGN.md, sección 5). Con «reducir movimiento», quieto. */}
      <View style={estilos.nooby}>
        <NoobySplash pixel={medida.pixelPerfil} />
      </View>
      <Text style={estilos.nombre}>{usuario?.nombre ?? ''}</Text>

      <View style={estilos.formulario}>
        <CampoTexto etiqueta="Nombre" valor={nombre} alCambiar={setNombre} error={errores.nombre} />
        <CampoFecha etiqueta="Fecha de nacimiento" valor={fecha} alCambiar={setFecha} error={errores.fecha} />
        {usuario?.retoSolicitado && (
          <Aviso
            titulo="Cambio de reto por aprobar"
            mensaje={textos.aviso.retoPendiente(nombreReto(usuario.retoSolicitado), nombreReto(usuario.reto))}
          >
            <Boton
              texto="Retirar solicitud"
              variante="texto"
              alPresionar={() => auth.currentUser && cancelarCambioReto(auth.currentUser.uid)}
            />
          </Aviso>
        )}
        {retos.length > 0 && (
          <SelectorTarjetas
            etiqueta="Tu reto"
            opciones={retos.map((r) => ({ valor: r.id, etiqueta: r.categoria, titulo: r.nombre }))}
            valor={reto}
            alCambiar={setReto}
          />
        )}
        {pideAprobacion && <Text style={estilos.nota}>{textos.aviso.retoNecesitaAprobacion}</Text>}
        <CampoTexto etiqueta="Correo" tipo="correo" valor={correo} alCambiar={setCorreo} error={errores.correo} />
        <CampoTexto
          etiqueta="Nueva contraseña"
          tipo="contrasena"
          valor={nueva}
          alCambiar={setNueva}
          ayuda="Déjala vacía si no quieres cambiarla. Mínimo 8 caracteres."
          error={errores.nueva}
        />
        {cambiaContrasena && (
          <CampoTexto
            etiqueta="Confirmar nueva contraseña"
            tipo="contrasena"
            valor={confirmar}
            alCambiar={setConfirmar}
            error={errores.confirmar}
          />
        )}
        {pideActual && (
          <CampoTexto
            etiqueta="Contraseña actual"
            tipo="contrasena"
            valor={actual}
            alCambiar={setActual}
            ayuda="La necesitamos para cambiar tu correo o tu contraseña."
            error={errores.actual}
          />
        )}

        {errores.general && (
          <Text style={estilos.error} accessibilityLiveRegion="polite">
            ✕ {errores.general}
          </Text>
        )}
        {exito && (
          <View style={estilos.exito} accessibilityLiveRegion="polite">
            <Text style={estilos.textoExito}>✓ {exito}</Text>
          </View>
        )}

        <Boton
          texto="Guardar cambios"
          alPresionar={guardar}
          cargando={cargando}
          deshabilitado={!cambiaNombre && !cambiaFecha && !cambiaReto && !cambiaCorreo && !cambiaContrasena}
          anchoCompleto
        />
      </View>

      <View style={estilos.salir}>
        <Boton variante="secundario" texto="Cerrar sesión" alPresionar={() => setConfirmarSalida(true)} anchoCompleto />
        <Boton
          variante="texto"
          peligro
          texto="Eliminar mi cuenta"
          cargando={eliminando}
          alPresionar={() => setConfirmarEliminar(true)}
        />
        {errorEliminar && (
          <Text style={estilos.error} accessibilityLiveRegion="polite">
            ✕ {errorEliminar}
          </Text>
        )}
      </View>

      <DialogoConfirmar
        visible={confirmarSalida}
        titulo="¿Cerrar sesión?"
        mensaje="¿Estás seguro? Tendrás que escribir tu correo y contraseña para volver a entrar."
        textoConfirmar="Sí, cerrar sesión"
        alConfirmar={() => {
          setConfirmarSalida(false);
          signOut(auth);
        }}
        alCancelar={() => setConfirmarSalida(false)}
      />

      <DialogoConfirmar
        visible={confirmarEliminar}
        titulo="¿Eliminar tu cuenta?"
        mensaje="Tus datos se guardan. Si quieres volver, regístrate otra vez con el mismo correo y tu contraseña."
        textoConfirmar="Sí, eliminar mi cuenta"
        alConfirmar={eliminar}
        alCancelar={() => setConfirmarEliminar(false)}
      />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  // Con el gap de 12 de Pantalla, deja 16 libres arriba y abajo de Nooby.
  nooby: { alignItems: 'center', paddingVertical: espacio.xs },
  nombre: { ...texto.tarjeta, color: colores.textoSuave },
  formulario: { gap: espacio.l, marginTop: espacio.m },
  error: { ...texto.nota, color: colores.error },
  nota: { ...texto.nota, color: colores.aviso },
  exito: {
    padding: espacio.l,
    backgroundColor: colores.exitoFondo,
    borderWidth: medida.linea,
    borderColor: colores.exito,
    borderRadius: radio.ninguno,
  },
  textoExito: { ...texto.cuerpo, color: colores.exito },
  salir: { marginTop: espacio.xl, gap: espacio.m },
});
