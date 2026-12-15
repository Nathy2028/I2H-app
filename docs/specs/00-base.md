# Spec 00 · Base de la app

- **Épica:** E0 · Base de la app (H0.1, H0.2, H0.3)
- **Entrega:** Avance 3
- **Lee antes:** `AGENTS.md`, `DESIGN.md` (secciones 2, 3 y 4)

## Objetivo

Dejar listo el proyecto Expo con el tema de DESIGN.md, los componentes base, la navegación, el splash y la conexión a Firebase, para que las demás specs solo agreguen pantallas.

## Qué se construye

1. **Proyecto Expo** con TypeScript y Expo Router en la raíz del repositorio (sin borrar `docs/`, `DESIGN.md`, `AGENTS.md` ni `README.md`).
2. **`src/tema/index.ts`** con exactamente los tokens de DESIGN.md, sección 2: `colores`, `espacio`, `radio`, `texto` y `toque`. Los valores se copian de la tabla; no se inventan otros.
3. **Fuentes** Bungee, DM Sans (400, 600, 700) y Press Start 2P cargadas con `expo-font`. El splash se mantiene hasta que cargan.
4. **Componentes** de DESIGN.md, sección 3, que usan las specs 01 a 04: `Boton`, `CampoTexto`, `BarraPestanas` (como `tabBar` de Expo Router), `EncabezadoPantalla`, `Pastilla`, `TarjetaActividad`, `TarjetaReto`, `PuntoMapa` y `EstadoPantalla`. Cada uno con las props, estados y reglas de accesibilidad de DESIGN.md.
5. **Splash** (DESIGN.md, sección 4): Nooby y el logo (`assets/logo-i2h.png`) centrados sobre `colores.fondo`, con la barra de carga de `EstadoPantalla`. Nooby es el splash art del equipo (`assets/nooby/nooby-splash.png` y `nooby-splash.json`) pestañeando, con el componente `NoobySplash` (ver Dudas, 3 y 6).
6. **Navegación:** grupo `(auth)` para login y registro, y grupo `(tabs)` con Inicio, Agenda, Retos, Mapa y Nooby. Al principio, las pestañas sin spec mostraban `EstadoPantalla` vacío con «Muy pronto» (duda 1); hoy las 5 tienen su pantalla (Mapa con la spec 04 y Nooby con la 06).
7. **Firebase** en `src/servicios/firebase.ts`: Auth con sesión que se mantiene al cerrar la app, y Firestore. La configuración se lee de variables `EXPO_PUBLIC_FIREBASE_*` en `.env`. Crear `.env.example` sin valores y agregar `.env` al `.gitignore`.
8. **`src/textos.ts`** con los mensajes de vacío y error de DESIGN.md, sección 6.

## Modelo de datos en Firestore (para todas las specs)

| Colección / documento | Campos | Quién escribe | Quién lee |
| --- | --- | --- | --- |
| `usuarios/{uid}` | `nombre`, `correo`, `activo` (bool), `mentoriasHabilitadas` (bool), `creado`, `nooby` (spec 06) | El propio usuario | El propio usuario |
| `retos/{id}` | `categoria`, `nombre`, `descripcionGeneral`, `orden` | Admin | Usuarios con sesión |
| `retosDetalles/{id}` | `detalles` (mismo id que el reto) | Admin | Usuarios con sesión, **solo si** `config/evento.detallesRetosVisibles == true` |
| `config/evento` | `detallesRetosVisibles` (bool) | Admin | Usuarios con sesión |
| `agenda/{id}` | `dia` (`'vie' \| 'sab' \| 'dom'`), `hora` (`'09:00'`), `actividad`, `lugar` (uno de los 5 lugares) | Admin | Usuarios con sesión |
| `anuncios/{id}` | `titulo`, `mensaje`, `creado` | Admin | Usuarios con sesión |
| `jueces/{id}`, `mentores/{id}`, `auspiciantes/{id}` | Ver spec 07 | Admin | Usuarios con sesión |
| `privado/mentorias` | `clave` | Admin | Solo admin |
| `admins/{uid}` | (vacío) | Nadie: se crea a mano en la consola | Solo admin |

«Admin» es la cuenta cuyo uid está en `admins/{uid}`, y escribe desde el panel web (spec 07). Mientras el panel no exista, los datos de prueba se cargan en la consola de Firebase, que no pasa por las reglas.

Los detalles de los retos van en una colección aparte para que las reglas de seguridad impidan leerlos antes de tiempo (D24). La app móvil no escribe en ninguna colección salvo `usuarios/{su uid}`.

Crear `firestore.rules` con estas reglas, y un archivo `docs/specs/datos-de-prueba.md` con los datos de prueba que hay que cargar a mano en la consola de Firebase para el Avance 3.

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] `npx expo start` abre la app en Expo Go sin errores ni advertencias rojas. | Comprobado en Expo Go: sin pantalla roja ni avisos. |
| [x] `npx tsc --noEmit` no da errores. | Terminal: `npx tsc --noEmit`. |
| [x] Al abrir la app se ve el splash con Nooby y el logo, y después la pantalla de iniciar sesión (todavía sin funcionar). | Comprobado en Expo Go: se ve el splash con Nooby y el logo. Sin sesión sigue el inicio de sesión, que ya funciona (spec 01); con la sesión guardada pasa directo a la app. |
| [x] La barra inferior tiene las 5 pestañas; la activa se ve con ícono lima, texto blanco y punto lima; cada pestaña mide al menos 48 de alto. | Comprobado en Expo Go. |
| [x] Ningún archivo fuera de `src/tema/` tiene colores en hexadecimal (revisar con una búsqueda de `#` en `app/` y `src/components/`). | El único `#` es `url(#brillo)` en `app/_layout.tsx`: la referencia al degradado SVG del splash, no un color. `app.json` lleva `#050307` porque la configuración nativa no puede importar el tema. |
| [x] Bungee, DM Sans y Press Start 2P se ven en pantalla. | Comprobado en Expo Go. |
| [x] `.env` no está en git y existe `.env.example`. | `git ls-files` ya no lista `.env` ni `.expo/` (sacados el 14 de diciembre de 2026 con `git rm --cached`; seguían rastreados desde el commit `689c571d`). Copias anteriores siguen en el historial; no se reescribió para no romper los clones del equipo. |
| [x] El Nooby del splash sale de `nooby-splash.png` con PixelArt (sin `Image` ni suavizado), a escala entera 3 (`medida.pixelSplash`) y recortado al dibujo (x 21–58, y 2–62), que es lo que se centra. | `node scripts/pixel-art.cjs` comprueba que los 5 cuadros vuelven a pintar exactamente el PNG y que el dibujo cabe justo en el recorte; `npx tsc --noEmit` sin errores. |
| [x] Los cuadros cambian con la `duration` de `nooby-splash.json` (2000 ms el 0 y 100 ms del 1 al 4), en bucle, y con «reducir movimiento» se ve el cuadro 0 quieto. | Revisado en el código: `useCuadroSplash` en `src/components/cuadroSplash.ts` y `useReducirMovimiento`. |
| [x] El splash cabe en una pantalla pequeña con Nooby a escala 3. | Calculado: Nooby 183 + 24 + logo 100 + 24 + barra de carga ~28 = ~359 de alto y 200 de ancho, menos que 320 × 568. |
| [x] En el teléfono, Nooby se ve nítido y pestañea cada 2 s. | Comprobado en Expo Go, en el splash y en la pestaña Nooby. |

## Fuera de alcance

Pantallas con datos reales (specs 01 a 04), Google Sign-In, notificaciones, panel de admin.

## Dudas

Resueltas con el equipo el 1 de diciembre de 2026. La regla fue: ante la duda, seguir el brand board (`docs/diseno/brand-board.html`).

1. **Pestañas.** El equipo pidió armar ya Inicio, Agenda y Retos como en el brand board, y dejar con «Muy pronto» solo Mapa y Nooby. Por eso esta entrega incluye las pantallas de las specs 05 (Inicio, versión simple), 03 (Agenda) y 02 (Retos y detalle del reto), que leen de Firestore. Sus criterios se marcan en sus propias specs, cuando haya datos de prueba cargados.
2. **Acceso.** Sin sesión no se ve ninguna pestaña (D2), así que iniciar sesión, crear cuenta, recuperar contraseña y un perfil mínimo con «Cerrar sesión» ya funcionan, como dice la spec 01. Falta lo que la spec 01 marca aparte: el aviso de cuenta desactivada (`activo: false`) y Google (hecho en la spec 12).
3. **Splash.** Como en el brand board: Nooby (desde el 12 de diciembre de 2026, el splash art del equipo pestañeando a escala 3: 114 × 183), logo (200), barra de carga con «CARGANDO…» y brillo morado radial (degradado SVG de `primario` a transparente, la «profundidad» que pide el brand board en lugar de sombras). Se muestra al menos 1,2 s (`SPLASH_MINIMO_MS`) para que no parpadee.
4. **Medidas fuera de la escala.** Los bordes (2 y 3), los íconos (22, trazo 2,4), la etiqueta de `CampoTexto` (13), el tope de 1,3× de Bungee y los tamaños de Nooby y del logo salen del brand board y de DESIGN.md, pero no están en la tabla de tokens. Para no escribir tamaños sueltos fuera de `src/tema/`, el tema exporta además `medida`, `escalaMaximaBungee` y `texto.etiquetaCampo`. Lo que coincide con la escala usa su token (punto del mapa 32 = `espacio.xxl`, borde superior del reto 4 = `espacio.xs`).
5. **Flecha de volver.** El brand board la pone a la derecha del título, en el mismo lugar que el botón de perfil. Se hizo así.
6. **Nooby sin suavizado.** React Native no tiene escalado por vecino más cercano en `Image`, así que Nooby se dibuja con `PixelArt` (`src/components/PixelArt.tsx`): `scripts/pixel-art.cjs` pasa cada PNG a rectángulos en `assets/nooby/pixeles.json`. Así se dibujan el Nooby de los estados vacíos (`nooby-pixel.png`) y, desde el 12 de diciembre de 2026, el del splash: el splash art del equipo (`assets/nooby/nooby-splash.png`, sheet de Aseprite de 5 cuadros de 80 × 64), recortado al dibujo (x 21–58, y 2–62) y a escala 3 (cada píxel del original mide 3 puntos). Pestañea con las duraciones del JSON (2000 ms el cuadro 0 y 100 ms los otros cuatro), en bucle; con «reducir movimiento», el cuadro 0 quieto. Lo dibuja `src/components/NoobySplash.tsx`; en la web (carga del panel, spec 07), `NoobySplash.web.tsx` con CSS `image-rendering: pixelated`.
7. **Componentes extra.** `Pantalla` (fondo, área segura y margen de 16 que comparten todas) e `Iconos` (los SVG de línea del brand board) no están en DESIGN.md; se crearon para no repetir estilos en cada pantalla.
8. **Reglas de Firestore.** `usuarios/{uid}` no se puede borrar desde la app (D26). `admins/{uid}` solo la lee el admin. Para publicarlas: `npx firebase-tools deploy --only firestore:rules` (proyecto `i2happ` en `.firebaserc`).
