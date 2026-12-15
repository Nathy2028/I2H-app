# Spec 07 · Panel de admin (web)

- **Épica:** E11 · Panel de admin (H11.1 a H11.5)
- **Entrega:** Avance 3
- **Lee antes:** PRD D10, D16, D24, D25, S8–S11; DESIGN.md, sección 4 (nota del panel); spec 00 (modelo de datos).

## Qué es

La versión web de la app, desde la que la única cuenta de admin añade, edita y elimina el contenido. La app móvil no tiene ninguna opción de admin (D16), y los participantes no usan la web.

- **Tecnología:** el mismo proyecto Expo, abierto en el navegador (`react-native-web`). Decisión del equipo (1 de diciembre de 2026), en lugar del proyecto aparte con Vite en `admin/` que se planeó al principio: así se reutilizan el tema, los componentes y la conexión a Firebase.
- **Código:** `app/(admin)/panel.tsx` y `src/admin/`. En la web, `app/_layout.tsx` solo deja entrar a la cuenta de `admins/{uid}` y nunca muestra las pestañas de la app.
- **Estilo:** los mismos tokens de `src/tema/` y los mismos componentes (`CampoTexto`, `Boton`, `EstadoPantalla`).
- **Se ejecuta con:** `npx expo start --web` (o la tecla `w` en `npx expo start`).

## Pantallas

### Carga
- Mientras cargan las fuentes y Firebase revisa la sesión, el panel muestra el mismo splash de la app (`Splash` en `app/_layout.tsx`): Nooby pestañeando, el logo y la barra de carga sobre el brillo morado.
- Nooby es el splash art del equipo (`assets/nooby/nooby-splash.png` y `nooby-splash.json`, el mismo archivo que usa la app, sin copiarlo). En la web lo dibuja `src/components/NoobySplash.web.tsx`, sin PixelArt: el sheet va de fondo de un `div` con `image-rendering: pixelated`, a escala 3 (`medida.pixelSplash`: el dibujo mide 114 × 183 px), y solo se ve el dibujo de cada cuadro (x 21–58, y 2–62), que es lo que se centra.
- Cambia de cuadro con la `duration` de cada cuadro del JSON (2000, 100, 100, 100 y 100 ms), en bucle. Con `prefers-reduced-motion: reduce` se queda quieto en el cuadro 0.

### Ingreso
- Logo, título «Panel de admin», `Usuario` (el correo de la cuenta admin) y `Clave`, y el botón primario «Entrar al panel».
- Si la cuenta no es admin: «✕ Esta cuenta no tiene acceso al panel.» y se cierra la sesión.

### Panel
- Menú lateral con las secciones: **Anuncios, Retos, Agenda, Jurado, Mentores, Auspiciantes y Clave de mentorías**, y «Cerrar sesión». En pantallas angostas el menú pasa arriba.
- Cada sección tiene dos partes:
  1. **Formulario** para añadir. Al tocar «Editar» en un elemento de la lista, el mismo formulario se llena con sus datos y el botón cambia a «Guardar cambios», con un botón texto «Cancelar».
  2. **Lista** de lo que ya está cargado, con «Editar» y «Eliminar» en cada fila. «Eliminar» pide confirmación en la misma fila («¿Eliminar? Sí / No»), sin ventanas emergentes del navegador.
- Al guardar: mensaje «✓ Guardado» y la lista se actualiza sola.
- Campos obligatorios marcados; si falta uno, mensaje «✕ Completa este campo» debajo del campo.

## Formularios por sección

| Sección | Campos | Colección | Notas |
| --- | --- | --- | --- |
| Anuncios | Título, Mensaje | `anuncios` (+ `creado`) | Lista del más nuevo al más viejo. El envío como notificación push queda para una versión futura (H5.2, PRD D18) |
| Retos | Categoría, Nombre, Descripción general, Detalles, Orden | `retos` y `retosDetalles` (mismo id) | Arriba de la lista, un interruptor «Mostrar detalles de los retos en la app» que cambia `config/evento.detallesRetosVisibles` (D24), con texto que dice si está activo |
| Agenda | Día (Vie 19, Sáb 20, Dom 21), Hora (HH:MM, 24 h), Actividad, Lugar (lista con los 5 lugares) | `agenda` | Lista agrupada por día y ordenada por hora (S11) |
| Jurado | Nombre, URL de la foto, Credenciales, Orden | `jueces` | En la app se ven en la sección «Jurado» del Inicio y en la página de cada juez (spec 05) |
| Mentores | Nombre, Foto, Cargo y empresa, Teléfono, Sobre el mentor, Horarios (bloques: Día, Horario con guion «12:00-14:00» y uno o varios Lugares de los 5 del mapa), Disponible | `mentores` (`bloques` como lista), teléfono en `mentoresContacto` | Ver duda 16 |
| Auspiciantes | Nombre, Logo, Descripción, Sitio web (opcional, con https://), Orden | `auspiciantes` | Lista inicial: NTT DATA, Cursor y Supabase (O3) |
| Clave de mentorías | Nueva clave (mínimo 6 caracteres, S10) | `privado/mentorias` (`clave`) | Muestra la clave actual oculta («I2H-••••») con «Mostrar». Cambiarla no deshabilita cuentas (S9) |

Las fotos y los logos se cargan por **URL** en esta entrega. Subir archivos necesita Firebase Storage, que en proyectos nuevos requiere el plan de pago (Blaze); se decide después.

## Seguridad

- La cuenta admin es un usuario de Firebase Auth cuyo uid está en `admins/{uid}`. Ese documento se crea a mano una sola vez en la consola (D25).
- Actualizar `firestore.rules`:
  - Quien está en `admins` puede leer y escribir `retos`, `retosDetalles`, `config`, `agenda`, `anuncios`, `jueces`, `mentores`, `auspiciantes` y `privado`.
  - Los usuarios de la app solo leen esas colecciones (salvo `privado`, que nadie más lee) y `retosDetalles` solo cuando `config/evento.detallesRetosVisibles == true`.
  - Nadie escribe en `admins` desde la app ni desde el panel.

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] `npx expo start --web` abre el panel en el navegador. | Comprobado en el navegador. |
| [x] Solo la cuenta que está en `admins` puede entrar; otra cuenta ve el mensaje de error y no entra. | Comprobado: una cuenta de participante no entra; `admin@interact2hack.com` sí. |
| [x] En cada una de las 7 secciones puedo añadir, editar y eliminar, y el cambio se ve en la lista. | Comprobado en Anuncios, Retos, Agenda, Jurado, Mentores y Auspiciantes, con «✓ Guardado» y «¿Eliminar? Sí / No»; en Clave de mentorías la clave cambia. |
| [x] Un reto añadido desde el panel aparece en la pestaña Retos de la app al actualizar. | Comprobado en Expo Go; aparece sin actualizar, por la escucha en tiempo real. |
| [x] Al activar «Mostrar detalles de los retos en la app», la app muestra «● DETALLES ABIERTOS» y los detalles. | Comprobado en Expo Go; al desactivarlo, los detalles dejan de verse. |
| [x] Una actividad añadida aparece en la agenda de la app, en su día y ordenada por hora. | Comprobado: la actividad añadida desde el panel aparece en la agenda. El orden por día y hora es el mismo código comprobado en la spec 03. |
| [x] En Mentores, un horario se añade con día, horario con guion (12:00-14:00) y uno o varios lugares; un horario con coma, al revés, sin lugares o que se cruza con otro del mismo día muestra el error en ese bloque y no se guarda. | Comprobado en el panel; las reglas tienen autoprueba: `npm run prueba:horarios`. |
| [x] La página del mentor en la app muestra los horarios agrupados por día («SÁB 20» y debajo «12:00-14:00 · Salón Azul, Casa Blanca»), y su tarjeta del Inicio muestra solo los días. | Comprobado en Expo Go. |
| [x] Un usuario normal de la app no puede escribir en ninguna colección del panel (probarlo desde la app: debe fallar por permisos). | Comprobado con una cuenta de participante contra el proyecto real: escribir en `retos` y crearse en `admins` da 403. |
| [x] Nadie fuera del admin puede leer `privado/mentorias`. | Participante: 403. Admin: 200. |
| [x] El panel usa los colores, fuentes y esquinas rectas de DESIGN.md, y todos los campos tienen etiqueta. | Revisado en `app/(admin)/`, `app/(auth)/` y `src/admin/`: ningún color en hexadecimal ni tamaño suelto; todo sale de `src/tema/`. Las esquinas son rectas, salvo el marco redondo de las fotos (avatar). `CampoTexto`, `Selector`, `CampoImagen` e `Interruptor` muestran su etiqueta y la dan al lector de pantalla. |
| [x] La carga del panel usa el splash art de Nooby con CSS (`image-rendering: pixelated`, escala 3, recorte x 21–58, y 2–62) y no PixelArt. | Comprobado con `npx expo export --platform web`: Metro usa `NoobySplash.web.tsx` y publica el mismo `assets/nooby/nooby-splash.png`. `npx tsc --noEmit` sin errores. |
| [x] Los cuadros cambian con la `duration` del JSON, en bucle, y con `prefers-reduced-motion` se ve el cuadro 0 quieto. | Revisado en el código: `useCuadroSplash` en `src/components/cuadroSplash.ts` lee las duraciones de `nooby-splash.json`. |
| [x] En el navegador, Nooby se ve nítido y pestañea cada 2 s. | Comprobado con `npx expo start --web`. |

## Fuera de alcance

Envío de notificaciones push (E5), subir imágenes a Storage, varias cuentas de admin (D25), reservas de mentorías desde la app (E7).

## Dudas

15. **Revisión del 13 de diciembre de 2026.** Si falla guardar «Mostrar detalles de los retos en la app», ahora se ve «✕ No pudimos guardar…» (antes no se avisaba nada). Si falla leer la clave de mentorías, el error tiene «Reintentar».

1. **Dónde vive el panel.** El equipo decidió que el panel es la versión web de la misma app Expo, no un proyecto aparte en `admin/` con Vite. Se actualizaron AGENTS.md y esta spec.
2. **Nombres de los campos en Firestore** (la tabla dice las etiquetas, no las claves). Se usaron: `jueces` → `nombre`, `foto`, `credenciales`, `orden`; `mentores` → `nombre`, `foto`, `cargo`, `sobre`, `bloques` (lista de `{ dia, desde, hasta, lugares }`, ver duda 16; antes eran `dia`, `lugar` y `horarios`), `disponible`; `auspiciantes` → `nombre`, `logo`, `descripcion`, `url` (opcional), `orden`. Las specs de E6 y E7 deben leer estos nombres.
3. **Fotos y logos** son opcionales: sin foto, la app mostrará las iniciales (DESIGN.md, `TarjetaPersona`).
5. **Imágenes como archivo (pedido del equipo).** Foto de jurado y mentores, y logo de auspiciantes, se eligen como archivo en lugar de URL. Firebase Storage exige el plan Blaze en proyectos nuevos, así que el panel reduce la imagen a 256 px en el navegador y la guarda como data URI dentro del documento de Firestore (límite 1 MB por documento; cada imagen pesa unos 20–60 KB). Si se activa Blaze, conviene pasarlas a Storage.
6. **Mentores disponibles (pedido del equipo).** Campo `disponible` (bool) en `mentores`, con un interruptor en el formulario y otro directo en cada fila de la lista. El Inicio de la app muestra la sección «Mentores disponibles» con los que están activos.
7. **Participantes (pedido del equipo).** Nueva sección «Participantes», solo lectura: nombre, correo, reto, estado de la cuenta, mentorías y fecha de registro, agrupados por reto. La contraseña nunca está en Firestore (la guarda Firebase Auth). Las reglas ahora dejan al admin leer `usuarios`.
8. **Actualización en vivo.** La app escucha Firestore en tiempo real (`src/datos/escuchar.ts`): lo que se cambia en el panel aparece en la app sin recargar.
9. **Cambio de reto con aprobación (pedido del equipo).** El participante elige su reto una vez (paso 2 del registro). Después, cambiarlo desde el perfil crea una solicitud (`usuarios/{uid}.retoSolicitado`) y la app muestra el aviso «! Cambio de reto por aprobar» en el perfil y el Inicio. En «Participantes», el admin la aprueba o la rechaza. Las reglas impiden que el participante cambie `reto` por su cuenta.
10. **Anuncios en la app (pedido del equipo, prioridad).** Sección «Anuncios» en el Inicio (el último, con «Ver todos»), pantalla `app/anuncios.tsx` y aviso emergente en tiempo real cuando llega uno que esa persona no ha visto (se recuerda en el teléfono con AsyncStorage). Las notificaciones push quedan para una versión futura (H5.2, PRD D18).
11. **Panel en pantallas angostas.** El menú lateral pasa a un menú desplegable (hamburguesa).
12. **Pedir mentoría (pedido del equipo; adelanta E6 y E7).** Las tarjetas de «Mentores disponibles» abren `app/persona/[tipo]/[id].tsx` con la foto, el cargo, la descripción, el día, el lugar y los horarios, y el botón «Pedir mentoría». El participante escribe la clave de mentorías y, si es correcta, ve el teléfono del mentor con «Llamar» y «Escribir por WhatsApp». Sin Cloud Functions (piden Blaze), la seguridad está en las reglas: el pedido `solicitudesMentoria/{uid}_{mentor}` solo se crea si su `clave` coincide con `privado/mentorias`, y `mentoresContacto/{mentor}` (el teléfono, que se carga en el formulario de Mentores) solo lo lee quien ya tiene un pedido. El panel tiene la sección «Pedidos de mentoría» (solo lectura, agrupada por mentor). Cada participante pide una vez por mentor; después ve el contacto directo. Esto reemplaza la idea de «reservar horario» de DESIGN.md por un contacto directo.
4. **Proyecto de Firebase.** Se cambió al proyecto propio del equipo, `interact2hack-2027`, creado con el Firebase CLI. La cuenta de admin es `admin@interact2hack.com`.
13. **Carga del panel con el splash art (pedido del equipo, 12 de diciembre de 2026).** El pedido hablaba de una carpeta `admin/` con Vite, pero el panel es Expo web (ver «Qué es»). Su pantalla de carga ya era el `Splash` de la app, así que no se creó otra: el mismo componente `NoobySplash` tiene una versión web (`NoobySplash.web.tsx`, que Metro elige solo en el navegador) con CSS en lugar de PixelArt. La URL del PNG sale de `expo-asset`, que se declaró en `package.json` (ya venía instalado con Expo; `npx expo install` también lo agregó a los plugins de `app.json`). Los datos del sheet (cuadros, duraciones y recorte) los comparten la app y el panel en `src/components/cuadroSplash.ts`.
14. **Auspiciantes en el Inicio (pedido del equipo, 13 de diciembre de 2026; adelanta E6).** El Inicio muestra, después de «Anuncios», un banner (`BannerAuspiciantes`) con un auspiciante a la vez: pasa solo cada 5 s y se desliza con el dedo; no rota con un solo auspiciante, mientras se arrastra, con lector de pantalla ni con «reducir movimiento» del sistema. Sin auspiciantes, la sección no aparece. Tocarlo abre `app/persona/auspiciante/[id]` con el logo, la descripción y, si el auspiciante tiene sitio web, el botón «Visitar sitio web», que lo abre en el navegador del teléfono. El formulario de Auspiciantes suma «Sitio web» (`url`, opcional): el panel solo guarda direcciones `https://` con dominio, y la app solo abre esas. Diseño: `docs/superpowers/specs/2026-12-13-auspiciantes-design.md`.
16. **Horarios de mentores por día y lugar (pedido del equipo, 13 de diciembre de 2026).** La mayoría de los mentores estará los 3 días, en horas y lugares distintos. Cada mentor tiene `bloques`: una lista de `{ dia: 'vie' | 'sab' | 'dom', desde: 'HH:MM', hasta: 'HH:MM', lugares: [...] }`, con uno o varios de los 5 lugares del mapa (el admin no crea lugares nuevos). En el panel, el horario se escribe con guion («12:00-14:00»), nunca con comas; un horario con otro formato, con la segunda hora antes de la primera, sin lugares o que se cruza con otro bloque del mismo día (pegados, como 12:00-14:00 y 14:00-16:00, sí valen) muestra el error en ese bloque. La app muestra los bloques agrupados por día en la página del mentor y solo los días en su tarjeta del Inicio. Se mantiene el contacto directo con la clave (duda 12): no hay reservas por turnos, y los pedidos ya guardados no cambian. Los mentores del formato anterior (`dia`, `lugar`, `horarios`) no muestran horarios hasta que el admin los edita; al guardarlos, el panel borra esos campos. Las reglas están en `src/datos/horariosMentores.ts`, con su autoprueba (`npm run prueba:horarios`).
