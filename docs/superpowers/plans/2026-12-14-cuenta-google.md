# Cuenta verificada, Google y fecha de nacimiento Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Verificación de correo para cuentas nuevas, fecha de nacimiento (registro, «Confirma tus datos», perfil y panel) e inicio de sesión con Google en la APK de Android.

**Architecture:** Reglas puras en `src/datos/cuenta.ts` (fechas, edad, quién debe verificar) con autoprueba `tsx`. Dos pantallas nuevas en la raíz (`verificar-correo`, `completar-perfil`) que la raíz y el layout de pestañas eligen por redirección, como hoy `elegir-reto`. Google con `@react-native-google-signin/google-signin`, cargado solo fuera de Expo Go.

**Tech Stack:** Expo SDK 58, Firebase Auth/Firestore 13, EAS Build, `tsx`.

**Spec:** `docs/superpowers/specs/2026-12-14-cuenta-google-design.md` (y spec 12 que crea la Task 4).

## Global Constraints

- AGENTS.md §5: sin hex ni tamaños sueltos fuera de `src/tema/`; toques ≥ 48 con rol y etiqueta; estados con texto y símbolo; textos con tuteo en `src/textos.ts`; nada de librerías de UI.
- `usuarios/{uid}.nacimiento` es `'AAAA-MM-DD'`. Las reglas de Firestore no cambian (el usuario ya puede escribir su documento).
- `VERIFICAR_DESDE = '2026-12-14T00:00:00-05:00'`.
- Nunca subir `.env`, `google-services.json` ni keystores. `npx tsc --noEmit` limpio antes de cada commit.

## Review Focus

1. Fechas imposibles o raras: 31/02/2005, 29/02/2023, 00/01/2000, futuras, «1/2/2005», año 1899 → rechazadas; 29/02/2024 aceptada.
2. Edad justo antes y en el día del cumpleaños (y nacidos un 29 de febrero).
3. Cuenta vieja sin verificar: entra como hoy; cuenta nueva con Google: nunca ve «Revisa tu correo».
4. Expo Go e iPhone: el botón de Google no aparece y el módulo nativo nunca se importa (la app no se rompe).
5. Cuenta eliminada (D26) que vuelve con Google: se reactiva, no se crea otra.

---

### Task 1: Fechas, registro con fecha y panel

**Files:** Create `src/datos/cuenta.ts`, `src/datos/cuenta.prueba.ts`, `src/components/CampoFecha.tsx`. Modify `package.json` (`prueba:cuenta`), `src/datos/usuario.ts`, `app/(auth)/registro.tsx`, `src/admin/Participantes.tsx`, `src/textos.ts`.

**Interfaces — Produces:**
- `leerFecha(texto: string, hoy: Date): string | null` (DD/MM/AAAA → AAAA-MM-DD).
- `aTextoFecha(iso: string): string` (AAAA-MM-DD → DD/MM/AAAA, para precargar el campo).
- `edad(iso: string, hoy: Date): number`.
- `fechaLarga(iso: string): string` («19 de febrero de 2005»).
- `crearUsuario(uid, nombre, correo, nacimiento?: string)`, `guardarNacimiento(uid, iso)`, `Usuario.nacimiento?: string`.
- `CampoFecha({ etiqueta, valor, alCambiar, error })`: `CampoTexto` tipo numero con ayuda «Día/mes/año, por ejemplo 19/02/2005.» que pone las barras al escribir.

- [ ] **Step 1:** Autoprueba con los casos del Review Focus 1–2 (hoy fijo `new Date(2026, 11, 14)`): `leerFecha('19/02/2005') === '2005-02-19'`, `'29/02/2024'` ok, `'31/02/2005'`, `'29/02/2023'`, `'00/01/2000'`, `'15/12/2026'` (futura), `'01/01/1899'`, `'1/2/2005'`, `''` → null. `edad('2005-12-14', hoy) === 21`, `edad('2005-12-15', hoy) === 20`, `edad('2004-02-29', new Date(2027, 1, 28)) === 22`, `edad('2004-02-29', new Date(2027, 2, 1)) === 23`. `aTextoFecha('2005-02-19') === '19/02/2005'`. `fechaLarga('2005-02-19') === '19 de febrero de 2005'`.
- [ ] **Step 2:** `npm run prueba:cuenta` → FAIL (no existe `./cuenta`).
- [ ] **Step 3:** Implementar `cuenta.ts` (sin Firebase). Fecha real: `new Date(Date.UTC(a, m-1, d))` devuelve el mismo día, mes y año.
- [ ] **Step 4:** `npm run prueba:cuenta` → `✓ cuenta: N casos`.
- [ ] **Step 5:** Registro: `CampoFecha` «Fecha de nacimiento» después de Correo; obligatorio para habilitar «Crear cuenta»; si `leerFecha` da null, error `textos.error.fecha` («Escribe una fecha real, como 19/02/2005.») y no se crea la cuenta. `crearUsuario` guarda `nacimiento`. Reactivar (D26) también guarda la fecha.
- [ ] **Step 6:** Panel Participantes: línea «Nacimiento: 19 de febrero de 2005 · 21 años» o «Nacimiento: —».
- [ ] **Step 7:** `npx tsc --noEmit` limpio. Commit `feat: fecha de nacimiento en el registro y el panel`.

### Task 2: «Confirma tus datos» y fecha en el perfil

**Files:** Create `app/completar-perfil.tsx`. Modify `app/_layout.tsx` (pantalla protegida), `app/(tabs)/_layout.tsx` (redirección), `app/elegir-reto.tsx` si hace falta, `app/perfil.tsx`, `src/textos.ts`.

**Interfaces — Consumes:** Task 1.

- [ ] **Step 1:** `completar-perfil`: `EncabezadoPantalla` etiqueta «Paso 1 de 2» título «Confirma tus datos»; nota «Así te verá la organización. Puedes cambiar tu nombre después en tu perfil.»; `CampoTexto` Nombre (precargado con `usuario.nombre`), `CampoFecha`; un `Boton` primario «Continuar» que guarda `nombre` y `nacimiento` (errores `nombreVacio` y `fecha`) y lleva a `/elegir-reto` o a `/`; sin volver atrás (`gestureEnabled: false`). Botón texto «Cerrar sesión».
- [ ] **Step 2:** `(tabs)/_layout.tsx`: antes de la redirección del reto, `if (usuario && !usuario.nacimiento) return <Redirect href="/completar-perfil" />`. Si el usuario ve «Paso 1 de 2» aquí, `elegir-reto` pasa a decir «Paso 2 de 2» (ya lo dice).
- [ ] **Step 3:** Perfil: `CampoFecha` «Fecha de nacimiento» bajo Nombre, precargado con `aTextoFecha`; se guarda con «Guardar cambios» si cambió.
- [ ] **Step 4:** `npx tsc --noEmit` limpio; `npm run prueba:cuenta` verde. Commit `feat: confirma tus datos y fecha en el perfil`.

### Task 3: Verificación de correo

**Files:** Create `app/verificar-correo.tsx`. Modify `src/datos/cuenta.ts` (+prueba), `src/servicios/firebase.ts`, `app/_layout.tsx`, `app/(auth)/registro.tsx`, `src/textos.ts`.

**Interfaces — Produces:** `necesitaVerificar(u: { emailVerified: boolean; creado?: string; proveedores: string[] }): boolean`.

- [ ] **Step 1:** Prueba: cuenta `password` sin verificar creada el 14/12/2026 → true; creada el 13/12/2026 → false; verificada → false; solo `google.com` → false; `creado` ausente → false.
- [ ] **Step 2:** `npm run prueba:cuenta` → FAIL. **Step 3:** implementar. **Step 4:** verde.
- [ ] **Step 5:** `auth.languageCode = 'es'`. Registro: `sendEmailVerification(user)` tras crear el usuario (si falla, la pantalla de verificación permite reenviar).
- [ ] **Step 6:** Raíz: `onIdTokenChanged` en lugar de `onAuthStateChanged`; con `necesitaVerificar`, solo la pantalla protegida `verificar-correo`; si no, lo de siempre.
- [ ] **Step 7:** Pantalla «Revisa tu correo» según el diseño: «Ya lo verifiqué» (`reload` + `getIdToken(true)`; si sigue sin verificar, «! Todavía no está verificado. Toca el enlace del correo.»), «Reenviar correo» (60 s de espera; «✓ Te enviamos otro correo.»; `auth/too-many-requests` → «✕ Demasiados intentos. Espera unos minutos.»), «Cerrar sesión»; al volver a primer plano (`AppState` → active) recarga sola.
- [ ] **Step 8:** `npx tsc --noEmit` limpio. Commit `feat: verificación de correo para cuentas nuevas`.

### Task 4: Google en la APK de Android y documentos

**Files:** Create `src/datos/google.ts`, `src/components/BotonGoogle.tsx`, `docs/specs/12-cuenta-google.md`. Modify `package.json` (`npx expo install @react-native-google-signin/google-signin expo-dev-client`), `app.json` (plugin), `eas.json` (perfil `development` APK con `developmentClient`), `.env.example`, `app/(auth)/login.tsx`, `app/(auth)/registro.tsx`, `src/textos.ts`, `docs/prd/interact2hack.md` (D3, D4), `AGENTS.md` (§3 y §8).

**Interfaces — Produces:** `googleDisponible: boolean` (Android, no web, no Expo Go, con `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`); `entrarConGoogle(): Promise<'listo' | 'cancelado'>`.

- [ ] **Step 1:** `google.ts`: `require` perezoso del módulo dentro de `entrarConGoogle`; `GoogleSignin.configure({ webClientId })`, `hasPlayServices`, `signIn` (cancelado → `'cancelado'`), `GoogleAuthProvider.credential(idToken)`, `signInWithCredential`. Con `setRevisandoCuenta(true)`: sin documento → `crearUsuario(uid, displayName, email)` (sin fecha, así aparece «Confirma tus datos»); inactiva → `reactivarCuenta(uid, nombre actual)`.
- [ ] **Step 2:** `BotonGoogle`: `Boton` secundario «Continuar con Google» (`etiquetaAccesible` igual); no se dibuja si `!googleDisponible`; muestra el error con `mensajeError` (añadir códigos de Google: sin Play Services, `auth/account-exists-with-different-credential`).
- [ ] **Step 3:** Login y registro: separador «o» y `BotonGoogle`.
- [ ] **Step 4:** Config: plugin en `app.json`, perfil `development` en `eas.json`, `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=` en `.env.example`.
- [ ] **Step 5:** Docs: spec 12 (qué hace, pasos de configuración, criterios con su verificación, dudas con las rulings); PRD D3 y D4; AGENTS.md.
- [ ] **Step 6:** `npx tsc --noEmit` limpio; `npx expo export --platform android` y `--platform web` exportan. Commit `feat: spec 12 cuenta verificada, Google y fecha de nacimiento`.

### Task 5: Configuración de Firebase y la APK (fuera del código)

- [ ] **Step 1:** `firebase apps:create android --package-name com.interact2hack.app` en `interact2hack-2027`.
- [ ] **Step 2:** Activar el proveedor Google en Firebase Authentication (consola; lo hace Mateo o con la extensión de Chrome).
- [ ] **Step 3:** `eas build -p android --profile development`; SHA-1 del keystore de EAS → `firebase apps:android:sha:create`.
- [ ] **Step 4:** Web client ID (de `firebase apps:sdkconfig android`, `oauth_client` tipo 3) → `.env` local de Mateo.
- [ ] **Step 5:** Verificar: la APK abre, «Continuar con Google» entra y pide «Confirma tus datos».
