# Datos de prueba · Avance 3

Datos para cargar a mano en la consola de Firebase (Firestore → Iniciar colección), mientras no exista el panel de admin (spec 07). La consola no pasa por las reglas de seguridad.

Todo lo que está aquí es **de prueba**: los nombres de retos y actividades son ilustrativos y se reemplazan por los reales desde el panel.

## 1. `config/evento`

| Campo | Tipo | Valor |
| --- | --- | --- |
| `detallesRetosVisibles` | boolean | `false` |

Para probar la spec 02, cámbialo a `true` y vuelve a abrir la pestaña Retos.

## 2. `retos` (ID automático o el indicado)

| ID | `categoria` (string) | `nombre` (string) | `descripcionGeneral` (string) | `orden` (number) |
| --- | --- | --- | --- | --- |
| `reto-1` | Movilidad | Reto de prueba 1 | Descripción general de prueba del primer reto. | 1 |
| `reto-2` | Educación | Reto de prueba 2 | Descripción general de prueba del segundo reto. | 2 |
| `reto-3` | Salud | Reto de prueba 3 | Descripción general de prueba del tercer reto. | 3 |

Para comprobar el orden, crea `reto-3` antes que `reto-1`: la app debe mostrarlos por `orden`.

## 3. `retosDetalles` (mismo ID que el reto)

| ID | `detalles` (string) |
| --- | --- |
| `reto-1` | Detalles de prueba del reto 1: entregables, criterios y recursos. |
| `reto-2` | Detalles de prueba del reto 2: entregables, criterios y recursos. |
| `reto-3` | Detalles de prueba del reto 3: entregables, criterios y recursos. |

## 4. `agenda`

`dia` es `vie`, `sab` o `dom`. `hora` va en 24 horas con dos dígitos (`09:00`). `lugar` es uno de los 5 lugares del mapa, escrito igual: Casa Blanca, Salón Azul, Patio interno del Da Vinci, Calderón de la Barca, Shakespeare.

Cárgalas en desorden para comprobar que la app las ordena por hora.

| `dia` | `hora` | `actividad` | `lugar` |
| --- | --- | --- | --- |
| vie | 11:00 | Actividad de prueba 2 | Salón Azul |
| vie | 09:00 | Apertura y presentación de retos | Calderón de la Barca |
| vie | 15:00 | Actividad de prueba 3 | Casa Blanca |
| sab | 10:00 | Actividad de prueba 4 | Patio interno del Da Vinci |
| sab | 08:30 | Actividad de prueba 5 | Shakespeare |
| dom | 09:00 | Actividad de prueba 6 | Salón Azul |

Deja un día sin actividades si quieres ver el estado vacío (por ejemplo, borra las de `dom`).

## 5. `anuncios`

| `titulo` (string) | `mensaje` (string) | `creado` (timestamp) |
| --- | --- | --- |
| Nos vemos en 20 minutos | Nos vemos en 20 minutos en el Calderón de la Barca. | Fecha y hora de hoy |
| Anuncio de prueba | Texto de prueba que el admin escribe en el formulario. | Fecha de ayer |

## 6. `admins/{uid}`

Crea un documento vacío con el uid de la cuenta de admin (Authentication → Usuarios → UID). Solo hay una cuenta de admin (D25).

## Cómo probar «● AHORA» antes del evento

En `src/datos/agenda.ts`, cambia `FECHA_PRUEBA` por una fecha del evento, por ejemplo `new Date('2027-02-19T10:30:00')`. La actividad de las 09:00 del viernes se verá en curso. Vuelve a dejarla en `null` antes del commit.
