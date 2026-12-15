# Spec 09 · Anuncios

- **Épica:** E5 · Anuncios (H5.1). H5.2 (notificación con la app cerrada) queda fuera de alcance de esta spec.
- **Entrega:** Final
- **Lee antes:** PRD D16, D17, D18; DESIGN.md, `TarjetaAnuncio` y pantalla «Anuncios»; spec 07 (formulario de Anuncios y duda 10).
- **Nota de trazabilidad:** esta parte se construyó como pedido del equipo durante la spec 07 (duda 10, «Anuncios en la app») y se documenta aquí como spec propia, con lo que ya está hecho.

## Pantallas

### Inicio · sección «Anuncios» (`app/(tabs)/index.tsx`)
- El último anuncio con `TarjetaAnuncio` y el botón texto «Ver todos (N)».
- Estados con `EstadoPantalla`: cargando, vacío («Todavía no hay anuncios. Te avisamos cuando haya novedades.») y error con «Reintentar».

### Lista · `app/anuncios.tsx`
- `EncabezadoPantalla` con volver y la lista de `TarjetaAnuncio`, del más nuevo al más viejo (D17).
- Los que esta persona no vio llevan borde izquierdo morado y la pastilla «NUEVO».

### Aviso emergente · `src/components/AnuncioEmergente.tsx`
- Cuando llega un anuncio que esta persona no vio, aparece encima de la app en tiempo real. Al cerrarlo, o al abrir la lista, queda visto.
- «Visto» se guarda en el teléfono (AsyncStorage, `anuncios:ultimoVisto`): no se escribe en Firestore.

## Reglas
- La app solo lee `anuncios` (D16: los escribe el admin desde el panel, spec 07).
- Orden por `creado`, del más nuevo al más viejo (D17).

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] Un anuncio creado en el panel aparece en el Inicio y en la lista sin recargar la app. | Panel web + Expo Go (comprobado el 13 de diciembre de 2026). |
| [x] La lista va del más nuevo al más viejo. | Expo Go con 7 anuncios: 3 dic, 2 dic, 1 dic… (captura `docs/capturas/09-anuncios.jpg`, 13 de diciembre de 2026). |
| [x] Con la app abierta, un anuncio nuevo aparece como aviso emergente; al cerrarlo ya no vuelve a salir. | Panel web + Expo Go (comprobado el 13 de diciembre de 2026). |
| [x] Sin anuncios, el Inicio muestra el estado vacío con su texto. | Expo Go, borrando los anuncios desde el panel (comprobado el 13 de diciembre de 2026). |
| [x] Sin conexión, la sección muestra el error con «Reintentar». | Expo Go en modo avión (comprobado el 13 de diciembre de 2026). |

## Fuera de alcance
Notificaciones push con la app cerrada (H5.2, D18): necesitan `expo-notifications` y no funcionan en Expo Go desde el SDK 53; se prueban en un *development build*. Decisión del equipo (14 de diciembre de 2026): quedan para una versión futura (PRD D18); están en «Qué falta» del README.

## Dudas
1. «Visto» es por teléfono, no por cuenta: en otro teléfono los anuncios vuelven a salir como nuevos. Es la opción más simple y no escribe datos de la persona en Firestore.
