# Spec 12 · Cuenta verificada, Google y fecha de nacimiento

- **Épica:** E1 · Acceso (H1.4, Google) y pedido del equipo del 14 de diciembre de 2026 (verificar el correo y la fecha de nacimiento).
- **Entrega:** Final.
- **Lee antes:**
  - PRD D3, D4 y D26;
  - specs 01 (acceso), 07 (panel) y 08 (perfil y cuenta);
  - el diseño `docs/superpowers/specs/2026-12-14-cuenta-google-design.md`.

## Qué cambia

### Verificar el correo · `app/verificar-correo.tsx`

**Al crear la cuenta:** la app manda el correo de verificación de Firebase. Con `auth.languageCode = 'es'`, llega en español.

**Quién tiene que verificar** (`necesitaVerificar` en `src/datos/cuenta.ts`): una cuenta con contraseña que:
- se creó desde el 14 de diciembre de 2026 (`VERIFICAR_DESDE`, leída de `metadata.creationTime`);
- todavía no está verificada.

Esa cuenta solo ve «Revisa tu correo» hasta verificarlo. Las cuentas de antes y las de Google entran como siempre.

**Pantalla «Revisa tu correo»:**
- Botón primario «Ya lo verifiqué».
- Botón secundario «Reenviar correo», con 60 s de espera entre envíos.
- Botón de texto «Cerrar sesión».
- Al volver a la app, se revisa sola.

**Mensajes:**
- «✓ Te enviamos otro correo.»
- «! Todavía no está verificado…»
- «✕ Demasiados intentos…»

**Cómo vuelve la app:** el enlace abre la página de Firebase. Firebase cerró Dynamic Links y Expo Go no abre enlaces https propios, así que la app nota la verificación al volver a primer plano o con «Ya lo verifiqué». Eso hace `reload()` y `getIdToken(true)`, y la raíz escucha `onIdTokenChanged`.

### Fecha de nacimiento

**Registro con correo:** suma «Fecha de nacimiento».
- Se escribe DD/MM/AAAA con teclado numérico; las barras se ponen solas.
- Es obligatoria.
- Tiene que ser una fecha real, no futura y con año desde 1900.
- Se guarda como `usuarios/{uid}.nacimiento = 'AAAA-MM-DD'`.

**«Confirma tus datos» · `app/completar-perfil.tsx`:**
- Pide nombre (ya escrito) y fecha de nacimiento.
- La ve quien no tiene `nacimiento`:
  - quien entra con Google por primera vez;
  - las cuentas de antes.
- Va antes de elegir el reto. Si la persona todavía no tiene reto, dice «Paso 1 de 2».
- Incluye «Al continuar aceptas los términos de uso y la política de privacidad.», porque con Google no se marca la casilla del registro.

**Perfil:** muestra la fecha y la deja corregir. El nombre se sigue pudiendo cambiar.

**Panel, Participantes:** «Nacimiento: 19 de febrero de 2005 · 21 años», o «Nacimiento: —» si no la tiene.

### Iniciar sesión con Google

**Botón:** «Continuar con Google» en el login y en crear cuenta (`BotonGoogle`). Solo aparece en Android, fuera de Expo Go y con `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`. En Expo Go, en iPhone y en la web no aparece, y el módulo nativo ni se carga.

**Flujo** (`src/datos/google.ts`): `@react-native-google-signin/google-signin` → `GoogleAuthProvider.credential(idToken)` → `signInWithCredential`. Después:
- **Sin documento:** se crea con el nombre y el correo de Google. Luego vienen «Confirma tus datos», elegir reto y la app.
- **Cuenta eliminada (D26):** vuelve a estar activa con su nombre.
- **Mismo correo que una cuenta con contraseña:** Firebase usa una cuenta por correo, así que entra a la misma cuenta, con sus datos y su reto.

## Configuración (una sola vez)

1. Firebase → Authentication → Método de acceso → activar **Google**. Firebase crea el cliente web de OAuth.
2. Registrar la app Android `com.interact2hack.app` en el proyecto `interact2hack-2027` y agregarle la huella **SHA-1** del keystore de EAS (`eas credentials -p android`).
3. Copiar el **Web client ID** al `.env` como `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`. Está en `firebase apps:sdkconfig android`, en el `oauth_client` con `client_type: 3`.
4. Crear la APK: `npx eas-cli build -p android --profile development`.
5. Instalar la APK en el teléfono y correr `npx expo start`. Con `expo-dev-client` instalado, Expo Go se abre con `npx expo start --go`.

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] Las fechas imposibles, futuras o de antes de 1900 se rechazan; la edad se calcula bien, también para los nacidos un 29 de febrero. | `npm run prueba:cuenta` |
| [x] Solo las cuentas nuevas con contraseña y sin verificar deben verificar. | `npm run prueba:cuenta` |
| [x] Crear una cuenta con correo pide la fecha, manda el correo de verificación en español y muestra «Revisa tu correo». | Expo Go, probado por el equipo el 14 de diciembre de 2026. |
| [x] Tocar el enlace y volver a la app entra sin tocar nada más. «Reenviar correo» espera 60 s. | Expo Go y correo, probado por el equipo el 14 de diciembre de 2026. |
| [x] Una cuenta creada antes del 14 de diciembre entra sin verificar y ve «Confirma tus datos» una vez. | Expo Go con una cuenta de antes, probado por el equipo el 14 de diciembre de 2026. |
| [x] En el perfil se ve y se corrige la fecha de nacimiento. | Expo Go, probado por el equipo el 14 de diciembre de 2026. |
| [x] El panel muestra la fecha y la edad de cada participante, o «—». | Panel web, probado por el equipo el 14 de diciembre de 2026. |
| [x] En Expo Go no aparece «Continuar con Google» y la app no se rompe. | Expo Go, probado por el equipo el 14 de diciembre de 2026. |
| [x] En la APK, «Continuar con Google» entra; la primera vez pide «Confirma tus datos» (nombre de Google ya escrito) y después el reto. | APK de desarrollo, probado por el equipo el 14 de diciembre de 2026. |
| [x] `npx tsc --noEmit` pasa; las exportaciones de Android y web pasan. | Terminal |

## Fuera de alcance

- Google en iPhone, porque necesita la cuenta de Apple Developer.
- Abrir la app desde el enlace del correo.
- Exigir la verificación en las reglas de Firestore.
- Una edad mínima.

## Dudas

1. **El plugin de Google no va en `app.json`.**
   - Sin opciones, el plugin exige `google-services.json`; con opciones, exige `iosUrlScheme`, que es solo para iPhone.
   - En Android la librería se enlaza sola y solo necesita el Web client ID en tiempo de ejecución.
   - Si algún día se agrega iPhone, hay que sumar el plugin con `iosUrlScheme`.
2. **La verificación no está en las reglas de Firestore:** las cuentas de antes no están verificadas y quedarían afuera. La app es la que muestra «Revisa tu correo».
3. **Correo que ya tenía cuenta con contraseña sin verificar.** Si entra con Google, Firebase le quita la contraseña y desde ahí entra solo con Google. Así funciona Firebase con los proveedores de confianza. Conserva su cuenta, sus datos y su reto.
