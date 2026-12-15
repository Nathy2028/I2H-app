# Spec 04 · Mapa 3D con «Cómo llegar»

- **Épica:** E4 · Mapa (H4.1, H4.2) y E3 · Agenda (H3.3)
- **Entrega:** final (acordado con el cliente, A26)
- **Lee antes:** PRD D11 y S12; DESIGN.md, componente `PuntoMapa` y pantalla «Mapa»; referencia 2 del brief (plano isométrico); las skills de three.js (`threejs-react-three-fiber`, `threejs-fundamentals`, `threejs-geometry`, `threejs-interaction`, `threejs-performance`).

## Por qué

La USFQ es un laberinto: el campus está en pendiente, con gradas, rampas y un puente sobre la avenida hasta el Paseo San Francisco, donde está el Shakespeare. El cliente pidió que el mapa sea claro (T1, P24) y hecho por el equipo (P12). Un plano plano con 5 puntos dice *dónde* está cada lugar, pero no *cómo* llegar desde donde estás parado. Por eso el mapa pasa a ser un mini Google Maps del campus: un plano propio en 3D, tu ubicación por GPS y una ruta a pie que dice cuándo subir, bajar o cruzar el puente (S12, decisión del equipo).

## Objetivos

- Ver el campus en 3D, con los edificios en bloques al estilo de la referencia 2 del brief, y los 5 lugares del evento numerados.
- Ver dónde estás tú (punto de GPS) sobre ese plano.
- Elegir un lugar y ver la ruta a pie desde donde estás, dibujada en el plano y escrita como pasos: «Sube las gradas junto al Galileo», «Cruza el puente», «Llegaste al Shakespeare».
- Abrir el mapa desde «Cómo llegar» en la agenda con ese lugar ya elegido y la ruta calculada.

## No objetivos

- Pisos dentro de un edificio (plantas, ascensores). La ruta termina en la entrada del lugar.
- Lugares editables desde el panel. Los 5 lugares son fijos (D11); el admin ya elige el lugar de cada actividad y de cada mentor en sus formularios, y eso no cambia.
- Navegación por voz, ubicación en segundo plano, brújula o funcionamiento sin conexión (P14).
- El mapa en el panel web de admin.

## Antiobjetivos (fracasa aunque funcione)

- Que se vea bonito pero no se entienda de pie y de noche: el plano no puede ser más difícil de leer que el mapa ilustrado de la USFQ.
- Que el punto del usuario aparezca en otro edificio porque el plano no está en coordenadas reales.
- Que el mapa sea lento o se trabe en un teléfono de gama media.
- Que solo funcione con GPS: sin permiso o lejos del campus, la ruta igual se ve.
- Que rompa el build web del panel (Vercel exporta la web con `expo export --platform web`).

## Enfoques considerados

| Enfoque | Qué gana | Qué pierde |
| --- | --- | --- |
| A. Modelo 3D de TopoExport / OpenStreetMap cargado como GLB | Ya está en coordenadas reales y trae terreno | No se sabe qué tan completo está el campus; archivo pesado; hay que reteñirlo para DESIGN.md |
| **B. Edificios en bloques hechos en código con React Three Fiber (elegido)** | Liviano, con la identidad de la app, en coordenadas reales y editable como datos; cumple «plano propio» (P12) | Hay que calcar a mano unos 15–20 edificios y la red de caminos (unas horas) |
| C. Plano 2D con `react-native-svg` (ya instalado) | Lo más barato y legible | Pierde el 3D que pidió el equipo |

Se eligió **B**. Las siluetas de los edificios se toman una sola vez de OpenStreetMap (ver Datos) y se dibujan con el estilo de la app; TopoExport y la vista satelital se usan solo como **referencia** para las alturas del terreno y los caminos. No se carga ningún modelo 3D externo.

## Stack nuevo

Se instalan con `npx expo install` para que coincidan con el SDK 58:

- `three` y `@types/three`
- `@react-three/fiber` 9.x, importado desde `@react-three/fiber/native` (acepta React 19.3 y React Native 0.88; el paquete `@react-three/native` de la v10 aún no está publicado)
- `expo-gl` (Canvas de WebGL en Expo Go) y `expo-file-system` (peer de fiber; `expo-asset` ya está)
- `expo-location` (GPS en primer plano), con su plugin en `app.json` y el texto del permiso en español

No se usa `drei` salvo que la prueba técnica muestre que una pieza concreta funciona en Expo Go. Ninguna de estas es una librería de UI (AGENTS.md, sección 3).

## Datos · `src/datos/campus.ts` (fijos, en código)

`campus.ts` lee y tipa los dos GeoJSON de abajo (edificios y caminos) y suma las constantes. Todo en latitud/longitud reales (WGS84) y altura en metros sobre el nivel del mar. El componente los convierte a metros locales con una proyección equirectangular alrededor de un origen del campus (precisión de centímetros a esta escala).

- `origen`: `{ lat, lng, alt }` del centro del campus.
- `edificios`: `{ id, nombre, contorno: [lat, lng][], alturaBase, alturaTecho }`. Unos 15–20, los que dan contexto a las rutas: los 5 del evento más los de referencia (Galileo, Newton, Einstein, Espejo/Hall principal, Miguel de Santiago, Cicerón/Biblioteca, el puente, el Paseo San Francisco…).
  - **Fuente:** OpenStreetMap ya tiene el campus (revisado el 13-12-2026): 212 edificios, 128 con pisos o altura, y con nombre Casa Blanca, Darwin (Salón Azul), Galileo, Newton, Einstein, Eugenio Espejo, Hall Principal, Cicerón, Hayek, Miguel de Santiago, Maxwell y Paseo San Francisco, entre otros. Se exportan **una sola vez** (Overpass Turbo → GeoJSON) a `src/datos/campus-edificios.json`, solo los edificios elegidos; la altura sale de `height` o de `building:levels` × 3,5 m. La app no consulta OpenStreetMap en vivo.
  - Faltan por nombre Da Vinci, Calderón de la Barca y Shakespeare: se identifican en el contorno sin nombre que corresponda (Shakespeare está dentro del complejo Hayek / Paseo San Francisco) o se dibujan en geojson.io sobre la capa satelital.
  - Licencia ODbL: la pantalla muestra «© OpenStreetMap» en `texto.nota`, pequeño, en una esquina del plano.
  - El mapa ilustrado de la USFQ sirve para reconocer los edificios, no para medir (está deformado).
- **Red de caminos:** OpenStreetMap solo tiene 31 senderos, ninguno con altura, así que la red se dibuja en geojson.io (capa satelital), partiendo de esos senderos, y se guarda en `src/datos/campus-caminos.json`.
- **Niveles (cambio del 13-12-2026, decisión del equipo):** OpenStreetMap no trae alturas ni pendientes y el relieve satelital (30 m) no sabe dónde hay gradas, así que el equipo marca los cambios de nivel a mano, caminando el campus. Se usan **niveles enteros**, no metros: el nivel 0 es el de la entrada principal; −1 queda por debajo; 1 y 2 por encima; 3 es solo el puente. Para dibujar, cada nivel mide `ALTO_NIVEL_M` = 3 m (constante, se ajusta a ojo). Cómo se marca en geojson.io:
  - **Punto** con `altura` (nivel en ese sitio), `direccion` (nivel al que llegas al pasar por ese punto: dice si sube o baja) y, si es el caso, `tipo` = `escalera` o `rampa`. Se pone sobre el camino; el camino se corta justo ahí (a menos de `UNION_M` del trazo).
  - **Línea** con `altura`: toda la línea queda en ese nivel. Línea con `tipo: puente`: nivel 3. Línea sin `tipo`: camino normal.
  - **Lugar** (`lugar`) o **entrada principal** con `altura`: ese nivel en su nodo (la entrada principal es 0).
  - Entre dos nodos con nivel conocido, el nivel se reparte en proporción a la distancia a lo largo del camino; lo que no tiene ninguna marca queda en 0. Un tramo que cambia de nivel hacia donde apunta la `direccion` de una marca de sus extremos es lo que la marca dice (escalera o rampa), sea cual sea su pendiente. Sin marca que apunte hacia él, es rampa si tiene más de 8 % de pendiente (`PENDIENTE_RAMPA`, el máximo de una rampa accesible), y si no, es caminar, aunque se dibuje en subida. Las líneas con `altura` mandan sobre el nivel del puente, venga en el orden que venga en el archivo.
  - La autoprueba revisa que, desde cada punto, el camino llegue al nivel de su `direccion`: así se detecta una marca equivocada.
- `nodos`: `{ id, lat, lng, alt, referencia? }`. Puntos de la red de caminos: cruces, cada marca de nivel, cada extremo del puente y la **entrada** de cada lugar. `alt` es el nivel. `referencia` es el nombre que se usa en los pasos («junto al Galileo»).
- `tramos`: `{ desde, hasta, tipo }` con `tipo` = `'camino' | 'gradas' | 'rampa' | 'puente'`. Son bidireccionales; el sentido (sube/baja) sale de la diferencia de `alt`.
- `entradaPrincipal`: id del nodo desde el que sale la ruta cuando no hay GPS útil.

`src/datos/lugares.ts` sigue exportando `lugares` con los 5 nombres tal cual (los usan la agenda y los formularios del panel) y suma, por lugar, su número, su `nodo` de entrada y su `edificio`.

## Lógica (funciones puras, sin React)

- `ruta(desde, hasta)`: Dijkstra sobre `nodos`/`tramos`, con el largo real del tramo como costo. Devuelve la lista de nodos o `null`.
- `nodoMasCercano(lat, lng)`: el nodo más cercano y su distancia en metros.
- `pasos(ruta)`: agrupa tramos seguidos del mismo tipo y los vuelve frases en tuteo: «Camina 40 m hasta el Galileo», «Sube las gradas junto al Galileo», «Baja la rampa», «Cruza el puente», «Gira a la izquierda en…», «Llegaste al Shakespeare». Subir o bajar sale de `alt`; izquierda o derecha, del ángulo entre tramos (umbral a criterio del constructor, unos 35°).
- Una autoprueba ejecutable (`assert`) que valide: que hay ruta entre cada par de los 5 lugares, que el Shakespeare se alcanza por el puente, que el grafo no tiene nodos sueltos y que un tramo de gradas con `alt` creciente produce «Sube».

## Ubicación · GPS

- Permiso en primer plano con `expo-location` cuando la persona entra al mapa por primera vez, con una frase previa: «Usamos tu ubicación solo para trazar la ruta hasta el lugar.»
- `watchPositionAsync` con precisión alta y `distanceInterval` de unos 5 m mientras la pantalla de Mapa está abierta; se detiene al salir.
- El punto del usuario se dibuja en su posición real; la ruta sale de `nodoMasCercano`.
- **Sin GPS útil, la ruta sale de la entrada principal** y se avisa con texto y símbolo:
  - Permiso negado: «! Sin tu ubicación. La ruta sale de la entrada principal.» con `Boton` texto «Activar ubicación» (abre los ajustes).
  - A más de 150 m del nodo más cercano (fuera del campus): «! Estás fuera del campus. La ruta sale de la entrada principal.»
  - Precisión peor que 30 m: se dibuja el círculo de error y se avisa «! Tu ubicación es aproximada.»
- Los umbrales (150 m, 30 m) y un **desfase de calibración** (`ajusteGps: { dLat, dLng }`, en 0 por defecto) quedan como constantes en `campus.ts`, porque el GPS real se corre unos metros y se ajusta caminando el campus.

## Pantalla · `app/(tabs)/mapa.tsx`

```
┌──────────────────────────────┐
│ CAMPUS USFQ                  │
│ MAPA                         │
├──────────────────────────────┤
│  edificios translúcidos      │
│   ① ──lima──╮       ● tú     │  ← plano 3D (casi toda la pantalla)
│        ▲▲ gradas ╲           │    ruta en lima, a su nivel
│   ⑤ ═══ puente ═══ ③         │    se toca un punto para elegir
│ © OSM              [Centrar] │
├──────────────────────────────┤
│ ⑤ SHAKESPEARE · 6 min a pie  │  ← lugar elegido (pasos solo para lector)
└──────────────────────────────┘
```

**Cambio del 13-12-2026 (decisión del equipo, tras probarlo en el teléfono):** con la ruta dibujada sobre el plano y el GPS ya no hacen falta el paso a paso ni la leyenda en pantalla. Se elige tocando el punto en el plano.

- `EncabezadoPantalla` con etiqueta «Campus USFQ» y título «Mapa».
- **Plano 3D** (`src/components/Mapa3D.tsx`):
  - Fondo `colores.tinta`; suelo un tono sobre `tinta`; edificios extruidos **translúcidos** (se ve la ruta por dentro y por detrás) con aristas en `borde`, apoyados en el nivel del nodo más cercano; el edificio del lugar elegido con aristas en `primario`; tramos en `textoSuave`; la ruta en `acento` (el único dato en lima de la pantalla).
  - Cada tramo se dibuja a su nivel. Las escaleras, como peldaños; las rampas, inclinadas; en la ruta, cada escalera o rampa lleva ▲ o ▼ según subas o bajes en el sentido de la ruta.
  - El puente, como pasarela en alto con barandas y pilares hasta el nivel 0.
  - Cámara ortográfica en vista isométrica (referencia 2). Se arrastra para moverse y se pellizca para acercar; el giro se limita para que el norte no se pierda. Un botón «Centrar» vuelve a encuadrar la ruta o el campus.
  - Los 5 lugares se marcan con `PuntoMapa` (círculo con número; elegido en `acento`). Cómo se dibujan sobre el 3D (vista RN superpuesta con la posición proyectada, o sprite) lo decide el constructor; cada punto sigue teniendo zona tocable de 48 y `accessibilityLabel`.
  - El punto del usuario: círculo `primario` con borde `texto`, y su círculo de error cuando aplica.
  - Materiales planos (sin texturas) por legibilidad y rendimiento. Las texturas de Poly Haven/ambientCG (MCP de assets) quedan como mejora opcional al final, solo si no bajan la legibilidad.
- **Tarjeta del lugar elegido** debajo del plano: número, nombre y tiempo estimado a pie (largo de la ruta a 1,2 m/s, sumando tiempo extra en gradas). Los `pasos` no se ven: van en su `accessibilityLabel` para el lector de pantalla. Sin lugar elegido: «Toca un punto del mapa para ver cómo llegar.»
- Los avisos de ubicación siguen debajo del plano, sobre la tarjeta.
- Tocar un punto del plano elige ese lugar y calcula la ruta. No hay leyenda.
- Parámetro `lugar` en la ruta (desde la agenda): ese lugar empieza elegido y con su ruta.
- `src/components/Mapa3D.web.tsx`: en la web el mapa no se usa (la web es el panel), así que es un componente vacío para que el build web no importe `expo-gl` ni `@react-three/fiber/native` (mismo patrón que `NoobySplash.web.tsx`).
- Mientras carga el Canvas: `EstadoPantalla` «cargando». Si WebGL falla: `EstadoPantalla` de error con «Reintentar»; la tarjeta y los avisos siguen funcionando.
- **14-12-2026 · Mapa en builds release de Android (commit `e2834d52`).** En las builds release de Android, R8 quitaba los constructores de `GLView` (expo-gl) y de `LinearGradientView`, que Expo crea por reflexión, y el método `flush()` que expo-gl llama desde C++: la app se cerraba al abrir el mapa. Se desactivó R8 en release con `expo-build-properties` (`app.json`). Consecuencia: la APK release pesa más, porque el código ya no se reduce.

## Agenda · «Cómo llegar» (H3.3)

- `TarjetaActividad` suma un `Boton` texto «Cómo llegar» que abre `/mapa?lugar=<nombre>`. Solo aparece si el lugar es uno de los 5.

## Sonido (opcional)

- Un sonido corto al llegar al destino (a menos de 15 m del nodo de entrada), de Kenney (CC0) vía el MCP de assets, con `expo-audio`. Es la última tarea y se salta si complica el resto. Respeta el modo silencio del teléfono.

## Accesibilidad

- Lo que dice el plano también está en texto para el lector de pantalla: los puntos son botones con el nombre del lugar y la tarjeta lee el lugar, el tiempo y los pasos. Con lector de pantalla el mapa se usa sin mirar el 3D.
- El Canvas tiene `accessibilityLabel` «Plano 3D del campus» y no atrapa el foco.
- Los avisos de ubicación usan texto y símbolo (!), nunca solo color.

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] Se ven los 5 lugares con su número en el plano. | Comprobado en Expo Go. |
| [x] El plano 3D muestra los edificios translúcidos y se puede mover y acercar con los dedos en Expo Go (Android e iOS). | Comprobado en Expo Go en Android y en iOS. |
| [x] Al tocar un punto del plano, ese lugar queda elegido en lima, su edificio con borde `primario`, y debajo aparecen su nombre y el tiempo a pie; el lector de pantalla lee además los pasos. | Comprobado en Expo Go: punto en lima, borde morado, nombre y minutos. El lector de pantalla no se probó; revisado en el código: la tarjeta tiene `accessibilityLabel` con el nombre, el tiempo y los pasos, en `app/(tabs)/mapa.tsx`. |
| [x] Los caminos se ven a su nivel: escaleras con peldaños y ▲/▼ en la ruta, rampas inclinadas y el puente en alto con barandas. | Comprobado en Expo Go con la ruta al Shakespeare. |
| [x] Con permiso de ubicación y estando en el campus, la ruta sale de donde estás y se redibuja al caminar. | Comprobado en el campus con Expo Go. |
| [x] Sin permiso, o fuera del campus, la ruta sale de la entrada principal y se ve el aviso correspondiente. | Comprobado con la autoprueba de rutas: `origenRuta` sale de la entrada principal sin ubicación y fuera del campus, y `avisoPantalla` elige el aviso según el permiso. No se probó en el teléfono: el equipo lo considera secundario, porque la gente se ubica igual sin GPS. |
| [x] La ruta al Shakespeare pasa por el puente y lo dice en los pasos; las gradas dicen «Sube» o «Baja» según el sentido. | Comprobado con los caminos reales: desde la entrada principal, «Sube la rampa · Cruza el puente · … · Baja la rampa junto a Hayek · Baja las gradas junto a Hayek»; la autoprueba lo revisa desde la Casa Blanca. |
| [x] Desde «Cómo llegar» en la agenda, el mapa abre con ese lugar elegido y su ruta. | Comprobado en Expo Go. |
| [x] Cada punto tiene una zona tocable de al menos 48 y `accessibilityLabel` con el nombre del lugar. | Revisado en `src/components/PuntoMapa.tsx`. |
| [x] La autoprueba de rutas pasa. | Terminal: `npm run prueba:mapa`. |
| [x] El mapa no pide datos a Firestore. | Revisado: el campus sale de `src/datos/campus-caminos.json` y `campus-edificios.json`. |
| [x] `npx tsc --noEmit` pasa y `npx expo export --platform web` sigue funcionando. | Terminal. |
| [x] Fluido (sin tirones visibles al mover el plano) en un Android de gama media. | Comprobado en un Android de gama media. |

## Orden de trabajo sugerido

1. **Prueba técnica desechable:** un cubo que gira con `@react-three/fiber/native` en Expo Go (Android e iOS) y el build web intacto. Si falla, se para y se revisa el enfoque (C es el plan B).
2. Datos: exportar los edificios de OpenStreetMap, dibujar la red de caminos en geojson.io y sacar alturas.
3. Lógica de rutas y pasos, con su autoprueba.
4. `Mapa3D` con edificios, lugares, ruta y cámara.
5. GPS y avisos.
6. Pantalla completa, tarjeta, leyenda y «Cómo llegar».
7. Recorrido en el campus para calibrar `ajusteGps`, umbrales y nodos.
8. Opcional: texturas y sonido de llegada.

## Decisiones dejadas al constructor

- Cómo se dibujan los `PuntoMapa` sobre el 3D (vista superpuesta o sprite) y cómo se implementan los gestos de la cámara, mientras cumplan zona de 48 y accesibilidad.
- Umbral del giro izquierda/derecha y el redondeo de distancias y tiempos en los pasos.
- Cuántos nodos lleva la red, mientras la autoprueba pase.

## Fuera de alcance

Pisos dentro de los edificios, navegación por voz, ubicación en segundo plano, funcionamiento sin conexión (P14), lugares editables desde el panel y el mapa en la web.

## Dudas

- Coordenadas exactas de la entrada de cada lugar y de la entrada principal: se toman de la vista satelital y se confirman caminando el campus (paso 7).
- Si el cliente quiere validar el cambio a 3D con rutas (S12) antes del evento.
- **13-12-2026:** Mateo corrigió la red en geojson.io y marcó niveles, escaleras y rampas. En su archivo el Calderón de la Barca decía nivel 1; está en el 2 (confirmado por Mateo) y se corrigió al importarlo. Los criterios sin marcar se revisan en Expo Go y caminando el campus.
- En OpenStreetMap, Da Vinci son dos piezas sin hueco: el patio interno no se ve como hueco en 3D; lo marca su punto 3. El Calderón de la Barca está dentro de Cicerón (no de Eugenio Espejo) y el Shakespeare dentro de Hayek: esos son los edificios que se resaltan.
