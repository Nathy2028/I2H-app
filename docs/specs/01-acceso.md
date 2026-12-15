# Spec 01 · Acceso

- **Épica:** E1 · Acceso (H1.1, H1.2, H1.3, H1.5)
- **Entrega:** Avance 3 (correo y contraseña). Google Sign-In (H1.4) se hizo en la [spec 12](12-cuenta-google.md).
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
- Debajo del encabezado («Tu cuenta» / «Perfil») y arriba del nombre y los campos, Nooby pestañeando (`NoobySplash`, el splash art de la spec 00) a escala 2 (`medida.pixelPerfil`, 76 × 122), centrado y solo, fuera de tarjetas y campos. Con «reducir movimiento», el cuadro 0 quieto. Ver Dudas, 3.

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

| Criterio | Verificación |
| --- | --- |
| [x] Puedo crear una cuenta con nombre, correo y contraseña, y entro al Inicio. | Probado en el teléfono. Antes del Inicio pasa por el paso 2, elegir reto: ver Dudas, 1. |
| [x] En Firestore aparece `usuarios/{uid}` con los campos de arriba. | `crearUsuario` en `src/datos/usuario.ts` guarda `nombre`, `correo`, `activo: true`, `mentoriasHabilitadas: false` y `creado`. |
| [x] Sin la casilla de términos marcada no puedo crear la cuenta. | «Crear cuenta» queda deshabilitado con `!acepta` en `app/(auth)/registro.tsx`. |
| [x] Puedo cerrar sesión y volver a entrar con el mismo correo y contraseña. | Probado en el teléfono. |
| [x] Si cierro la app por completo y la vuelvo a abrir, sigo dentro. | Probado en el teléfono. La sesión se guarda en AsyncStorage con `getReactNativePersistence` en `src/servicios/firebase.ts`. |
| [x] Con una contraseña incorrecta veo el mensaje de la tabla, con «✕». | Probado en el teléfono. `CampoTexto` antepone «✕» al error. |
| [x] «¿Olvidaste tu contraseña?» envía el correo de Firebase y muestra la confirmación con «✓». | Probado: el correo llega. |
| [x] Mientras se envía un formulario, el botón muestra que está cargando y no se puede tocar dos veces. | `Boton` con `cargando` muestra el indicador y queda `disabled` en login, registro y recuperar. |
| [x] Todos los campos tienen etiqueta visible y `accessibilityLabel`. | `CampoTexto` pinta la etiqueta y la usa como `accessibilityLabel`; la casilla de términos tiene `accessibilityRole="checkbox"` y su etiqueta. |
| [x] En el perfil, Nooby pestañea centrado entre el encabezado y el nombre, a escala 2 (76 × 122), fuera de tarjetas y campos, con 16 libres arriba y abajo. | Revisado en `app/perfil.tsx`; `npx tsc --noEmit` sin errores. |
| [x] Con Nooby, «Guardar cambios» y «Cerrar sesión» se siguen alcanzando desplazando la pantalla. | La pantalla va dentro del `ScrollView` de `Pantalla`. En 320 × 568, el campo «Nombre» termina hacia los 361 pt: se ve sin desplazar. |
| [x] Con «reducir movimiento», Nooby se queda en el cuadro 0. | Lo hace `NoobySplash`, el mismo componente del splash. |
| [x] En el teléfono, Nooby se ve nítido en el perfil y pestañea cada 2 s. | Probado en Expo Go. |

## Fuera de alcance

Google Sign-In (H1.4), que se hizo en la [spec 12](12-cuenta-google.md); edición de perfil y eliminación de cuenta (E8).

## Dudas


1. **Reto en el registro (pedido del equipo, 1 de diciembre de 2026).** Cambia D3: además de nombre, correo y contraseña, cada participante elige su reto. Como los retos solo se leen con sesión iniciada (D2, P10), se pide en un paso 2 (`app/elegir-reto.tsx`) justo después de crear la cuenta. `(tabs)/_layout.tsx` lleva a ese paso a cualquier usuario sin `reto` mientras haya retos cargados. Se guarda en `usuarios/{uid}.reto` (id del reto) y se puede cambiar en el perfil.
2. **Confirmar contraseña y ojito.** El registro pide la contraseña dos veces y todos los campos de contraseña tienen el botón para mostrarla u ocultarla.
3. **Nooby en el perfil (pedido del equipo, 12 de diciembre de 2026).** Se agregó el splash art animado al perfil, que no tiene otra spec (la épica E8 está pendiente). Va a escala 2 y no a la 3 del splash, para que pese menos junto al formulario y cumpla el mínimo de 96 de alto de DESIGN.md. DESIGN.md (secciones 4, 5 y 8) ahora cuenta el perfil entre las pantallas donde aparece Nooby.
