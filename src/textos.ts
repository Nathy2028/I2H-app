// Mensajes de vacío, carga y error (DESIGN.md, sección 6, y specs 01 a 03).
export const textos = {
  muyPronto: 'Muy pronto.',
  vacio: {
    anuncios: 'Todavía no hay anuncios. Te avisamos cuando haya novedades.',
    retos: 'Los retos aparecen aquí antes del evento. Nooby está atento.',
    agenda: 'Todavía no hay actividades para este día.',
    proximo: 'No hay más actividades por ahora.',
  },
  cargando: {
    retos: 'Cargando los retos',
    reto: 'Cargando el reto',
    agenda: 'Cargando la agenda',
  },
  error: {
    retos: 'No pudimos cargar los retos.',
    reto: 'No pudimos cargar este reto.',
    agenda: 'No pudimos cargar la agenda.',
    claveMentorias: 'Esa clave no es la del evento. Revísala e inténtalo otra vez.',
    credenciales: 'El correo o la contraseña no coinciden. Inténtalo otra vez o recupera tu contraseña.',
    correoExiste: 'Ya hay una cuenta con este correo. Inicia sesión.',
    correoInvalido: 'Revisa tu correo: falta algo, como la @.',
    contrasenaCorta: 'La contraseña necesita al menos 8 caracteres.',
    sinConexion: 'No tienes conexión. Conéctate a internet e inténtalo otra vez.',
    general: 'Algo salió mal. Inténtalo otra vez.',
  },
  exito: {
    recuperar: 'Te enviamos un correo para cambiar tu contraseña.',
  },
} as const;
