# Uso de IA

Usamos **Claude** (Anthropic) en todo el proyecto: Claude en el chat para los documentos del Avance 1 y 2, y **Claude Code** como agente para construir la app. El agente sigue [AGENTS.md](../AGENTS.md) (que [CLAUDE.md](../CLAUDE.md) importa) y la skill del proyecto [.claude/skills/cerrar-spec](../.claude/skills/cerrar-spec/SKILL.md). El equipo revisó y aprobó cada resultado antes del commit.

## 1. Documentos (Avance 1 y 2)

| Parte | Qué generó la IA | Qué hizo o corrigió el equipo |
| --- | --- | --- |
| Respuestas del cliente | Pasó a Markdown la tabla del Avance 1 con las respuestas anotadas en la sesión. | Las aclaraciones posteriores (A1–A25) las dio el equipo después de confirmarlas con el cliente. |
| PRD | Redactó el borrador a partir de `respuestas.md`. Luego lo revisó como un socio de producto escéptico y encontró huecos: contradicciones, preguntas perdidas, inventos y reglas vagas. | El equipo respondió cada hueco y Claude aplicó las correcciones. Cada decisión cita la respuesta del cliente de la que sale. La lista de huecos (`revision.md`) se quitó en `d9d166d1`, cuando ya estaba resuelta; ver el historial de cambios del PRD. |
| Sistema de diseño | En lugar de Stitch (plan B del taller), exploró la identidad a partir del brief, las referencias y el brandboard del cliente: bocetos de pantallas y borradores del brand board y de DESIGN.md. Calculó los contrastes de la tabla de colores. | El equipo eligió la tipografía, mantuvo las esquinas rectas y limitó el estilo pixel a Nooby y a detalles pequeños. |
| Imágenes | Quitó el fondo negro al Nooby, extrajo el logo y el ícono del brandboard del cliente e incrustó las imágenes en el brand board. | El Nooby en pixel art lo dibujó Nathalia. |
| Historias y specs | Redactó las épicas, las historias con sus criterios y las specs 00 a 07 a partir del PRD. | El equipo revisó el alcance de cada spec y sus «Fuera de alcance». |

## 2. Construcción con Claude Code

### Cómo le pedimos el trabajo

El flujo de AGENTS.md: una spec a la vez, plan corto, visto bueno, código, comprobación de cada criterio y commit `feat: spec NN …`. Ejemplos de prompts reales (el equipo escribe en español):

- «cual es el siguiente paso en la app» → el agente revisó el repositorio y encontró que las specs 02, 03 y 05 estaban construidas pero sin comprobar.
- «sigamos con la siguiente spec» / «sigamos entonces con la 00 luego la 06 y por ultimo la 04» → el agente leyó cada spec, revisó el código contra sus criterios y nos dio una lista de pruebas para hacer en Expo Go.
- «quiero corregir algunas cosas: Los jueces no se ven en la aplicacion / Los mentores deben de poder escoger todos los días … varios lugares … las horas por - / horarios por dia tipo el sabado de 12:00-14:00 y de 16:00-17:00 en el salon azul y el casa blanca» → el agente nos hizo preguntas antes de tocar nada y propuso un plan por partes.
- «Muéstrame el plan de cada parte antes de cambiar archivos.» y «Aprobado, con un ajuste: si dos bloques del mismo mentor se cruzan el mismo día … que sea un error en el bloque que se cruza. Agrégalo a la autoprueba.»
- «cumple con todo» + la rúbrica de la entrega final → el agente auditó el repositorio contra la rúbrica.
- Respuestas con lo que vimos en el teléfono, por ejemplo: «En modo avión sale reintentar. Y sin retos sí se ve Nubi.», «Salió denegado.» (prueba de reglas en la consola de Firebase).

### Qué generó el agente

- La base (tema, componentes de DESIGN.md, navegación), el acceso, los retos, la agenda, el Inicio, Nooby, el panel de admin, el perfil y la eliminación de cuenta, y las reglas de Firestore.
- El mapa 3D del campus (spec 04): diseño y plan en [docs/superpowers/](superpowers/), datos del campus desde OpenStreetMap, rutas a pie con niveles y una autoprueba de 113 casos (`npm run prueba:mapa`).
- El jurado en la app y los horarios de mentores por día y lugar, con autoprueba (`npm run prueba:horarios`).
- Las specs 08 a 11, las tablas criterio → verificación de todas las specs, el historial de cambios del PRD, este documento y el README.

### Qué corregimos o decidimos nosotros

| Qué pasó | Corrección |
| --- | --- |
| Sin internet, las pantallas mostraban «no hay retos» en lugar de un error. El agente lo encontró al revisar la spec 02: Firestore entrega una lista vacía desde la caché en vez de un error. | Una lista vacía que viene de la caché se trata como error y se ve «Reintentar». Lo comprobamos en modo avión. |
| «● AHORA», «Próximo» y la cuenta regresiva no cambiaban si la pestaña seguía abierta. | Un reloj que se renueva cada minuto (`useAhora`). Lo probamos con una fecha falsa del evento y luego se quitó. |
| El panel no avisaba si fallaba el interruptor de detalles, y el error de la clave de mentorías no tenía «Reintentar». | Mensaje de error y botón «Reintentar». |
| El jurado se cargaba en el panel, pero no se veía en la app. | Sección «Jurado» en el Inicio y página de juez. |
| Los mentores tenían un solo día, un solo lugar y las horas separadas por coma. | Bloques por día con varios lugares y horas con guion. Decidimos usar solo los 5 lugares del mapa, mantener el contacto directo con la clave (sin reservar turnos; PRD D15) y marcar como error dos bloques que se cruzan el mismo día. |
| La primera versión de «Eliminar mi cuenta» se podía quedar cargando sin internet. | El agente cambió el diseño antes de que lo probáramos. Ahora espera como máximo 15 segundos y avisa si no pudo. Al registrarse otra vez con el mismo correo, la cuenta se reactiva si la contraseña es la anterior; la decisión fue nuestra. |
| El agente marcaba criterios como cumplidos solo con revisar el código. | Regla: un criterio se marca `[x]` solo con evidencia (prueba en Expo Go, autoprueba o consola de Firebase). Los que no pudimos probar quedan sin marcar con su nota. |
| El criterio «`.env` no está en git» de la spec 00 estaba marcado. | Se desmarcó: `.env` se subió por error en `689c571d`. Después de hablarlo en el equipo se sacó con `git rm --cached` y se volvió a marcar, con la evidencia de `git ls-files`. |
| Los anuncios en la app, las páginas de jurado, mentores y auspiciantes y las mentorías se construyeron como pedidos del equipo dentro de las specs 05 y 07 (anotados en sus «Dudas»), sin spec propia. | Se escribieron las specs 09 a 11 después, con una nota de trazabilidad en cada una, para que cada historia construida tenga su spec. Lo dejamos dicho aquí en lugar de esconderlo. |

### Lo que la IA no hizo

- No conoce el campus: las pruebas del GPS y de las rutas las hicimos en la USFQ.
- No probó la app en un teléfono: cada criterio visual o de uso lo comprobamos en Expo Go (Android e iOS) y le contamos el resultado.
- La configuración de Firebase nunca se pegó en el chat del agente.
