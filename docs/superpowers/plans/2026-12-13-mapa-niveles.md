# Mapa con niveles · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** El mapa del campus muestra los caminos a su nivel (escaleras, rampas, puente en alto), edificios translúcidos, y se elige el destino tocando el plano, sin paso a paso ni leyenda en pantalla.

**Architecture:** `construirGrafo` pasa a leer el esquema de niveles de Mateo (puntos con `altura`/`direccion`/`tipo`, líneas con `altura`, puente = 3) y deja cada nodo con un nivel (interpolado donde no hay marca). Funciones puras nuevas dan la base de cada edificio y el sentido ▲/▼ de cada escalera de la ruta. `Mapa3D` dibuja todo en 3D con esos niveles; la pantalla deja solo el plano, los avisos y una tarjeta.

**Tech Stack:** Expo SDK 58, React Native 0.88, TypeScript, three 0.187 con `@react-three/fiber/native`, autoprueba con `tsx`.

**Spec:** `docs/specs/04-mapa.md` (secciones «Datos», «Pantalla», «Accesibilidad» y criterios, con los cambios del 13-12-2026).

## Global Constraints

- Ningún archivo fuera de `src/tema/` escribe un color en hexadecimal ni un tamaño suelto (AGENTS.md §5).
- Toda área tocable mide al menos `toque.minimo` (48) y tiene `accessibilityRole` y `accessibilityLabel`.
- Estados con texto y símbolo, nunca solo color. Textos en español con tuteo.
- Nada de librerías de UI. La web no carga `expo-gl` (`Mapa3D.web.tsx`).
- Niveles enteros: 0 = entrada principal, −1 abajo, 1 y 2 arriba, 3 solo el puente. `ALTO_NIVEL_M` = 3 m al dibujar.
- Cada tarea termina con `npm run prueba:mapa` y `npx tsc --noEmit` en verde; los archivos con CRLF se editan con la herramienta Edit, no con sed.

## Review Focus

1. **Escalera en zigzag:** los dos extremos de un tramo de gradas quedan a menos de 2 m en planta pero a distinto nivel (bajada del puente al Shakespeare). No deben unirse en un nodo. Prueba en la Tarea 1.
2. **Marca lejos de todo camino** (más de 3 m): no se pega en silencio a cualquier sitio; queda en `grafo.problemas` y la autoprueba con datos reales falla. Prueba en la Tarea 1.
3. **`altura` como texto** (`"-1"`) o basura (`"abc"`): el texto numérico vale; la basura se ignora como si no hubiera marca. Prueba en la Tarea 1.
4. **Marcas que se contradicen en un nodo** (línea con `altura` 1 y un lugar con `altura` 2 en su extremo): manda el punto (marca o lugar) sobre la línea, y la línea sobre el puente. Prueba en la Tarea 1.
5. **Ruta de bajada:** en la vuelta del Shakespeare, la flecha de las gradas dice que bajas. Prueba en la Tarea 2.

---

### Task 1: Red de caminos con niveles

**Files:**
- Modify: `src/datos/campus-caminos.json` (se reemplaza por el archivo de Mateo, `C:\Users\Mateo\.claude\uploads\f63272be-88ab-4d05-bfcd-44bbde5e509b\08423247-uni.geojson`, con el Calderón de la Barca en `altura: 2`; formato con sangría de 1 espacio, como el actual)
- Modify: `src/datos/campus.ts`
- Test: `src/datos/rutas.prueba.ts`

**Interfaces:**
- Produces:
  - `Nodo = LatLng & { id: number; alt: number; fijo: boolean; marca: { tipo: 'escalera' | 'rampa' | null; direccion: number | null } | null; referencia: string | null }`. `alt` es el nivel (ya no es `null`). `fijo` = el nivel vino de una marca, una línea, un lugar o el puente.
  - `Grafo` suma `problemas: string[]` (marcas que no se pudieron ubicar).
  - Constantes: `UNION_M = 0.5` (vértices que se funden), `EXTREMO_M = 3` (un extremo suelto de línea se pega al vértice más cercano de otra línea), `MARCA_M = 3` (distancia máxima de una marca a su camino), `NIVEL_PUENTE = 3`.
  - `revisarDirecciones(g: Grafo): string[]`: una frase por marca cuya `direccion` no se alcanza.
- Se quitan `altInicio`/`altFin`.

- [ ] **Step 1: Reescribir el grafo sintético y escribir las pruebas que fallan**

En `rutas.prueba.ts`:
- El grafo A–E pasa al esquema nuevo: la línea de gradas C→D queda `{ tipo: 'gradas' }`, sin `altInicio`/`altFin`. Se suma la marca `punto({ altura: 0, direccion: 3, tipo: 'escalera' }, 30, 50)`. D y E quedan en 3 por el puente. Las aserciones de pasos (ida «Sube las gradas», vuelta empieza con «Baja las gradas») y los 3 minutos no cambian.
- Casos nuevos, cada uno con su grafo pequeño:
  - **Marca a mitad de tramo:** línea (0,0)–(0,100) y marca `{ altura: 1 }` en (0.5,40). Hay un nodo en (0,40) con `alt === 1` y `fijo`, y la línea queda en 2 tramos.
  - **Marca lejos:** la misma marca en (10,40). `g.problemas.length === 1` y no se crea nodo.
  - **Interpolación:** línea (0,0)–(0,50)–(0,100), `principal` con `altura: 0` en (0,0) y marca `{ altura: 2 }` en (0,100). El nodo (0,50) tiene `Math.abs(alt - 1) < 0.01` y `fijo === false`.
  - **Sin marcas:** una línea suelta sin nada. Todos sus nodos en `alt === 0`.
  - **Línea con altura:** `linea({ altura: 1 }, …)`. Todos sus nodos en 1 y `fijo`.
  - **Texto y basura:** marca `{ altura: '-1' }` da −1; marca `{ altura: 'abc' }` no fija nada (el nodo queda interpolado y `fijo === false`).
  - **Precedencia:** línea `{ altura: 1 }` de (0,0) a (0,20) con `punto({ lugar: 'Shakespeare', altura: 2 }, 0, 20)`. El nodo de entrada queda en 2.
  - **Zigzag:** línea `{ tipo: 'puente' }` (0,0)–(0,30); línea (0,0)–(−10,0)–(1.5,1) con marca `{ altura: 0, direccion: -1, tipo: 'escalera' }` en (−10,0); línea (1.5,1)–(20,1). Quedan 5 nodos (no 4) y hay ruta de (0,30) a (20,1) que pasa por (−10,0).
  - **Extremo suelto a 2 m:** el caso existente «Extremos a 2 m se unen» sigue pasando.
  - **Tipo del cambio de nivel:** línea (0,0)–(0,10)–(0,20)–(0,30), marca `{ altura: 0, direccion: 1, tipo: 'escalera' }` en (0,10) y marca `{ altura: 1 }` en (0,20). El tramo (0,10)–(0,20) es `gradas`; (0,0)–(0,10) y (0,20)–(0,30) siguen `camino`. Con `tipo: 'rampa'` en la primera marca da `rampa`, y sin `tipo` en ninguna también da `rampa`.
  - **Direcciones:** en el caso anterior, `revisarDirecciones` da `[]`. Con `direccion: 2` en la primera marca da 1 frase.
- Datos reales (además de los actuales):
  - `grafo.problemas` vacío y `revisarDirecciones(grafo)` vacío;
  - `grafo.nodos[grafo.entradas['Calderón de la Barca']!].alt === 2` y la entrada del Shakespeare en −1;
  - hay al menos un tramo `gradas` y uno `rampa`;
  - la ruta de la Casa Blanca al Shakespeare dice «Cruza el puente» y tiene un paso que empieza con «Baja las gradas».

- [ ] **Step 2: Correr y ver que falla**

Run: `npm run prueba:mapa`
Expected: FAIL. Falla en el primer caso nuevo, porque `fijo`/`problemas`/`revisarDirecciones` no existen o la marca no corta el tramo.

- [ ] **Step 3: Implementar en `campus.ts`, en este orden**

1. `numero(v)` acepta números y textos numéricos (`Number(v)` finito); lo demás da `null`.
2. **Vértices:** se crean los nodos de todas las líneas fundiendo los que estén a menos de `UNION_M`, y se recuerda qué líneas toca cada nodo.
3. **Extremos sueltos:** un extremo de línea que queda con un solo vecino se reemplaza por el nodo más cercano de **otra** línea a menos de `EXTREMO_M`, si lo hay. Esto se hace antes de crear los tramos. Los vértices intermedios nunca se pegan.
4. **Niveles de línea:** una línea con `altura` fija ese nivel en sus nodos; una línea `puente` sin `altura` fija `NIVEL_PUENTE`.
5. **Tramos:** como hoy. Una línea sin `tipo` es `camino`.
6. **Marcas:** cada `Point` sin `lugar` ni `principal` y con `altura` o `direccion` se proyecta sobre el tramo más cercano.
   - Más lejos que `MARCA_M`: frase en `problemas`.
   - Si la proyección cae a menos de `UNION_M` de un extremo, se usa ese nodo; si no, se parte el tramo en dos (mismo tipo, largos recalculados, `vecinos` actualizado).
   - El nodo toma `alt`, `fijo` y `marca`. Pisa el nivel de la línea.
7. **Lugares y principal:** como hoy (nodo más cercano). Con `altura`, fijan el nivel y pisan la línea. La principal sin `altura` fija 0.
8. **Interpolación:** los nodos no fijos toman el promedio de sus vecinos pesado por `1 / largo`, en iteraciones de Gauss-Seidel hasta que el cambio máximo baje de 0,001 (tope 1000). En un tramo recto eso reparte el nivel en proporción a la distancia. Un componente sin ningún nodo fijo queda en 0.
9. **Tipo del cambio de nivel:** cada tramo `camino` con `|Δalt| > 0.01` se recorre hacia los dos lados por nodos de grado 2 no fijos hasta los nodos fijos de cada punta. Si alguno tiene `marca.tipo === 'escalera'`, el tramo es `gradas`; si dice `rampa`, o ninguno dice nada, es `rampa`.
10. `revisarDirecciones`: por cada nodo con `marca.direccion` distinta de su `alt`, se hace una búsqueda en anchura desde él que se detiene en los nodos fijos. Si ninguno de los alcanzados tiene ese nivel, se agrega la frase «La marca en <lat, lng> dice que lleva al nivel N, pero el camino no llega ahí».

`ponytail:` la interpolación itera en todo el grafo; con menos de 2000 nodos sobra.

- [ ] **Step 4: Correr y ver que pasa**

Run: `npm run prueba:mapa`
Expected: `✓ rutas: N casos`, sin errores. Si falla una validación de datos reales (ruta entre lugares, direcciones), es un dato: anota un `Ruling:` con la marca o el tramo exacto y la frase para Mateo, y no relajes la prueba.

- [ ] **Step 5: Tipos y commit**

Run: `npx tsc --noEmit` → sin salida.

```bash
git add src/datos/campus.ts src/datos/campus-caminos.json src/datos/rutas.prueba.ts
git commit -m "feat: red de caminos con niveles (spec 04)"
```

---

### Task 2: Lógica para dibujar niveles

**Files:**
- Modify: `src/datos/rutas.ts`
- Test: `src/datos/rutas.prueba.ts`

**Interfaces:**
- Consumes: `Nodo.alt`, `Tramo.tipo` (Task 1); `nodoMasCercano`.
- Produces:
  - `flechas(g: Grafo, camino: number[]): { desde: number; hasta: number; sube: boolean }[]`: una por cada grupo seguido de tramos `gradas` o `rampa` en la ruta, con sus nodos de inicio y fin en el sentido de la ruta. `sube` es `alt(hasta) > alt(desde)`.
  - `baseEdificio(e: Edificio, g: Grafo): number`: el nivel del nodo más cercano al centro (promedio de vértices) del primer contorno exterior.

- [ ] **Step 1: Pruebas que fallan**
  - En el grafo A–E: `flechas(g, [A,B,C,D,E])` da `[{ desde: C, hasta: D, sube: true }]` y la ruta al revés da `[{ desde: D, hasta: C, sube: false }]`.
  - Una ruta sin gradas ni rampas da `[]`.
  - `baseEdificio` del Galileo de prueba, en (25,25) y más cerca de B que de C, da `g.nodos[B].alt`.

- [ ] **Step 2:** `npm run prueba:mapa` → FAIL, porque `flechas` no está exportada.
- [ ] **Step 3:** Implementar las dos funciones en `rutas.ts`.
- [ ] **Step 4:** `npm run prueba:mapa` → `✓`; `npx tsc --noEmit` → sin salida.
- [ ] **Step 5: Commit** `feat: flechas de nivel y base de edificios (spec 04)`

---

### Task 3: Plano 3D con niveles

**Files:**
- Modify: `src/components/Mapa3D.tsx`
- Modify: `src/tema/index.ts` (suma `medida.mapaVidrio: 0.25`, la opacidad de los edificios)

**Interfaces:**
- Consumes: `Nodo.alt`, `Tramo.tipo`, `flechas`, `baseEdificio`, `nodoMasCercano`.
- Produces: `Mapa3D` con las mismas props; el alto deja de salir de `medida.mapaAlto` y sale de su propio `onLayout` (ancho y alto), para llenar lo que le dé la pantalla (Task 4).

- [ ] **Step 1: Escena**
  - **Constante y alturas:** `ALTO_NIVEL_M = 3`. La altura en el mundo de un nodo es `alt × ALTO_NIVEL_M`.
  - **Franjas inclinadas:** `franjaGeometria` recibe la altura de cada punta y orienta la caja con un cuaternión desde el eje X hasta el vector 3D a→b.
  - **Red:** se sigue fusionando en una sola malla (`mergeGeometries`), ahora con alturas.
  - **Peldaños:** los tramos `gradas` se fusionan en esa misma malla como peldaños, cajas de 0,5 m de alto cada una, `max(2, round(|Δ| / 0.5))`.
  - **Puente:** los tramos `puente` van en otra malla fusionada (`colores.borde`): tablero, dos barandas a ±1 m del eje y 1 m de alto, y pilares hasta el nivel 0 cada 10 m.
  - **Edificios:** `meshLambertMaterial` con `transparent`, `opacity={medida.mapaVidrio}` y `depthWrite={false}`. Las aristas siguen opacas. El grupo de cada edificio va a la altura `baseEdificio × ALTO_NIVEL_M`, calculada una vez con `useMemo`.
  - **Ruta:** franjas lima a su altura. Por cada flecha, un cono `acento` en el punto medio entre `desde` y `hasta`, 2 m sobre el tramo, con la punta hacia arriba si sube y hacia abajo si baja.
  - **Tu punto:** a la altura del nodo más cercano.
  - **Puntos superpuestos:** cada lugar se proyecta a la altura de su nodo.
  - **Memo:** la escena sigue memorizada (`Escena`); las geometrías fusionadas se liberan al cambiar.
- [ ] **Step 2: Verificar**

Run: `npx tsc --noEmit`. Luego `npx expo export --platform android` y `npx expo export --platform web` en el scratchpad.
Expected: los tres pasan; en el bundle web no aparece `expo-gl`.
- [ ] **Step 3: Commit** `feat: plano 3D con niveles, puente y edificios translúcidos (spec 04)`

---

### Task 4: Pantalla sin paso a paso ni leyenda

**Files:**
- Modify: `app/(tabs)/mapa.tsx`, `src/textos.ts`, `src/tema/index.ts` (quita `medida.mapaAlto`)

**Interfaces:**
- Consumes: `Mapa3D` (Task 3), `pasos`, `minutosAPie`, `avisoPantalla`.

- [ ] **Step 1: Pantalla**
  - **Fuera:** la leyenda (`lugares.map` con `PuntoMapa`) y la lista visible de pasos.
  - **Plano:** `Mapa3D` va dentro de una vista con `flex: 1`.
  - **Debajo del plano**, sin `ScrollView`: los avisos (sin cambios) y la tarjeta.
  - **Tarjeta con lugar elegido:** muestra `${numero}. ${lugar}` y `textos.mapa.aPie(min)`. Es `accessible` con `accessibilityLabel` = lugar, tiempo y los `pasos` unidos con «. ».
  - **Tarjeta sin lugar:** `textos.mapa.tocaUnPunto` = «Toca un punto del mapa para ver cómo llegar.»
  - **Sin ruta:** el `Aviso` de «Sin ruta» sigue igual.
- [ ] **Step 2: Verificar**

Run: `npm run prueba:mapa`, `npx tsc --noEmit` y los dos exports.
Expected: todo pasa; `grep -rn "mapaAlto" src app` sin resultados.
- [ ] **Step 3:** En `docs/specs/04-mapa.md`, marcar con `[x]` solo los criterios comprobados aquí (autoprueba, tsc + web, 48 + etiqueta). Los visuales quedan para Expo Go.
- [ ] **Step 4: Commit** `feat: mapa sin paso a paso ni leyenda (spec 04)`
