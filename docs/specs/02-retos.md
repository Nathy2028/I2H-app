# Spec 02 · Retos

- **Épica:** E2 · Retos (H2.1, H2.2, H2.3)
- **Entrega:** Avance 3
- **Lee antes:** PRD D9, D10, D24, S2; DESIGN.md, componente `TarjetaReto` y pantalla «Retos»; spec 00 (modelo de datos).

## Pantallas

### Lista de retos · `app/(tabs)/retos/index.tsx`
- `EncabezadoPantalla` con etiqueta «Solo en la app» y título «Retos».
- Lista de `TarjetaReto` ordenada por `orden`, leída de `retos`.
- `detallesAbiertos` sale de `config/evento.detallesRetosVisibles`.
  - `false`: pastilla «DETALLES EL 19 FEB» y botón texto «Ver reto».
  - `true`: pastilla «● DETALLES ABIERTOS» y botón texto «Ver detalles».
- Estados con `EstadoPantalla`:
  - Cargando: «Cargando los retos».
  - Vacío: «Los retos aparecen aquí antes del evento. Nooby está atento.»
  - Error: «No pudimos cargar los retos.» con «Reintentar».

### Reto · `app/(tabs)/retos/[id].tsx`
- Volver, categoría (etiqueta en `primario`), nombre (`texto.subtitulo`) y descripción general.
- Si los detalles no están activos: recuadro con la pastilla «DETALLES EL 19 FEB» y el texto «Los detalles se publican el viernes 19 de febrero, cuando empieza el hackatón.»
- Si están activos: sección «Detalles» con el texto de `retosDetalles/{id}.detalles`.

## Reglas

- La app solo **lee**. No hay botones para crear ni editar retos (D16).
- Los cambios en `retos` y en `config/evento` se ven al volver a la pestaña o al tirar hacia abajo para actualizar, sin publicar otra versión (D10).
- Las reglas de Firestore deben impedir leer `retosDetalles` mientras `config/evento.detallesRetosVisibles` sea `false` (D24). Comprobarlo intentando leer un documento desde la app con el valor en `false`: debe fallar.

## Criterios de aceptación

- [ ] Con 3 retos de prueba en Firestore, la pestaña los muestra en el orden de `orden`.
- [ ] Con `detallesRetosVisibles: false`, todos muestran «DETALLES EL 19 FEB» y la página del reto no muestra detalles.
- [ ] Al cambiar a `true` en la consola, después de actualizar, todos muestran «● DETALLES ABIERTOS» y la página muestra los detalles.
- [ ] Con `false`, una lectura directa de `retosDetalles` desde la app falla por permisos.
- [ ] Sin retos en la colección se ve el estado vacío con Nooby.
- [ ] Sin conexión se ve el estado de error con «Reintentar».
- [ ] Cada tarjeta se puede tocar entera y abre su reto; mide al menos 48 de alto.

## Fuera de alcance

Formulario de retos y activación desde el panel (E11). Hasta entonces, se cambian en la consola de Firebase.

## Dudas

