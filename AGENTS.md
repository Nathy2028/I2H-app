# AGENTS.md · App Interact2Hack 2027

Instrucciones para el agente (Claude Code) que construye la app. Léelas completas antes de tocar código.

## 1. Qué es este proyecto

App móvil informativa del hackatón Interact2Hack 2027 (19–21 de febrero de 2027, campus de la USFQ). Cualquier persona crea una cuenta y ve los retos, la agenda, el mapa, los anuncios y las páginas de jueces, mentores y auspiciantes, y cuida a Nooby. El mismo proyecto Expo, abierto en el navegador, es el panel de admin para añadir y editar ese contenido (spec 07). Los participantes usan solo la app; la web es solo para la cuenta de admin.

## 2. Fuentes de verdad (en este orden)

1. `docs/specs/` — la spec que estás implementando. Trabaja **una spec a la vez**.
2. `docs/prd/interact2hack.md` — qué se construye y sus reglas (decisiones D1, D2…).
3. `DESIGN.md` — cómo se ve: tokens, componentes, pantallas, accesibilidad.
4. `docs/historias/epicas.md` — épicas e historias con criterios de aceptación.
5. `docs/cliente/respuestas.md` — de dónde sale cada decisión.

Si algo no está en estos documentos, **no lo inventes**: pregunta, o usa la opción más simple y anótala en la sección «Dudas» de la spec.

## 3. Stack (restricción del curso)

- React Native con **Expo** (Expo Router para la navegación) y TypeScript.
- **Firebase**: Authentication (correo y contraseña con verificación del correo; Google con `@react-native-google-signin/google-signin`, spec 12) y Cloud Firestore.
- Fuentes con `expo-font` y los paquetes `@expo-google-fonts/bungee`, `@expo-google-fonts/dm-sans` y `@expo-google-fonts/press-start-2p`.
- Se prueba con Expo Go en Android e iOS. Iniciar sesión con Google solo funciona en la APK de Android (`npx eas-cli build -p android --profile development`); en Expo Go su botón no aparece.
- Mapa (spec 04): `three` con `@react-three/fiber/native` sobre `expo-gl`, y `expo-location` para el GPS. En la web el mapa no se carga (`Mapa3D.web.tsx`).
- Nada de librerías de UI (ni de componentes ni de íconos con estilos propios). Los íconos son SVG de línea (`react-native-svg`) o caracteres de texto.

## 4. Estructura del código

```
app/                         Pantallas (Expo Router)
  (auth)/login.tsx
  (auth)/registro.tsx
  (auth)/recuperar.tsx
  (tabs)/_layout.tsx         Barra de pestañas: Inicio, Agenda, Retos, Mapa, Nooby
  (tabs)/index.tsx           Inicio
  (tabs)/agenda.tsx
  (tabs)/retos/index.tsx
  (tabs)/retos/[id].tsx
  (tabs)/mapa.tsx
  (tabs)/nooby.tsx
  anuncios.tsx
  perfil.tsx
  persona/[tipo]/[id].tsx    Página de juez, mentor o auspiciante
  (admin)/panel.tsx          Panel de admin (solo en la web y solo para admins/{uid})
  _layout.tsx                Carga fuentes, revisa la sesión y decide si mostrar (auth), (tabs) o, en la web, (admin)
src/
  tema/index.ts              Tokens de DESIGN.md: colores, espacio, radio, texto, toque
  components/                Componentes de DESIGN.md, sección 3
  servicios/firebase.ts      Inicialización de Firebase (Auth con sesión persistente y Firestore)
  datos/                     Funciones y hooks para leer y escribir en Firestore; también los datos fijos del campus (campus.ts, lugares.ts)
  textos.ts                  Mensajes de vacío y error (DESIGN.md, sección 6)
  admin/                     Formularios y listas del panel de admin (spec 07)
assets/
  logo-i2h.png               Copia de docs/diseno/marca/logo-i2h.png
  nooby-pixel.png            Copia de docs/diseno/nooby-equipo/nooby-pixel.png
firestore.rules              Reglas de seguridad de Firestore (app y panel)
```

## 5. Reglas de diseño (resumen de DESIGN.md)

- **Ningún archivo fuera de `src/tema/` escribe un color en hexadecimal ni un tamaño suelto.** Todo sale de `colores`, `espacio`, `radio`, `texto` y `toque`.
- Fondo `colores.fondo` en todas las pantallas. Solo modo oscuro.
- Esquinas rectas (`radio.ninguno`), salvo avatares, puntos del mapa, botones de Nooby e indicadores (`radio.circulo`).
- Un solo botón primario por pantalla y un solo dato en lima (`colores.acento`).
- Toda área tocable mide al menos `toque.minimo` (48) y tiene `accessibilityRole` y `accessibilityLabel`.
- Los estados se dicen con texto y símbolo (✓, ✕, !, ●), nunca solo con color.
- Reutiliza los componentes de `src/components/`. No crees un `Pressable` con estilos nuevos en cada pantalla.
- Toda pantalla que carga datos usa `EstadoPantalla` para carga, vacío y error.
- Nooby: `assets/nooby-pixel.png`, sin modificarlo; se escala sin suavizado.
- Textos en español, con tuteo, como en DESIGN.md, sección 6.

## 6. Reglas de producto (no romper)

- Sin sesión no se ve nada: la app muestra login o registro (D2).
- El registro pide nombre, correo, contraseña y fecha de nacimiento (D3, spec 12).
- Los usuarios no ven perfiles de otros usuarios (D6).
- Los detalles de un reto no se pueden leer hasta que el admin los activa (D24). Esto se protege con las reglas de seguridad de Firestore, no solo ocultándolo en pantalla.
- Eliminar la cuenta la desactiva (`activo: false`), no la borra (D26).
- La app móvil no tiene opciones de admin (D16). Todo lo de admin vive en la versión web (`app/(admin)/` y `src/admin/`) y solo funciona para la cuenta que está en `admins/{uid}` (D25). En la web no se crean cuentas y cualquier otra cuenta se rechaza.
- Nadie fuera del admin lee `privado/mentorias`.

## 7. Cómo trabajar

1. Lee la spec completa y los documentos que cita.
2. Muestra un plan corto (archivos que vas a crear o cambiar) y espera el visto bueno.
3. Implementa solo lo que pide la spec. Lo que esté en «Fuera de alcance» no se toca.
4. Comprueba cada criterio de aceptación de la spec y márcalo con `[x]` en el archivo de la spec.
5. Haz un commit por spec con el mensaje `feat: <nombre de la spec>` (por ejemplo, `feat: spec 02 retos`).
6. Nunca subas claves ni archivos `.env`. La configuración de Firebase va en variables `EXPO_PUBLIC_FIREBASE_*` dentro de `.env`, que está en `.gitignore`; deja un `.env.example` sin valores.

## 8. Comandos

```bash
npm install
npx expo start --go     # abre el QR para Expo Go (sin --go abre el modo de la APK de desarrollo)
npx expo start          # con la APK de desarrollo instalada (Google, spec 12)
npx tsc --noEmit        # revisa tipos antes de cada commit

npx expo start --web    # panel de admin en el navegador (o tecla w en expo start)
npx firebase-tools deploy --only firestore:rules   # publica las reglas
```
