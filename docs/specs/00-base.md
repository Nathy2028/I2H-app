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
5. **Splash** (DESIGN.md, sección 4): Nooby (`assets/nooby-pixel.png`) y el logo (`assets/logo-i2h.png`) centrados sobre `colores.fondo`, con la barra de carga de `EstadoPantalla`.
6. **Navegación:** grupo `(auth)` para login y registro, y grupo `(tabs)` con Inicio, Agenda, Retos, Mapa y Nooby. Las pestañas que todavía no tienen spec (por ahora, Mapa) muestran `EstadoPantalla` vacío con el texto «Muy pronto».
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

- [ ] `npx expo start` abre la app en Expo Go sin errores ni advertencias rojas.
- [ ] `npx tsc --noEmit` no da errores.
- [ ] Al abrir la app se ve el splash con Nooby y el logo, y después la pantalla de iniciar sesión (todavía sin funcionar).
- [ ] La barra inferior tiene las 5 pestañas; la activa se ve con ícono lima, texto blanco y punto lima; cada pestaña mide al menos 48 de alto.
- [ ] Ningún archivo fuera de `src/tema/` tiene colores en hexadecimal (revisar con una búsqueda de `#` en `app/` y `src/components/`).
- [ ] Bungee, DM Sans y Press Start 2P se ven en pantalla.
- [ ] `.env` no está en git y existe `.env.example`.

## Fuera de alcance

Pantallas con datos reales (specs 01 a 04), Google Sign-In, notificaciones, panel de admin.

## Dudas

(El agente anota aquí lo que no esté claro.)
