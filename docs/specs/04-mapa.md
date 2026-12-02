# Spec 04 · Mapa

- **Épica:** E4 · Mapa (H4.1)
- **Entrega:** final (acordado con el cliente, A26)
- **Lee antes:** PRD D11; DESIGN.md, componente `PuntoMapa` y pantalla «Mapa»; referencia 2 del brief (plano isométrico).

## Pantalla · `app/(tabs)/mapa.tsx`

- `EncabezadoPantalla` con etiqueta «Campus USFQ» y título «Mapa».
- Plano propio dibujado con `View` (bloques para los edificios, franjas para los caminos), sobre `colores.tinta` con borde `colores.borde`. No se usa la imagen del mapa de la USFQ (P12).
- 5 `PuntoMapa` numerados:
  1. Casa Blanca
  2. Salón Azul
  3. Patio interno del Da Vinci
  4. Calderón de la Barca
  5. Shakespeare
- El lugar seleccionado: su punto en `acento`, su bloque con borde `primario` y una tarjeta debajo del plano con el número y el nombre.
- Debajo, una leyenda: una fila tocable por lugar (al menos 48 de alto) con su número y nombre.
- Si la ruta trae el parámetro `lugar` (desde la agenda), ese lugar empieza seleccionado.

## Datos

- Los lugares y sus posiciones en el plano son fijos y van en `src/datos/lugares.ts`, porque el mapa lo dibuja el equipo y no cambia (PRD, sección 4).
- Las posiciones son provisionales: el plano se ajusta cuando el equipo tenga las ubicaciones reales (DESIGN.md, decisiones pendientes).

## Criterios de aceptación

- [ ] Se ven los 5 lugares con su número en el plano y en la leyenda.
- [ ] Al tocar un punto o una fila de la leyenda, ese lugar queda seleccionado en lima y su nombre aparece debajo del plano.
- [ ] Desde «Cómo llegar» en la agenda, el mapa abre con ese lugar seleccionado.
- [ ] Cada punto tiene una zona tocable de al menos 48 y `accessibilityLabel` con el nombre del lugar.
- [ ] El mapa funciona sin pedir datos a Firestore.

## Fuera de alcance

Navegación paso a paso, GPS y funcionamiento sin conexión (P14).

## Dudas

