# Spec 06 · Cuida a Nooby

- **Épica:** E10 · Cuida a Nooby (H10.1, H10.2, H10.3). Propuesta del equipo, dentro de la libertad creativa que dio el cliente (P1, A23, A25).
- **Entrega:** Avance 3
- **Lee antes:** DESIGN.md, componente `ConsolaNooby`, pantalla «Cuida a Nooby» y sección 5 (Logo y Nooby); spec 00.

## Pantalla · `app/(tabs)/nooby.tsx`

- `EncabezadoPantalla` con etiqueta «Tu mascota» y título «Cuida a Nooby».
- `ConsolaNooby` al centro:
  - Huevo en `colores.tinta` con borde de 3 en `primario` y brillo morado.
  - Dentro, el cuarto en pixel: piso `primarioSuave`, una ventana y una cama hechas con `View`.
  - Nooby (`assets/nooby-pixel.png`) parado en el piso, escalado sin suavizado. No se modifica la imagen.
  - Arriba del cuarto, tres barras pequeñas con su etiqueta en `texto.pixel`: COM, DIV y CUI.
  - Al lado de Nooby, un globo en `texto.pixel` con su estado: FELIZ, OK o TRISTE.
  - Debajo, tres botones circulares de 48: «Comer», «Jugar» y «Cuidar», con su etiqueta en `texto.pixel` y `accessibilityLabel` completo («Darle de comer a Nooby», «Jugar con Nooby», «Cuidar a Nooby»).
- Debajo de la consola, el estado en texto normal (DM Sans), para que no dependa del pixel:
  - Feliz: «Nooby está feliz.»
  - Bien: «Nooby está bien.»
  - Triste: «Nooby está triste. Dale de comer.» (o la acción de la barra más baja: «Juega con él.», «Cuídalo.»)

## Cómo funciona

Valores de diseño del equipo, en `src/datos/nooby.ts` como constantes fáciles de cambiar:

| Constante | Valor | Qué hace |
| --- | --- | --- |
| `MAXIMO` | 100 | Valor máximo de cada barra |
| `SUBE_POR_ACCION` | 20 | Cuánto sube una barra al tocar su botón |
| `BAJA_POR_HORA` | 5 | Cuánto baja cada barra por cada hora sin atenderlo |
| `UMBRAL_FELIZ` | 70 | Promedio desde el que Nooby está feliz |
| `UMBRAL_TRISTE` | 40 | Promedio por debajo del cual Nooby está triste |
| Valores iniciales | 60 / 60 / 60 | Cómo empieza Nooby en una cuenta nueva |

- Las barras bajan con el tiempo aunque la app esté cerrada: al abrir la pestaña se calcula cuánto bajaron desde `actualizado` (horas transcurridas × `BAJA_POR_HORA`, sin bajar de 0).
- Cada acción sube su barra (sin pasar de 100), guarda los tres valores ya calculados y actualiza `actualizado`.
- Estado: promedio ≥ 70 feliz; promedio < 40 triste; si no, bien.
- Un toque muestra una pequeña reacción (por ejemplo, Nooby salta 4 px y vuelve). Con «reducir movimiento» activado, no hay animación.

## Datos

- Se guarda en `usuarios/{uid}.nooby`: `{ comida, diversion, cuidado, actualizado }`.
- Solo el propio usuario lee y escribe su Nooby (las reglas de `usuarios/{uid}` ya lo permiten).

## Criterios de aceptación

- [ ] La pestaña Nooby muestra la consola con Nooby, las tres barras y los tres botones.
- [ ] Al tocar «Comer», la barra COM sube 20 y no pasa de 100. Lo mismo con «Jugar» (DIV) y «Cuidar» (CUI).
- [ ] Si cierro la app y la abro en otro teléfono con la misma cuenta, veo el mismo Nooby.
- [ ] Si cambio `actualizado` en Firestore a hace 10 horas, al abrir la pestaña las barras bajaron 50 (sin bajar de 0).
- [ ] Con el promedio debajo de 40, el globo dice TRISTE y el texto de abajo dice qué hacer.
- [ ] Los botones miden al menos 48 y un lector de pantalla los lee con su nombre completo.
- [ ] La imagen de Nooby se ve nítida (sin borrosidad) y sin fondo.

## Fuera de alcance

Notificación cuando Nooby está triste, más sprites o estados animados, minijuegos.

## Dudas

