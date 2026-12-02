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

## Criterios de aceptación

- [ ] El saludo usa el nombre con el que me registré.
- [ ] La cuenta regresiva muestra los días que faltan para el 19 de febrero de 2027.
- [ ] «Próximo» muestra las 2 siguientes actividades según la fecha (o la fecha de prueba de la spec 03).
- [ ] El botón de perfil abre la pantalla de perfil de la spec 01.
- [ ] En la pantalla hay un solo dato en lima (la cuenta regresiva).

## Fuera de alcance

Último anuncio (E5), filas de jueces y mentores, auspiciantes (E6) y acceso a Nooby (E10).

## Dudas

