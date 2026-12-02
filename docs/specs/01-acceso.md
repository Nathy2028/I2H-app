# Spec 01 · Acceso

- **Épica:** E1 · Acceso (H1.1, H1.2, H1.3, H1.5)
- **Entrega:** Avance 3 (correo y contraseña). Google Sign-In (H1.4) queda para la entrega final.
- **Lee antes:** PRD D1–D4, D27; DESIGN.md, pantalla «Registro e inicio de sesión»; spec 00.

## Pantallas

### Iniciar sesión · `app/(auth)/login.tsx`
- Logo arriba (al menos 96 de ancho), `EncabezadoPantalla` con etiqueta «19–21 de febrero» y título «Iniciar sesión».
- `CampoTexto` Correo (tipo correo) y Contraseña (tipo contraseña).
- `Boton` texto «¿Olvidaste tu contraseña?» → `recuperar`.
- `Boton` primario «Entrar».
- Abajo: «¿No tienes cuenta?» y `Boton` texto «Crear cuenta» → `registro`.

### Crear cuenta · `app/(auth)/registro.tsx`
- Volver, título «Crear cuenta» y el texto «No necesitas estar inscrito en el evento para usar la app.»
- `CampoTexto` Nombre, Correo y Contraseña (ayuda: «Mínimo 8 caracteres.»).
- Casilla «Acepto los términos de uso y la política de privacidad» (S3). Sin marcarla, «Crear cuenta» está deshabilitado.
- `Boton` primario «Crear cuenta».

### Recuperar contraseña · `app/(auth)/recuperar.tsx`
- Volver, título «Recuperar contraseña», `CampoTexto` Correo y `Boton` primario «Enviar correo».
- Al enviar: mensaje de éxito con «✓»: «Te enviamos un correo para cambiar tu contraseña.»

### Cerrar sesión
- En esta entrega, el botón del perfil en el encabezado del Inicio abre una pantalla `perfil.tsx` mínima con el nombre del usuario y `Boton` secundario «Cerrar sesión». El resto del perfil es de la épica E8.

## Reglas

- Al crear la cuenta se guarda `usuarios/{uid}` con `nombre`, `correo`, `activo: true`, `mentoriasHabilitadas: false` y `creado`.
- Sin sesión, `app/_layout.tsx` redirige a `(auth)/login`. Con sesión, a `(tabs)`.
- La sesión se mantiene al cerrar y volver a abrir la app.
- Si `usuarios/{uid}.activo` es `false`, se trata como cuenta eliminada (D26): se muestra un aviso y no se entra. La reactivación se hace en la épica E8.

## Mensajes de error (con «✕», debajo del campo o del formulario)

| Caso | Mensaje |
| --- | --- |
| Correo o contraseña incorrectos | El correo o la contraseña no coinciden. Inténtalo otra vez o recupera tu contraseña. |
| Correo ya registrado | Ya hay una cuenta con este correo. Inicia sesión. |
| Correo con formato inválido | Revisa tu correo: falta algo, como la @. |
| Contraseña corta | La contraseña necesita al menos 8 caracteres. |
| Sin conexión | No tienes conexión. Conéctate a internet e inténtalo otra vez. |

## Criterios de aceptación

- [ ] Puedo crear una cuenta con nombre, correo y contraseña, y entro al Inicio.
- [ ] En Firestore aparece `usuarios/{uid}` con los campos de arriba.
- [ ] Sin la casilla de términos marcada no puedo crear la cuenta.
- [ ] Puedo cerrar sesión y volver a entrar con el mismo correo y contraseña.
- [ ] Si cierro la app por completo y la vuelvo a abrir, sigo dentro.
- [ ] Con una contraseña incorrecta veo el mensaje de la tabla, con «✕».
- [ ] «¿Olvidaste tu contraseña?» envía el correo de Firebase y muestra la confirmación con «✓».
- [ ] Mientras se envía un formulario, el botón muestra que está cargando y no se puede tocar dos veces.
- [ ] Todos los campos tienen etiqueta visible y `accessibilityLabel`.

## Fuera de alcance

Google Sign-In (H1.4), edición de perfil y eliminación de cuenta (E8).

## Dudas


1. **Reto en el registro (pedido del equipo, 1 de diciembre de 2026).** Cambia D3: además de nombre, correo y contraseña, cada participante elige su reto. Como los retos solo se leen con sesión iniciada (D2, P10), se pide en un paso 2 (`app/elegir-reto.tsx`) justo después de crear la cuenta. `(tabs)/_layout.tsx` lleva a ese paso a cualquier usuario sin `reto` mientras haya retos cargados. Se guarda en `usuarios/{uid}.reto` (id del reto) y se puede cambiar en el perfil.
2. **Confirmar contraseña y ojito.** El registro pide la contraseña dos veces y todos los campos de contraseña tienen el botón para mostrarla u ocultarla.
