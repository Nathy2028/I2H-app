# Spec 06 · Cuida a Nooby (Tamagotchi)

- **Épica:** E10 · Cuida a Nooby. Propuesta del equipo, dentro de la libertad creativa que dio el cliente (P1, A23, A25).
- **Entrega:** Avance 3
- **Lee antes:** `AGENTS.md`; DESIGN.md, componente `ConsolaNooby`, pantalla «Cuida a Nooby» y sección 5; los bocetos del canvas (pantalla «Cuida a Nooby»).
- **Reemplaza** a la versión anterior de esta spec.

## Resumen

La pestaña Nooby es un Tamagotchi dentro de una consola en forma de huevo. Nooby vive en su cuarto (siempre de día), camina de un lado a otro y tiene tres necesidades: **comida**, **diversión** y **cariño**. Hay tres botones: **Comer**, **Jugar** (abre un minijuego de atrapar frutas) y **Acariciar**. Si no lo atiendes se pone triste y, si pasan unas 5 horas sin atenderlo, muere y empieza un Nooby nuevo.

## Recursos (ya están en el repo)

Todo en `assets/nooby/`. Nooby, las frutas y el cuarto vienen en escala ×2 (`@2x`) y se dibujan a escala 1 de esos archivos: un píxel del `@2x` mide 1 punto. Así el cuarto mide 240 y cada cuadro de Nooby, 130 × 120.

| Archivo | Qué es |
| --- | --- |
| `nooby-final.png` | Sprite sheet exportado de Aseprite (390 × 720). Cada cuadro mide **65 × 60** |
| `nooby-final@2x.png` | El mismo sheet al doble (780 × 1440). Cada cuadro mide **130 × 120**. Es el que se usa |
| `nooby-final.json` | Datos del sheet: posición (`frame`, en el sheet original) y duración (`duration`, en ms) de cada cuadro, por su nombre |
| `cuarto.png` / `cuarto@2x.png` | El fondo del cuarto (120 × 120 y 240 × 240). Se usa el `@2x` |
| `icono-diversion@4x.png`, `icono-carino@4x.png` | Los íconos pixel de diversión y cariño (36 × 32 y 28 × 28). El de cariño también es el corazón de las vidas del minijuego |

El sheet también trae las frutas del minijuego (`banano`, `blueberry`, `fresa` y `pina`); la fresa es además el ícono de la barra de comida.

La app no muestra estos PNG con `Image`, porque `Image` los suaviza al adaptarlos a la pantalla (en iOS, React Native fija el filtro en `kCAFilterTrilinear`). `node scripts/pixel-art.cjs` los convierte en `pixeles.json` (cuadros de Nooby, frutas e íconos) y en `cuarto-nitido@4x.png` (`cuarto@2x.png` ampliado ×4 sin suavizar). **Hay que ejecutarlo cada vez que cambie un PNG o el JSON.** El script toma la posición de cada cuadro del campo `frame` y la multiplica por 2 para leerlo del `@2x`, y comprueba que cada bloque de 2 × 2 sea de un solo color.

### Animaciones

Cada animación se arma con los **nombres** de los cuadros de `nooby-final.json` («Nooby final #idle 0.aseprite», «#idle 1»…), en el orden de su número. No se usan `from`/`to` de `frameTags`, porque esos números están corridos en uno. Cada cuadro dura su `duration` del JSON. Los cuadros que venían de Aseprite con 100 ms (`idle`, `zzz`, `Nooby muerto`, `nooby minijuego` y las frutas) se cambiaron a mano a 200 en `nooby-final.json`, para que Nooby no se mueva tan rápido sin volver a exportar. Si se vuelve a exportar el sheet, hay que poner 200 en Aseprite.

| Nombre | Etiqueta en Aseprite | Cuadros | ms por cuadro | Se repite | Cuándo se usa |
| --- | --- | --- | --- | --- | --- |
| `idle` | `idle` | 0–5 | 200 | Sí | Estado normal, parado |
| `dormir` | `zzz` | 0–1 | 200 | Sí | Nooby se duerme (zzz) si pasan 30 segundos sin que nadie toque un botón |
| `caminarLado` | `Caminar de lado` | 0–3 | 200 | Sí | De vez en cuando pasea por el cuarto, para que se vea vivo. El dibujo mira a la **izquierda**; para ir a la derecha se voltea horizontalmente (`transform: [{ scaleX: -1 }]`) |
| `comer` | `comer` | 0–3 | 200 | No | Al tocar «Comer» |
| `feliz` | `Feli` | 0–2 | 200 | No (se reproduce 2 veces) | Al tocar «Acariciar»: Nooby con el corazoncito |
| `triste` | `tite` | 0–2 | 200 | Sí | Reemplaza a `idle` cuando está triste |
| `muerto` | `Nooby muerto` | 1 cuadro | — | Sí | Cuando muere |
| `bocaAbierta` | `nooby minijuego` | 1 cuadro | — | Sí | En el minijuego: es la pose de Nooby mientras juega, con la boca abierta para atrapar las frutas |

### Cómo dibujar un cuadro

Un componente `SpriteNooby` en `src/components/` con props `animacion` y `mirandoDerecha?`:

- Un `View` de 130 × 120 con el cuadro actual dibujado por `PixelArt` (`react-native-svg`): cada píxel del dibujo original es un rectángulo de 2 puntos (`medida.pixelNooby`) con los bordes ajustados a píxeles reales de la pantalla.
- Un temporizador avanza los cuadros según la `duration` de cada uno. Las animaciones que no se repiten avisan al terminar (`alTerminar`) para volver a `idle` o a `triste`.
- No se usan librerías de animación nuevas: `useEffect` con `setTimeout` o `requestAnimationFrame` alcanza.
- `SpriteNooby` calcula de los cuadros dónde está el dibujo dentro del cuadro (borde izquierdo, borde derecho y fila de abajo) para cada animación. Con eso se apoyan las patas en la alfombra y se calculan los límites y la colisión.

## Las tres barras

Se guardan en `usuarios/{uid}.nooby` como `{ comida, diversion, carino, actualizado, nacido }`, de 0 a 100. Así el Nooby es el mismo en cualquier teléfono (H10.3).

Valores en `src/datos/nooby.ts`, como constantes fáciles de cambiar:

| Constante | Valor | Qué hace |
| --- | --- | --- |
| `INICIAL` | 80 / 80 / 80 | Cómo empieza un Nooby nuevo |
| `BAJA_POR_HORA` | 20 | Cuánto baja cada barra por hora sin atenderlo. Con 20, una barra llena llega a 0 en 5 horas |
| `SUBE_COMER` | 25 | Lo que sube la comida al tocar «Comer» |
| `SUBE_ACARICIAR` | 25 | Lo que sube el cariño al tocar «Acariciar» |
| `SUBE_POR_FRUTA` | 5 | Lo que sube la diversión por cada fruta atrapada en el minijuego |
| `UMBRAL_TRISTE` | 50 | Si alguna barra está por debajo, Nooby está triste |

- Al abrir la pestaña se calcula cuánto bajó cada barra desde `actualizado`: horas transcurridas × `BAJA_POR_HORA`, sin bajar de 0. Después se guarda con el nuevo `actualizado`.
- Ninguna barra pasa de 100.
- Mientras la pestaña está abierta, las barras se recalculan cada minuto.

## Estados de Nooby

| Estado | Condición | Animación | Comportamiento |
| --- | --- | --- | --- |
| Bien | Todas las barras ≥ 50 | `idle`, `caminarLado` y `dormir` | Pasea por el cuarto y se duerme si no lo atienden (ver abajo) |
| Triste | Alguna barra < 50, pero no todas en 0 | `triste` | No camina. El texto de abajo dice qué necesita: «Nooby tiene hambre.», «Nooby está aburrido.» o «Nooby quiere cariño.» (la barra más baja) |
| Muerto | Las tres barras en 0 | `muerto` | Los tres botones se desactivan. Aparece el texto «Nooby se fue. Cuídalo mejor la próxima vez.» y el botón primario «Empezar con un Nooby nuevo», que reinicia las barras a `INICIAL` y guarda un nuevo `nacido` |

### Caminar (estado «Bien»)

- Nooby empieza parado en el centro del piso con `idle`.
- De vez en cuando, para que se vea vivo: cada 4 a 8 segundos (al azar) elige un punto del piso, a la izquierda o a la derecha, y camina hasta allí con `caminarLado`, mirando hacia donde va, a unos 40 px por segundo. Al llegar, vuelve a `idle`.
- **Dormir:** si pasan 30 segundos sin que se toque ningún botón, Nooby deja de caminar y reproduce `dormir`. Al tocar cualquier botón se despierta y hace lo que pide el botón. Dormir no cambia las barras.
- No sale del piso: los límites horizontales usan el ancho del **dibujo**, no el del cuadro de 130. Se juntan los dibujos de todas las animaciones del cuarto (la cola al caminar, el corazón de `feliz`), así no sale del cuarto en ninguna pose ni mirando a ningún lado.
- Mientras come o está feliz, se queda quieto.

## Botones de la consola

Los tres botones circulares de `ConsolaNooby` (izquierda, centro, derecha):

| Botón | Fuera del minijuego | Dentro del minijuego |
| --- | --- | --- |
| Izquierda | **Comer**: Nooby se detiene, reproduce `comer` y la comida sube `SUBE_COMER` | Mueve a Nooby a la izquierda (mientras se mantiene presionado) |
| Centro | **Jugar**: abre el minijuego | **Salir**: termina la partida como si se acabaran las vidas |
| Derecha | **Acariciar**: Nooby reproduce `feliz` dos veces y el cariño sube `SUBE_ACARICIAR` | Mueve a Nooby a la derecha (mientras se mantiene presionado) |

Las etiquetas debajo de cada botón cambian según el modo (COMER / JUGAR / CARIÑO, y ◀ / SALIR / ▶). Cada botón tiene `accessibilityLabel` completo («Darle de comer a Nooby», «Mover a Nooby a la izquierda»…). Mientras una animación de `comer` o `feliz` se reproduce, los botones no reaccionan.

## Minijuego: atrapa las frutas

Se juega dentro de la pantalla de la consola, sobre el mismo cuarto.

- Nooby está abajo, en el piso, con `bocaAbierta` durante toda la partida, y se desliza a la izquierda o a la derecha con los botones (unos 120 px por segundo), de pared a pared según el ancho de su dibujo (60).
- Desde arriba caen frutas al azar: **arándano (`blueberry` en el sheet), piña, banano y fresa**, tomadas del sheet de Nooby y recortadas a su dibujo. Todas valen 1.
- Sale una fruta nueva cada 1,2 segundos, en una posición horizontal al azar. Caen a 60 px por segundo, y cada 5 frutas atrapadas caen un 10 % más rápido.
- **Atrapar:** si la fruta llega a la boca de Nooby (el centro de la fruta cae sobre el ancho del dibujo del gato), desaparece, suma 1 y aparece un «+1» en `texto.pixel` que sube y se desvanece sobre Nooby.
- **Perder una vida:** si la fruta llega al piso sin que Nooby la atrape, se pierde una vida y uno de los corazones de arriba parpadea y se apaga.
- **Vidas:** 3, dibujadas arriba como tres corazones pixel. El marcador de frutas va al lado, en Press Start 2P.
- **Fin:** al perder las 3 vidas (o al tocar «Salir»), aparece «FIN · [n] frutas» y «+[n × 5] diversión» durante 2 segundos. La diversión sube `n × SUBE_POR_FRUTA` (sin pasar de 100), se guarda y se vuelve al cuarto.
- El bucle del juego corre con `requestAnimationFrame`. Al salir de la pestaña, la partida se pausa.

## Pantalla

- `EncabezadoPantalla` con la etiqueta «Tu mascota» y el título «Cuida a Nooby».
- `ConsolaNooby` como en DESIGN.md y en los bocetos: huevo en `colores.tinta` con borde morado y brillo, la pantalla con el cuarto (`cuarto@2x.png`) y Nooby encima, las tres barras pequeñas en una fila encima del cuarto (en lugar del texto «NOOBY» del boceto), cada una con su ícono pixel a la izquierda (la fresa del sheet para comida, `icono-diversion` e `icono-carino`, a su tamaño, sin escalar) y los tres botones debajo. Cada barra tiene `accessibilityLabel` con su nombre y valor, por ejemplo «Comida: 60 de 100».
- Debajo de la consola, el estado en texto normal (DM Sans): «Nooby está feliz.», el texto de tristeza o el de muerte.
- Todos los colores salen de `src/tema/`. Las imágenes de `assets/nooby/` no se recolorean.

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] Al abrir la pestaña, Nooby está en su cuarto con `idle` y, cada pocos segundos, camina de lado a otro punto mirando hacia donde va. | Expo Go. |
| [x] Si no toco ningún botón durante 30 segundos, Nooby se duerme; al tocar un botón, se despierta. | Expo Go. |
| [x] «Comer» reproduce `comer` y sube la barra de comida 25 (sin pasar de 100). | Expo Go. |
| [x] «Acariciar» reproduce `feliz` con el corazón dos veces y sube la barra de cariño 25. | Expo Go. |
| [x] «Jugar» abre el minijuego. Los botones izquierdo y derecho mueven a Nooby, y el del medio sale. | Expo Go. |
| [x] En el minijuego caen las 4 frutas. Atrapar una suma 1 y muestra «+1»; dejar caer una quita una vida. | Expo Go. |
| [x] Al perder las 3 vidas, aparece el resultado y la barra de diversión sube 5 por cada fruta atrapada. | Expo Go. |
| [x] Si cambio `actualizado` en Firestore a hace 3 horas, al abrir la pestaña las barras bajaron 60 (sin bajar de 0) y Nooby aparece triste si alguna quedó por debajo de 50. | Expo Go. |
| [x] Si las tres barras llegan a 0, Nooby aparece con `muerto`, los botones se desactivan y «Empezar con un Nooby nuevo» lo reinicia con las barras en 80. | Expo Go. |
| [x] Con la misma cuenta en otro teléfono, veo el mismo Nooby. | Comprobado con dos teléfonos y la misma cuenta. |
| [x] El pixel art se ve nítido, sin bordes borrosos, en Android y en iOS. | Comprobado en Expo Go en Android y en iOS. |
| [x] Los botones miden al menos 48 y un lector de pantalla los lee con su nombre completo, según el modo. | Expo Go. |

## Fuera de alcance

Notificación cuando Nooby está triste, cambio de día a noche, sonidos, récords y la animación «caminar de frente».

## Dudas

- `nooby-final.json` dice que el sheet mide 512 × 1024 (`meta.size`), pero `nooby-final.png` mide 390 × 720. Las posiciones de los cuadros sí coinciden con el PNG, así que el script compara con el PNG y no con `meta.size`.

Decisiones tomadas con el equipo al implementar (diciembre de 2026):

- **Sprites y cuarto nuevos (2 de diciembre de 2026):** se reemplazaron `nooby-sheet@4x.png`, `nooby-animaciones.json`, `cuarto@4x.png`, los PNG de frutas sueltos e `icono-comida@4x.png` por `nooby-final@2x.png` + `nooby-final.json` y `cuarto@2x.png`. Se siguen dibujando con `PixelArt` (no con `Image`) para que no se suavicen.
- **Ancho de Nooby:** los límites al caminar y la colisión usan el ancho del dibujo, no el del cuadro de 130. `SpriteNooby` lo calcula de los cuadros: el gato parado va de 42 a 102 del cuadro (60 de ancho); al caminar de lado, de 18 a 118 (con la cola); con `feliz`, hasta 122 (el corazón). Al voltear `caminarLado` se corre 6 para que el dibujo quede en el mismo lugar y no salte.
- **Altura:** Nooby se para con las patas sobre la alfombra, en y = 208 del cuarto de 240 (`medida.alfombra`). Cada animación apoya la fila de abajo de su dibujo en esa altura, porque en el sheet `Caminar de lado` y `zzz` están dibujados más arriba que `idle` (filas 100 y 96 en vez de 108); si no, Nooby saltaría al caminar. En el minijuego, el piso para las frutas es esa misma altura y la boca empieza en la fila 72 del cuadro `nooby minijuego` (`medida.bocaNooby`).
- **Barras:** van en una fila encima del cuarto, dentro del huevo, en lugar del texto «NOOBY» del boceto, con los íconos pixel en vez de las etiquetas COM / DIV / CAR. Se rellenan en `colores.texto` (blanco, como en el boceto) y no en lima, para respetar «un solo dato en lima por pantalla».
- **Reducir movimiento:** Nooby se queda en el primer cuadro de su animación y no pasea; el minijuego sigue funcionando.
- **Nombres:** se sigue esta spec («Acariciar», barra `carino`); DESIGN.md se actualizó para decir lo mismo.
- **Corazones de las vidas:** se usa `icono-carino@4x.png`; el que se pierde parpadea y queda con opacidad `medida.apagado`.
- **Estado con símbolo:** el texto de abajo lleva ✓, ! o ✕ delante, como pide AGENTS.md («los estados se dicen con texto y símbolo»).
- **Nitidez (2 de diciembre de 2026):** mostrar los PNG `@4x` «a escala 1» no evitaba el suavizado, porque el teléfono tiene de 2 a 3,5 píxeles reales por punto y amplía la imagen mezclando colores. Por eso se dibujan con `PixelArt`. Comprobado en un emulador Android de densidad 2,625; falta verlo en un iPhone.
- **Abierto:** DESIGN.md, sección 5, pide que Nooby mida al menos 96 de alto; en la consola, a escala 1, el gato mide 72 (el cuadro de 130 × 120 tiene aire alrededor). Se dejó así para no escalar a un tamaño que no sea múltiplo; si el equipo lo quiere más grande, habría que cambiar el sheet.
- **Abierto:** el huevo mide 320 de ancho; en teléfonos de menos de 352 de ancho se corta por los lados.
