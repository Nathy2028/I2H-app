# Spec 08 · Perfil y cuenta (eliminar la cuenta)

- **Épica:** E8 · Perfil y cuenta (H8.2). H8.1 (editar nombre, correo y contraseña) ya está construida en `app/perfil.tsx` desde la spec 01.
- **Entrega:** Final
- **Lee antes:** PRD D20, D26, D27 y la nota de privacidad (sección 7); respuestas A19 y A20; DESIGN.md, pantalla «Perfil»; spec 01.

## Qué cambia

### Perfil · `app/perfil.tsx`
- Debajo de «Cerrar sesión», un `Boton` texto en `error`: «Eliminar mi cuenta» (DESIGN.md, «Perfil»).
- Al tocarlo, `DialogoConfirmar`: título «¿Eliminar tu cuenta?», mensaje «Tus datos se guardan. Si quieres volver, regístrate otra vez con el mismo correo y tu contraseña.», botón «Sí, eliminar mi cuenta».
- Al confirmar: `usuarios/{uid}` pasa a `activo: false` (con la fecha en `desactivada`) y se cierra la sesión. No se borra nada (D26).
- Si falla (por ejemplo, sin conexión): «✕ No pudimos eliminar tu cuenta. Revisa tu conexión e inténtalo otra vez.» y la sesión sigue abierta.

### Cuenta inactiva
- **Iniciar sesión** con una cuenta inactiva no entra: se cierra la sesión y debajo de la contraseña sale «Eliminaste esta cuenta. Para volver, regístrate otra vez con este correo y tu contraseña.»
- **Otro teléfono** con la sesión abierta: al ver `activo: false`, la app cierra la sesión (`app/_layout.tsx`).

### Volver con el mismo correo · `app/(auth)/registro.tsx` (D26, A20)
- Si Firebase responde que el correo ya existe, la app intenta entrar con ese correo y esa contraseña:
  - Entra y la cuenta estaba **inactiva**: la cuenta vuelve a `activo: true` con el **nombre nuevo**; conserva su Nooby y su reto. No se crea una cuenta nueva.
  - Entra y la cuenta estaba **activa**: cierra la sesión y muestra el mensaje de siempre, «Ese correo ya tiene una cuenta. Inicia sesión.»
  - No entra (otra contraseña): «Ese correo ya tiene una cuenta. Inicia sesión; si la eliminaste, regístrate con tu contraseña anterior o recupérala con «¿Olvidaste tu contraseña?».» Sin la contraseña correcta la app no puede saber si la cuenta está activa o eliminada, así que el mensaje cubre los dos casos.

## Reglas

- Eliminar desactiva, no borra (D26). La cuenta de Firebase Authentication también se queda.
- Las reglas de Firestore no cambian: cada persona ya puede editar su propio `usuarios/{uid}` (spec 00).
- El panel ya muestra el estado de la cuenta en «Participantes» (spec 07, duda 7).

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] El perfil tiene «Eliminar mi cuenta» (texto en rojo) debajo de «Cerrar sesión», y pide confirmación. | Expo Go: abrir Perfil y tocar el botón. |
| [x] Al confirmar, la sesión se cierra y `usuarios/{uid}` queda con `activo: false`; no se borra nada. | Expo Go + panel («Participantes» muestra la cuenta inactiva) o consola de Firebase. |
| [x] Iniciar sesión con la cuenta eliminada no entra y muestra el mensaje de cuenta eliminada. | Expo Go: login con ese correo y su contraseña. |
| [x] Registrarse otra vez con el mismo correo y la misma contraseña reactiva la cuenta con el nombre nuevo y entra; Nooby y el reto siguen. | Expo Go + panel o consola: `activo: true` y el nombre nuevo en el mismo uid. |
| [x] Registrarse con el mismo correo y otra contraseña muestra el mensaje para usar la contraseña anterior o recuperarla, y no crea otra cuenta. | Expo Go + consola de Authentication: sigue habiendo un solo usuario con ese correo. |
| [x] Registrarse con el correo de una cuenta activa sigue diciendo «Ese correo ya tiene una cuenta. Inicia sesión.» | Expo Go. |
| [x] Una sesión abierta en otro teléfono se cierra cuando la cuenta se elimina. | Dos teléfonos con la misma cuenta. |
| [x] `npx tsc --noEmit` pasa. | Terminal. |

## Fuera de alcance

Borrado definitivo de los datos (O10) y cuánto tiempo se guardan (O7). Cambiar la contraseña de una cuenta eliminada sin saber la anterior (necesitaría Cloud Functions, que requieren el plan Blaze).

## Dudas

1. **Reactivar con otra contraseña.** D26 dice que al volver «la cuenta vuelve a estar activa con los datos nuevos». Para reactivar la misma cuenta, Firebase Authentication tiene que comprobar que es la misma persona, y desde la app eso solo se puede hacer con la contraseña anterior. Opción más simple, aprobada por el equipo (13 de diciembre de 2026): se reactiva con el nombre nuevo si la contraseña coincide; si no, se pide la anterior o recuperarla por correo (D27).
3. **Eliminar sin conexión.** La app cierra la sesión solo cuando el servidor confirma `activo: false` (si la cerrara antes, Firestore dejaría el cambio en cola sin enviarlo). Sin respuesta en 15 s, se ve el error y la sesión sigue abierta.
2. **Las reglas no bloquean una cuenta inactiva.** La app cierra su sesión, pero las reglas de Firestore no revisan `activo`: hacerlo pediría leer `usuarios/{uid}` en cada consulta. El contenido que vería es el mismo que ve cualquier cuenta (D5).
