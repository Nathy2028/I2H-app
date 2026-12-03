# Spec 06 · Cuida a Nooby (Tamagotchi)

- **Épica:** E10 · Cuida a Nooby. Propuesta del equipo, dentro de la libertad creativa que dio el cliente (P1, A23, A25).
- **Entrega:** Avance 3
- **Lee antes:** `AGENTS.md`; DESIGN.md, componente `ConsolaNooby`, pantalla «Cuida a Nooby» y sección 5; los bocetos del canvas (pantalla «Cuida a Nooby»).
- **Reemplaza** a la versión anterior de esta spec.

## Resumen

La pestaña Nooby es un Tamagotchi dentro de una consola en forma de huevo. Nooby vive en su cuarto (siempre de día), camina de un lado a otro y tiene tres necesidades: **comida**, **diversión** y **cariño**. Hay tres botones: **Comer**, **Jugar** (abre un minijuego de atrapar frutas) y **Acariciar**. Si no lo atiendes se pone triste y, si pasan unas 5 horas sin atenderlo, muere y empieza un Nooby nuevo.

## Recursos (ya están en el repo)

Todo en `assets/nooby/`, en escala ×4, para que el pixel art se vea nítido sin escalar en el teléfono:

| Archivo | Qué es |
| --- | --- |
| `nooby-sheet@4x.png` | Las 29 animaciones de Nooby. Cuadrícula de **6 columnas**, cada cuadro de **240 × 240** (60 × 60 original × 4). El cuadro `i` está en `x = (i % 6) × 240`, `y = floor(i / 6) × 240` |
| `nooby-animaciones.json` | Qué cuadros forman cada animación y cuánto dura cada cuadro (tabla de abajo) |
| `cuarto@4x.png` | El fondo del cuarto, 240 × 240 |
| `banano@4x.png`, `pina@4x.png`, `fresa@4x.png`, `arandano@4x.png` | Las frutas del minijuego, con fondo transparente |
| `icono-comida@4x.png`, `icono-diversion@4x.png`, `icono-carino@4x.png` | Los íconos pixel de las tres barras (24 × 24, 36 × 32 y 28 × 28). El de cariño también es el corazón de las vidas del minijuego |

La app no muestra estos PNG directamente, porque `Image` los suaviza al adaptarlos a la pantalla. `node scripts/pixel-art.cjs` los convierte en `pixeles.json` (Nooby, frutas e íconos) y `cuarto-nitido@4x.png`. **Hay que ejecutarlo cada vez que cambie un PNG.**

El sprite sheet original es `Nooby-Sheet.png` de Aseprite: una sola fila de 1740 × 60 sin etiquetas de animación (su JSON no tiene `frameTags`). Por eso las animaciones se definen en `nooby-animaciones.json`. No se usa el sheet original en la app: una imagen de 6960 px de ancho (×4) puede no cargar en algunos Android.

### Animaciones

| Nombre | Cuadros | ms por cuadro | Se repite | Cuándo se usa |
| --- | --- | --- | --- | --- |
| `idle` | 0–6 | 150 | Sí | Estado normal, parado |
| `dormir` | 7–8 | 600 | Sí | Nooby se duerme (zzz) si pasan 30 segundos sin que nadie toque un botón |
| `caminarLado` | 13–16 | 120 | Sí | De vez en cuando pasea por el cuarto, para que se vea vivo. El dibujo mira a la **izquierda**; para ir a la derecha se voltea horizontalmente (`transform: [{ scaleX: -1 }]`) |
| `comer` | 23–26 | 180 | No | Al tocar «Comer» |
| `feliz` | 17–19 | 150 | No (se reproduce 2 veces) | Al tocar «Acariciar»: Nooby con el corazoncito |
| `triste` | 20–22 | 200 | Sí | Reemplaza a `idle` cuando está triste |
| `muerto` | 27 | — | Sí | Cuando muere |
| `bocaAbierta` | 28 | — | Sí | En el minijuego: es la pose de Nooby mientras juega, con la boca abierta para atrapar las frutas |

### Cómo dibujar un cuadro

Un componente `SpriteNooby` en `src/components/` con props `animacion` y `mirandoDerecha?`:

- Un `View` de 240 × 240 con el cuadro actual dibujado por `PixelArt` (`react-native-svg`): cada píxel del dibujo es un rectángulo de 4 puntos con los bordes ajustados a píxeles reales de la pantalla.
- Un temporizador avanza los cuadros según `msPorCuadro`. Las animaciones que no se repiten avisan al terminar (`alTerminar`) para volver a `idle` o a `triste`.
- No se usan librerías de animación nuevas: `useEffect` con `setInterval` o `requestAnimationFrame` alcanza.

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
- Los cuadros 9–12 del sheet («caminar de frente») no se usan.
- No sale del piso: los límites horizontales son el ancho del cuarto menos el ancho de Nooby.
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

- Nooby está abajo, en el piso, con `bocaAbierta` durante toda la partida, y se desliza a la izquierda o a la derecha con los botones (unos 120 px por segundo).
- Desde arriba caen frutas al azar: **arándano, piña, banano y fresa**. Todas valen 1.
- Sale una fruta nueva cada 1,2 segundos, en una posición horizontal al azar. Caen a 60 px por segundo, y cada 5 frutas atrapadas caen un 10 % más rápido.
- **Atrapar:** si la fruta llega a la boca de Nooby, desaparece, suma 1 y aparece un «+1» en `texto.pixel` que sube y se desvanece sobre Nooby.
- **Perder una vida:** si la fruta llega al piso sin que Nooby la atrape, se pierde una vida y uno de los corazones de arriba parpadea y se apaga.
- **Vidas:** 3, dibujadas arriba como tres corazones pixel. El marcador de frutas va al lado, en Press Start 2P.
- **Fin:** al perder las 3 vidas (o al tocar «Salir»), aparece «FIN · [n] frutas» y «+[n × 5] diversión» durante 2 segundos. La diversión sube `n × SUBE_POR_FRUTA` (sin pasar de 100), se guarda y se vuelve al cuarto.
- El bucle del juego corre con `requestAnimationFrame`. Al salir de la pestaña, la partida se pausa.

## Pantalla

- `EncabezadoPantalla` con la etiqueta «Tu mascota» y el título «Cuida a Nooby».
- `ConsolaNooby` como en DESIGN.md y en los bocetos: huevo en `colores.tinta` con borde morado y brillo, la pantalla con el cuarto (`cuarto@4x.png`) y Nooby encima, las tres barras pequeñas en una fila encima del cuarto (en lugar del texto «NOOBY» del boceto), cada una con su ícono pixel a la izquierda (`icono-comida`, `icono-diversion`, `icono-carino`, a su tamaño, sin escalar) y los tres botones debajo. Cada barra tiene `accessibilityLabel` con su nombre y valor, por ejemplo «Comida: 60 de 100».
- Debajo de la consola, el estado en texto normal (DM Sans): «Nooby está feliz.», el texto de tristeza o el de muerte.
- Todos los colores salen de `src/tema/`. Las imágenes de `assets/nooby/` no se recolorean.

## Criterios de aceptación

- [x] Al abrir la pestaña, Nooby está en su cuarto con `idle` y, cada pocos segundos, camina de lado a otro punto mirando hacia donde va.
- [x] Si no toco ningún botón durante 30 segundos, Nooby se duerme; al tocar un botón, se despierta.
- [x] «Comer» reproduce `comer` y sube la barra de comida 25 (sin pasar de 100).
- [x] «Acariciar» reproduce `feliz` con el corazón dos veces y sube la barra de cariño 25.
- [x] «Jugar» abre el minijuego. Los botones izquierdo y derecho mueven a Nooby, y el del medio sale.
- [x] En el minijuego caen las 4 frutas. Atrapar una suma 1 y muestra «+1»; dejar caer una quita una vida.
- [x] Al perder las 3 vidas, aparece el resultado y la barra de diversión sube 5 por cada fruta atrapada.
- [x] Si cambio `actualizado` en Firestore a hace 3 horas, al abrir la pestaña las barras bajaron 60 (sin bajar de 0) y Nooby aparece triste si alguna quedó por debajo de 50.
- [x] Si las tres barras llegan a 0, Nooby aparece con `muerto`, los botones se desactivan y «Empezar con un Nooby nuevo» lo reinicia con las barras en 80.
- [ ] Con la misma cuenta en otro teléfono, veo el mismo Nooby.
- [ ] El pixel art se ve nítido, sin bordes borrosos, en Android y en iOS.
- [x] Los botones miden al menos 48 y un lector de pantalla los lee con su nombre completo, según el modo.

## Fuera de alcance

Notificación cuando Nooby está triste, cambio de día a noche, sonidos, récords y la animación «caminar de frente».

## Dudas

- Las frutas venían en JPG con fondo negro y se convirtieron a PNG transparente; si el equipo tiene los PNG originales, reemplazarlos en `assets/nooby/` con los mismos nombres.

Decisiones tomadas con el equipo al implementar (diciembre de 2026):

- **Ancho de Nooby:** los límites usan el ancho del dibujo del gato (60), no el del cuadro de 240, y suman la cola al caminar de lado (el cuadro llega a 100 de ancho). Así no sale del cuarto mirando a ningún lado. Medidas en `medida.noobyDibujo`.
- **Altura:** Nooby está parado sobre la alfombra, con las patas en y ≈ 200 del cuarto (`medida.alfombra`). En el minijuego, el piso para las frutas es esa misma altura; la boca está en la fila 118 del cuadro `bocaAbierta`.
- **Barras:** van en una fila encima del cuarto, dentro del huevo, en lugar del texto «NOOBY» del boceto, con los íconos pixel en vez de las etiquetas COM / DIV / CAR. Se rellenan en `colores.texto` (blanco, como en el boceto) y no en lima, para respetar «un solo dato en lima por pantalla».
- **Reducir movimiento:** Nooby se queda en el primer cuadro de su animación y no pasea; el minijuego sigue funcionando.
- **Nombres:** se sigue esta spec («Acariciar», barra `carino`); DESIGN.md se actualizó para decir lo mismo.
- **Corazones de las vidas:** se usa `icono-carino@4x.png`; el que se pierde parpadea y queda con opacidad `medida.apagado`.
- **Estado con símbolo:** el texto de abajo lleva ✓, ! o ✕ delante, como pide AGENTS.md («los estados se dicen con texto y símbolo»).
- **Nitidez (2 de diciembre de 2026):** mostrar los PNG `@4x` «a escala 1» no evitaba el suavizado, porque el teléfono tiene de 2 a 3,5 píxeles reales por punto y amplía la imagen mezclando colores. Por eso se dibujan con `PixelArt`. Comprobado en un emulador Android de densidad 2,625; falta verlo en un iPhone.
- **Abierto:** DESIGN.md, sección 5, pide que Nooby mida al menos 96 de alto; en la consola, a escala 1, el gato mide unos 72 (el cuadro de 240 tiene aire alrededor). Se dejó así para no escalar a un tamaño que no sea múltiplo; si el equipo lo quiere más grande, habría que cambiar el sheet.
- **Abierto:** el huevo mide 320 de ancho; en teléfonos de menos de 352 de ancho se corta por los lados.
