import { textos } from '../textos';

// Traduce los códigos de Firebase Auth a los mensajes de la spec 01.
export function mensajeError(e: unknown): string {
  const codigo = (e as { code?: string })?.code ?? '';
  switch (codigo) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return textos.error.credenciales;
    case 'auth/email-already-in-use':
      return textos.error.correoExiste;
    case 'auth/invalid-email':
    case 'auth/missing-email':
      return textos.error.correoInvalido;
    case 'auth/weak-password':
      return textos.error.contrasenaCorta;
    case 'auth/network-request-failed':
      return textos.error.sinConexion;
    // Google (spec 12): sin Google Play, o el correo ya tiene otra forma de entrar.
    case 'PLAY_SERVICES_NOT_AVAILABLE':
      return textos.error.sinPlayServices;
    case 'ASYNC_OP_IN_PROGRESS':
      return textos.error.googleEnCurso;
    case 'auth/account-exists-with-different-credential':
      return textos.error.correoConContrasena;
    default:
      console.warn(e);
      return textos.error.general;
  }
}
