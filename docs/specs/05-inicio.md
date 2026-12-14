# Spec 05 · Inicio (versión simple)

- **Épica:** E9 · Inicio (H9.1, versión simple)
- **Entrega:** Avance 3. La versión completa (último anuncio, jueces, mentores, auspiciantes y Nooby) llega con las épicas E5, E6 y E10.
- **Lee antes:** DESIGN.md, pantalla «Inicio»; specs 02 y 03.

## Pantalla · `app/(tabs)/index.tsx`

- Encabezado: logo (al menos 96 de ancho) a la izquierda y un botón circular de 48 a la derecha que abre el perfil (`accessibilityLabel` «Mi perfil»).
- Título «Hola, [nombre]» con el nombre de `usuarios/{uid}`.
- Tarjeta de cuenta regresiva (propuesta del equipo, A25): etiqueta «Interact2Hack 2027», los días que faltan para el 19 de febrero de 2027 en `texto.display` y color `acento`, y «19–21 de febrero · Campus USFQ». Durante el evento dice «Hoy es el hackatón»; después del evento, la tarjeta no aparece.
- Sección «Próximo» con las 2 siguientes actividades de la agenda (`TarjetaActividad`) y el botón texto «Ver agenda».
- Dos accesos con `Boton` secundario: «Ver retos» y «Cuida a Nooby».
- Sección «Jurado» (agregada el 13 de diciembre de 2026, adelanta H6.1), después de «Mentores disponibles»: una `TarjetaPersona` por juez (foto o iniciales, nombre y credenciales), ordenadas por `orden`, leídas de `jueces`. Si no hay jueces, la sección no aparece. Tocar una tarjeta abre `app/persona/juez/[id]` con la foto, el nombre, «Jurado» y las credenciales (D12).

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] El saludo usa el nombre con el que me registré. | Comprobado en Expo Go. |
| [x] La cuenta regresiva muestra los días que faltan para el 19 de febrero de 2027. | Cálculo comprobado: 13 dic 2026 → 68 días; 18 feb → 1 día; 19–21 feb → «Hoy es el hackatón»; desde el 22 la tarjeta no aparece. Se renueva cada minuto con `useAhora`. |
| [x] «Próximo» muestra las 2 siguientes actividades según la fecha (o la fecha de prueba de la spec 03). | Comprobado en Expo Go con `FECHA_PRUEBA` en el viernes 19 a las 10:30: salen las de las 09:00 y las 11:00; vuelta a `null`. Se renueva cada minuto con `useAhora`. |
| [x] El botón de perfil abre la pantalla de perfil de la spec 01. | Comprobado en Expo Go: el botón circular de 48, «Mi perfil», abre `/perfil`. |
| [x] Con jueces cargados en el panel, el Inicio muestra la sección «Jurado» por `orden`, y tocar un juez abre su página con foto (o iniciales), nombre y credenciales. Sin jueces, la sección no aparece. | Comprobado en Expo Go. |
| [x] En la pantalla hay un solo dato en lima (la cuenta regresiva). | Revisado en el código de todo el Inicio: el anuncio nuevo usa morado y las tarjetas de «Próximo» no llevan «● AHORA». La pestaña activa de la barra es aparte, según DESIGN.md. |

## Fuera de alcance

Último anuncio (E5), filas de jueces y mentores, auspiciantes (E6) y acceso a Nooby (E10).

## Dudas

- «Próximo» incluye la actividad que está en curso (todavía no termina), sin marcarla con «● AHORA» para no tener dos datos en lima.
- El Inicio ya trae partes de épicas posteriores (último anuncio, auspiciantes y mentores disponibles); el criterio del dato en lima se revisó con todas ellas.

