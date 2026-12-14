# Spec 03 · Agenda

- **Épica:** E3 · Agenda (H3.1, H3.2, H3.3)
- **Entrega:** Avance 3
- **Lee antes:** PRD D7, D8, S1, S11; DESIGN.md, componente `TarjetaActividad` y pantalla «Agenda»; spec 00 (modelo de datos).

## Pantalla · `app/(tabs)/agenda.tsx`

- `EncabezadoPantalla` con etiqueta «19–21 de febrero» y título «Agenda».
- Selector de día con tres `Boton`: «Vie 19», «Sáb 20» y «Dom 21». El día elegido es primario y los otros, secundarios.
  - Por defecto: el día actual si es un día del evento; si no, «Vie 19».
- Texto: «La agenda es la misma para todos.»
- Lista de `TarjetaActividad` del día elegido, leída de `agenda` y **ordenada por hora** (S11).
- Cada tarjeta: hora (`texto.dato`), actividad y lugar.
- «Cómo llegar» (abrir el mapa con el lugar marcado) se agrega con la spec 04, en la entrega final (A26).
- Estados con `EstadoPantalla`: cargando, vacío («Todavía no hay actividades para este día.») y error con «Reintentar».

## Actividad en curso (H3.2)

- Una actividad está «en curso» si hoy es su día y la hora actual está entre su hora y la hora de la siguiente actividad del mismo día (la última dura hasta las 23:59).
- La actividad en curso usa `TarjetaActividad` con `ahora`: borde `acento` y pastilla «● AHORA», con `accessibilityLabel` «Actividad en curso».
- Fuera de las fechas del evento ninguna actividad está en curso.
- Para probarlo antes del evento, `src/datos/agenda.ts` acepta una fecha de prueba en una constante de desarrollo, documentada en el archivo.

## Reglas

- La app solo lee la agenda. La agenda no cambia durante el evento (D8), pero los datos se leen de Firestore, no se escriben en el código (D10).
- `lugar` es uno de los 5 lugares del mapa, escrito igual que en la spec 04.

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] Con actividades de prueba en los tres días, cada botón muestra solo las de su día, ordenadas por hora aunque en Firestore estén desordenadas. | Comprobado en Expo Go. |
| [x] Con la fecha de prueba en una hora del evento, la actividad en curso se ve con borde lima y «● AHORA». | Comprobado en Expo Go con `FECHA_PRUEBA` en el viernes 19 a las 10:30; vuelta a `null`. La marca se actualiza cada minuto con `useAhora`. |
| [x] Un día sin actividades muestra el estado vacío. | Comprobado en Expo Go. |
| [x] Los botones de día miden al menos 48 de alto y dicen cuál está elegido a los lectores de pantalla. | `Boton` tiene `minHeight: toque.minimo` y `accessibilityState.selected` en el día elegido. |

## Fuera de alcance

Formulario de agenda en el panel (E11).

## Dudas

- Las pestañas no se desmontan, así que «● AHORA» se calculaba una sola vez y no pasaba a la siguiente actividad con la agenda abierta. Ahora la pantalla usa `useAhora` (`src/datos/agenda.ts`), que renueva la hora cada minuto.
- Una actividad con `hora` mal escrita (por ejemplo, `9:00` en vez de `09:00`) o con un `dia` distinto de `vie`, `sab` o `dom` no se muestra.

