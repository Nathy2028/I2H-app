# Cuenta verificada, Google y fecha de nacimiento · diseño

## Por qué

Mateo quiere tres cosas en el acceso:

1. Que una cuenta nueva con correo pruebe que el correo es suyo.
2. Entrar con Google sin escribir correo ni contraseña.
3. Saber la edad de los participantes. La organización la ve en el panel.

## Decisiones de Mateo

- **Google:** una APK de Android hecha con EAS (development build) donde funciona Google. Expo Go sigue sirviendo para todo lo demás, y en Expo Go no aparece el botón de Google. En iPhone tampoco aparece, porque necesitaría la cuenta pagada de Apple Developer.
- **Verificación:** obligatoria solo para las cuentas nuevas con correo y contraseña. Las cuentas que ya existen siguen entrando como hoy.
- **Orden con Google:** Google → confirmar el nombre → elegir el reto → app. El nombre se puede cambiar después desde el perfil.

## Enfoques considerados

| Tema | Elegido | Descartado |
|---|---|---|
| Google | APK de Android con `@react-native-google-signin/google-signin` y `signInWithCredential` de Firebase. | El proveedor de Google de `expo-auth-session`, que Expo dejó de mantener desde el SDK 49; el proxy de Expo Go, que Expo desaconseja por seguridad. |
| Volver a la app desde el correo | El enlace abre la página de Firebase («correo verificado»); la app lo detecta sola. | Abrir la app desde el enlace: Firebase cerró Dynamic Links en 2025 y Expo Go no abre enlaces https propios. |

## Diseño

### 1. Verificación de correo

**Al crear la cuenta:**
- Después de `crearUsuario`, la app llama a `sendEmailVerification(user)`.
- Con `auth.languageCode = 'es'`, el correo de Firebase llega en español, sin tocar la consola.

**Quién tiene que verificar:** «necesita verificar» se cumple cuando la cuenta:
- tiene el proveedor `password`;
- tiene `emailVerified` en falso;
- se creó desde `VERIFICAR_DESDE` (la fecha en que esto se publica).

La fecha se lee de `user.metadata.creationTime`, que la persona no puede cambiar. Es lo que separa las cuentas nuevas de las viejas sin migrar datos.

**Pantalla `app/verificar-correo.tsx`:**
- Título: «Revisa tu correo».
- Texto: «Te enviamos un enlace a [correo]. Tócalo para activar tu cuenta.»
- Botón primario «Ya lo verifiqué».
- Botón secundario «Reenviar correo», que espera 60 s entre envíos.
- Botón de texto «Cerrar sesión».
- Al volver a la app (`AppState` activo) recarga sola.
- Estados con texto y símbolo:
  - «✓ Correo enviado»;
  - «! Todavía no está verificado»;
  - «✕ Demasiados intentos, espera un momento».

**Dónde se decide:**
- `app/_layout.tsx` pasa de `onAuthStateChanged` a `onIdTokenChanged`.
- «Ya lo verifiqué» hace `reload()` y `getIdToken(true)`, y con eso la raíz ve el cambio.
- Con «necesita verificar», solo se puede entrar a `verificar-correo`.

**Límite:** no se exige en las reglas de Firestore, porque las cuentas viejas no están verificadas y quedarían afuera.

### 2. Fecha de nacimiento

**Registro con correo:** suma el campo «Fecha de nacimiento».
- Formato DD/MM/AAAA, con teclado numérico.
- Obligatorio.
- Tiene que ser una fecha real, no futura, con año desde 1900.
- No hay edad mínima: el pedido es solo registrar la edad.

**Cómo se guarda:**
- Va como `nacimiento: 'AAAA-MM-DD'` en `usuarios/{uid}`.
- Funciones puras `leerFecha('19/02/2005') → '2005-02-19' | null` y `edad(nacimiento, hoy)`, con su autoprueba (`npm run prueba:cuenta`).

**Pantalla nueva `app/completar-perfil.tsx`** («Confirma tus datos»):
- Muestra el nombre (ya escrito, si viene de Google) y la fecha de nacimiento.
- Aparece antes de entrar a la app cuando el usuario no tiene `nacimiento`. Va antes de elegir el reto, igual que hoy aparece «elegir reto».
- La ven:
  - quien entra con Google por primera vez;
  - quien ya tenía cuenta y nunca dio su fecha. Así el registro de edades queda completo.
- Quien se registra con correo no la ve, porque ya dio la fecha en el formulario.

**Perfil:** muestra la fecha y deja corregirla, igual que el nombre.

**Panel, Participantes:**
- Cada persona muestra «Nacimiento: 19 de febrero de 2005 · 21 años».
- Si no la tiene, muestra «Nacimiento: —».

### 3. Iniciar sesión con Google

**Botón:** «Continuar con Google» en el login y en crear cuenta. Solo aparece en Android y fuera de Expo Go (`Constants.executionEnvironment !== 'storeClient'`). El módulo nativo se carga solo ahí, para que Expo Go no se rompa.

**Flujo:**
1. `GoogleSignin.signIn()` devuelve el `idToken`.
2. Con él se llama a `GoogleAuthProvider.credential(idToken)` y a `signInWithCredential`.
3. Si no existe `usuarios/{uid}`, se crea con el nombre y el correo de Google.
4. Siguen «Confirma tus datos» → elegir reto → app.
5. Si la cuenta estaba eliminada (D26), se reactiva con el mismo nombre.

**Cuentas que ya existían con el mismo correo:**
- Firebase usa una sola cuenta por correo, así que la persona entra a la misma cuenta, con los mismos datos y el mismo reto.
- Si la cuenta era con contraseña y no estaba verificada, Firebase le quita la contraseña y desde ahí entra con Google. Así funciona Firebase con los proveedores de confianza.

**Configuración:**
- `app.json`: el plugin `@react-native-google-signin/google-signin`.
- `.env`: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, que también se agrega vacía a `.env.example`.
- `eas.json`: un perfil `development` que genera la APK.

**Pasos a mano de Mateo** (necesitan sus cuentas; quedan escritos en la spec):
1. Activar Google en Firebase → Authentication.
2. `npx eas-cli login`.
3. Crear la build.
4. Copiar la huella SHA-1 de `eas credentials` a la app Android de Firebase (paquete `com.interact2hack.app`).
5. Copiar el Web client ID al `.env`.

### Documentos

- Spec nueva `docs/specs/12-cuenta-google.md`.
- PRD:
  - D3 pasa a «nombre, correo, contraseña y fecha de nacimiento»;
  - D4 dice que Google es solo en la APK de Android.
- AGENTS.md: Google se prueba en la APK, no en Expo Go.

## Fuera de alcance

- Google en iPhone.
- Abrir la app desde el enlace del correo.
- Exigir la verificación en las reglas de Firestore.
- Una edad mínima.

## Lo que queda al constructor

- El texto exacto de las ayudas.
- Cómo se comparte el campo de fecha entre el registro, «Confirma tus datos» y el perfil (por ejemplo, un `CampoFecha` sobre `CampoTexto`).
