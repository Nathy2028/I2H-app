# Auspiciantes en el Inicio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Banner de auspiciantes que rota en el Inicio, página de cada auspiciante con «Visitar sitio web» y campo «Sitio web» en el panel.

**Architecture:** Un módulo de datos (`src/datos/auspiciantes.ts`) con hooks de Firestore y dos funciones puras con autoprueba (`tsx`). Un componente nuevo `BannerAuspiciantes` (ScrollView horizontal con `pagingEnabled` y un temporizador). La página va en la ruta existente `app/persona/[tipo]/[id].tsx`.

**Tech Stack:** Expo SDK 58, React Native 0.88, TypeScript, Firebase Firestore, `tsx` para autopruebas.

**Spec:** `docs/superpowers/specs/2026-12-13-auspiciantes-design.md` (y spec 07 del panel).

## Global Constraints

- Ningún color en hexadecimal ni tamaño suelto fuera de `src/tema/` (AGENTS.md §5).
- Toda área tocable ≥ `toque.minimo` (48) con `accessibilityRole` y `accessibilityLabel`.
- Estados con texto y símbolo (✓, ✕, !, ●), nunca solo color. Textos en español con tuteo, en `src/textos.ts`.
- Nada de librerías de UI. Sin cambios en `firestore.rules` (auspiciantes ya se leen con sesión).
- Campos de Firestore: `auspiciantes` → `nombre`, `logo?`, `descripcion`, `orden`, `url?`.
- `npx tsc --noEmit` limpio antes de cada commit.

## Review Focus

1. URL mal escrita en el panel («cursor.com», «http://…», «javascript:…»): el panel la rechaza; la app nunca abre algo que no sea `https://`.
2. Cero o un auspiciante: sin sección con cero; con uno, no rota ni muestra puntos.
3. Lector de pantalla activo: el banner no se mueve solo y cada página se anuncia con «n de N».
4. La lista cambia en vivo (el admin borra uno) mientras el banner va por el último: el índice no queda fuera de rango.
5. Auspiciante sin logo o sin descripción: se ve el nombre en el recuadro y nada se rompe.

---

### Task 1: Datos, reglas puras y campo «Sitio web» del panel

**Files:**
- Create: `src/datos/auspiciantes.ts`, `src/datos/auspiciantes.prueba.ts`
- Modify: `package.json` (script `prueba:auspiciantes`), `src/admin/SeccionCrud.tsx` (tipo `url`), `src/admin/secciones.ts`, `src/textos.ts`

**Interfaces:**
- Produces: `type Auspiciante = { id; nombre; logo?; descripcion; orden; url? }`; `useAuspiciantes(): { lectura: Lectura<Documento[]>; auspiciantes: Auspiciante[] }` (por `orden`); `useAuspiciante(id): Lectura<…>`; `siguiente(i: number, n: number): number`; `esUrlSitio(v: unknown): v is string`.

- [ ] **Step 1: Write the failing test** `src/datos/auspiciantes.prueba.ts`, estilo `afirmar` como `rutas.prueba.ts`:
  - `siguiente(0, 3) === 1`, `siguiente(2, 3) === 0`, `siguiente(5, 3) === 0` (índice fuera de rango tras borrar), `siguiente(0, 0) === 0`, `siguiente(0, 1) === 0`.
  - `esUrlSitio('https://cursor.com')` y `esUrlSitio('https://www.nttdata.com/ec/es')` verdaderos; falsos: `'cursor.com'`, `'http://cursor.com'`, `'javascript:alert(1)'`, `'https://'`, `''`, `undefined`, `42`, `'https://exa mple.com'`.
- [ ] **Step 2:** `npm run prueba:auspiciantes` → Expected: FAIL (módulo sin esas funciones).
- [ ] **Step 3:** Implementar en `src/datos/auspiciantes.ts`. `esUrlSitio`: string que empieza con `https://`, sin espacios, y `new URL(v)` da `protocol === 'https:'` con `hostname` que contiene un punto. Hooks con `useColeccion('auspiciantes')` / `useDocumento(\`auspiciantes/${id}\`)`.
- [ ] **Step 4:** `npm run prueba:auspiciantes` → Expected: `✓ auspiciantes: N casos`.
- [ ] **Step 5:** Panel: tipo `'url'` en `Campo`; `validar` devuelve `textos.error.url` («Escribe una dirección que empiece con https://, por ejemplo https://cursor.com.») si no pasa `esUrlSitio`; el CampoTexto lo muestra como texto. En `secciones.auspiciantes`, después de Descripción: `{ clave: 'url', etiqueta: 'Sitio web', tipo: 'url', opcional: true, ayuda: 'Opcional. Con https://. En la app aparece el botón «Visitar sitio web».' }`. `npx tsc --noEmit` → limpio.
- [ ] **Step 6: Commit** `feat: datos de auspiciantes y sitio web en el panel`.

### Task 2: Banner en el Inicio

**Files:**
- Create: `src/components/BannerAuspiciantes.tsx`
- Modify: `app/(tabs)/index.tsx`, `src/tema/index.ts` (`medida.rotarAuspiciantesMs: 5000`, `medida.puntoBanner: 8`), `src/textos.ts`

**Interfaces:**
- Consumes: `useAuspiciantes`, `siguiente` (Task 1).
- Produces: `BannerAuspiciantes({ auspiciantes: Auspiciante[]; alElegir: (id: string) => void })`.

- [ ] **Step 1:** Componente: mide su ancho con `onLayout`; `ScrollView horizontal pagingEnabled` con una página por auspiciante (cada una un `Pressable` del ancho medido, `minHeight` ≥ `toque.minimo`, `accessibilityRole="button"`, etiqueta `Auspiciante n de N: Nombre. Descripción. Ver más`). Dentro: recuadro de logo como `TarjetaPersona` (logo o nombre), «AUSPICIANTE», nombre (`texto.tarjeta`), descripción (`texto.nota`, `numberOfLines={2}`), «Ver más ›». Puntos ●/○ debajo solo si N > 1 (`accessible={false}`; el «n de N» va en la etiqueta).
- [ ] **Step 2:** Rotación: `setInterval` cada `medida.rotarAuspiciantesMs` → `scrollTo({ x: siguiente(i, n) * ancho })`, solo si N > 1, sin lector de pantalla (`AccessibilityInfo.isScreenReaderEnabled` + evento `screenReaderChanged`) y sin dedo encima (`onScrollBeginDrag` pausa, `onMomentumScrollEnd` actualiza el índice y reanuda). Índice fuera de rango tras un cambio de lista → `siguiente` lo devuelve a 0.
- [ ] **Step 3:** Inicio: sección «Auspiciantes» después de «Anuncios», con `EstadoPantalla` cargando/error (`textos.cargando.auspiciantes`, `textos.error.auspiciantes`); con lista vacía la sección no aparece. `alElegir` → `router.push({ pathname: '/persona/[tipo]/[id]', params: { tipo: 'auspiciante', id } })`.
- [ ] **Step 4:** `npx tsc --noEmit` → limpio; `npm run prueba:auspiciantes` → verde.
- [ ] **Step 5: Commit** `feat: banner de auspiciantes en el Inicio`.

### Task 3: Página del auspiciante y documentos

**Files:**
- Modify: `app/persona/[tipo]/[id].tsx`, `src/textos.ts`, `docs/specs/07-panel-admin.md`, `DESIGN.md`

**Interfaces:**
- Consumes: `useAuspiciante`, `esUrlSitio` (Task 1).

- [ ] **Step 1:** `tipo === 'auspiciante'` → `PaginaAuspiciante`: `EncabezadoPantalla etiqueta="Auspiciante" titulo={nombre}`; carga/error con `EstadoPantalla` (`textos.error.auspiciante`); logo grande (`medida.logoSplash` de ancho, `resizeMode="contain"`, sobre `fondo` con borde) o el nombre; descripción en `texto.cuerpo`; si `esUrlSitio(url)`, `Boton` primario «Visitar sitio web» (`etiquetaAccesible` «Visitar el sitio web de Nombre») → `Linking.openURL(url)`; si falla, texto «✕ No pudimos abrir el sitio. Inténtalo otra vez.» (`textos.error.abrirSitio`) con `accessibilityLiveRegion`.
- [ ] **Step 2:** `npx tsc --noEmit` → limpio; `npx expo export --platform web` → exporta.
- [ ] **Step 3:** Docs: spec 07, tabla Auspiciantes suma «Sitio web (opcional)», duda 2 suma `url`, nueva duda «Auspiciantes en el Inicio (pedido del equipo; adelanta E6)». DESIGN.md: `BannerAuspiciantes` en componentes; Inicio dice banner de auspiciantes en vez de `TarjetaPersona` de auspiciantes.
- [ ] **Step 4: Commit** `feat: página de auspiciante con su sitio web`.
