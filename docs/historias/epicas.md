# Épicas e historias · App Interact2Hack 2027

- **Fuente:** [PRD](../prd/interact2hack.md). Cada historia cita las decisiones (D), supuestos (S) o puntos abiertos (O) de los que sale.
- **Formato:** «Como [rol], quiero [acción], para [beneficio]», con criterios de aceptación que se pueden comprobar en la app.
- **Prioridad:** sale de la sección 6 del PRD. La columna «Entrega» propone el orden de trabajo del equipo: **A3** = avance funcional del 3 de diciembre; **Final** = presentación final.

## Resumen

| Épica | Qué cubre | Entrega | Spec |
| --- | --- | --- | --- |
| E0 · Base de la app | Proyecto Expo, tema, componentes, navegación, splash, Firebase | A3 | [00](../specs/00-base.md) |
| E1 · Acceso | Registro, inicio de sesión, recuperar contraseña, cerrar sesión | A3 (correo) · Final (Google) | [01](../specs/01-acceso.md) |
| E2 · Retos | Lista de retos, detalle y activación de detalles | A3 | [02](../specs/02-retos.md) |
| E3 · Agenda | Actividades por día | A3 | [03](../specs/03-agenda.md) |
| E4 · Mapa | Plano 3D con los 5 lugares, tu ubicación y la ruta a pie | Final (A26) | [04](../specs/04-mapa.md) |
| E5 · Anuncios | Lista de anuncios y notificaciones | Final | [09](../specs/09-anuncios.md) (las notificaciones push, H5.2, quedan para una versión futura) |
| E6 · Personas | Páginas de jueces, mentores y auspiciantes | Final | [10](../specs/10-personas.md) |
| E7 · Mentorías | Clave del evento y contacto directo con el mentor | Final | [11](../specs/11-mentorias.md) |
| E8 · Perfil y cuenta | Editar datos y desactivar la cuenta | Final | [08](../specs/08-perfil-cuenta.md) (H8.1 se construyó con la [01](../specs/01-acceso.md)) |
| E9 · Inicio | Pantalla de inicio que reúne lo demás | A3 (versión simple) · Final | [05](../specs/05-inicio.md) |
| E10 · Cuida a Nooby | Tamagotchi de Nooby (propuesta del equipo) | A3 | [06](../specs/06-nooby.md) |
| E11 · Panel de admin | Página web con un formulario por sección para añadir y editar | A3 | [07](../specs/07-panel-admin.md) |

Para el 3 de diciembre, el contenido se carga y se edita desde el panel de admin (E11). El mapa pasa a la entrega final, como se acordó con el cliente (A26).

---

## E0 · Base de la app

**H0.1** Como usuario, quiero que la app se vea con la identidad del Interact2Hack, para reconocer el evento.
- [ ] Todas las pantallas usan los tokens de `src/tema/` y las fuentes Bungee, DM Sans y Press Start 2P.
- [ ] El fondo es `colores.fondo` en todas las pantallas.

**H0.2** Como usuario, quiero ver a Nooby y el logo al abrir la app, para saber que estoy en la app del evento. (D23)
- [ ] Al abrir la app aparece el splash con Nooby y el logo mientras cargan las fuentes y la sesión.

**H0.3** Como usuario, quiero moverme entre las secciones principales con una barra inferior, para encontrar todo rápido.
- [ ] La barra tiene 5 pestañas: Inicio, Agenda, Retos, Mapa y Nooby.
- [ ] La pestaña activa se ve con texto blanco, ícono lima y un punto lima.

## E1 · Acceso

**H1.1** Como persona interesada en el evento, quiero crear una cuenta con mi nombre, correo y contraseña, para entrar a la app aunque no esté inscrita. (D1, D3)
- [ ] El registro pide solo nombre, correo y contraseña, y la aceptación de términos (S3).
- [ ] Con datos válidos, se crea la cuenta y entro a la app.
- [ ] Si el correo ya existe, veo un mensaje de error con «✕» que dice qué hacer.

**H1.2** Como usuario registrado, quiero iniciar sesión con mi correo y contraseña, para ver el contenido. (D2, D4)
- [ ] Sin sesión, la app solo muestra iniciar sesión y crear cuenta.
- [ ] Con correo y contraseña correctos, entro al Inicio.
- [ ] Si cierro y vuelvo a abrir la app, sigo con la sesión iniciada.

**H1.3** Como usuario, quiero recuperar mi contraseña por correo, para volver a entrar si la olvido. (D27)
- [ ] Desde iniciar sesión hay un enlace «¿Olvidaste tu contraseña?».
- [ ] Al escribir mi correo, recibo un correo para cambiar la contraseña y la app me confirma con «✓».

**H1.4** Como usuario, quiero iniciar sesión con mi cuenta de Google, para no crear otra contraseña. (D4) · *Final*
- [x] Hay un botón «Continuar con Google» que crea la cuenta o inicia sesión. — *Hecha con la [spec 12](../specs/12-cuenta-google.md), solo en la APK de Android (no en Expo Go ni en iPhone).*

**H1.5** Como usuario, quiero cerrar sesión, para salir de la app en un teléfono compartido.
- [ ] Desde el perfil puedo cerrar sesión y vuelvo a iniciar sesión.

## E2 · Retos

**H2.1** Como usuario, quiero ver la descripción general de todos los retos antes del evento, para elegir el mío. (D9)
- [ ] La pestaña Retos lista cada reto con su categoría, nombre y descripción general (S2).
- [ ] Mientras los detalles no están activos, cada reto muestra la pastilla «DETALLES EL 19 FEB».

**H2.2** Como usuario, quiero ver los detalles de cada reto desde el día que empieza el hackatón, para empezar a trabajar. (D24)
- [ ] Cuando el admin activa los detalles, cada reto muestra «● DETALLES ABIERTOS» y su página muestra los detalles.
- [ ] Antes de eso, los detalles no se pueden leer, ni en pantalla ni consultando la base de datos.

**H2.3** Como organización, quiero cambiar los retos sin publicar otra versión de la app. (D10)
- [ ] Un reto agregado o editado en Firestore aparece en la app al volver a abrir la pestaña.

## E3 · Agenda

**H3.1** Como usuario, quiero ver las actividades de cada día del evento, para saber qué pasa y dónde. (D7, D8)
- [ ] La agenda tiene un selector Vie 19, Sáb 20 y Dom 21.
- [ ] Cada actividad muestra hora, nombre y lugar, ordenadas por hora (S1, S11).
- [ ] Todos los usuarios ven la misma agenda.

**H3.2** Como usuario, quiero ver qué actividad está pasando ahora, para no perdérmela.
- [ ] Durante el evento, la actividad en curso tiene borde lima y la pastilla «● AHORA».

**H3.3** Como usuario, quiero ir del lugar de una actividad al mapa, para llegar.
- [ ] Cada actividad tiene «Cómo llegar», que abre el mapa con ese lugar marcado.

## E4 · Mapa · *Final (A26)*

**H4.1** Como usuario, quiero ver un plano con los lugares del evento, para ubicarme en el campus. (D11, S12)
- [ ] El mapa muestra los 5 lugares: Casa Blanca, Salón Azul, patio interno del Da Vinci, Calderón de la Barca y Shakespeare.
- [ ] Al tocar un punto o un lugar de la lista, ese lugar queda marcado en lima y su nombre aparece debajo del plano.

**H4.2** Como usuario, quiero ver cómo llegar a un lugar desde donde estoy parado, para no perderme en el campus. (S12)
- [ ] Al tocar un lugar en el mapa, el mapa dibuja la ruta a pie desde mi ubicación, con las gradas, rampas y el puente a su nivel; el lector de pantalla la lee en pasos.
- [ ] Sin permiso de ubicación o fuera del campus, la ruta sale de la entrada principal y la app me lo avisa.

## E5 · Anuncios · *Final*

**H5.1** Como usuario, quiero ver los anuncios de la organización, del más nuevo al más viejo. (D16, D17)
**H5.2** Como usuario, quiero recibir los anuncios como notificación aunque tenga la app cerrada. (D18) — *Versión futura (decisión del equipo, 14 de diciembre de 2026), si la organización decide usar la app en el evento real: necesita `expo-notifications`, un development build y un servicio de envío, y no es necesaria para la demo. Los anuncios sí llegan dentro de la app ([spec 09](../specs/09-anuncios.md)).*

## E6 · Personas · *Final*

**H6.1** Como usuario, quiero ver la página de cada juez con su foto, nombre y credenciales. (D12)
**H6.2** Como usuario, quiero ver la página de cada mentor. (D14, O9)
**H6.3** Como usuario, quiero ver la página de cada auspiciante. (D13, O9)

## E7 · Mentorías · *Final*

**H7.1** Como usuario, quiero ingresar la clave del evento una sola vez, para habilitar las mentorías en mi cuenta. (S8, S9, S10)
**H7.2** Como usuario habilitado, quiero reservar un horario libre con un mentor. (D15) — *Reemplazada por el contacto directo: con la clave, el participante ve el teléfono del mentor (decisión del equipo, spec 07 duda 12; PRD D15 actualizado; spec 11).*

## E8 · Perfil y cuenta · *Final*

**H8.1** Como usuario, quiero editar mi nombre de usuario, mi correo y mi contraseña. (D20)
**H8.2** Como usuario, quiero eliminar mi cuenta; si vuelvo con el mismo correo, se reactiva. (D26)

## E9 · Inicio

**H9.1** Como usuario, quiero un inicio con el último anuncio, lo próximo de la agenda y accesos a jueces, mentores y auspiciantes. (propuesta del equipo: A25)
- *A3:* versión simple con lo próximo de la agenda y accesos a Retos y Mapa.

## E10 · Cuida a Nooby · propuesta del equipo (P1, A23, A25)

**H10.1** Como usuario, quiero alimentar, jugar y cuidar a Nooby, para que esté feliz.
- [ ] La pestaña Nooby muestra la consola con Nooby y tres barras: comida, diversión y cuidado.
- [ ] «Comer», «Jugar» y «Cuidar» suben su barra.

**H10.2** Como usuario, quiero que Nooby se ponga triste si no lo atiendo, para tener una razón para volver a la app.
- [ ] Las barras bajan con el tiempo, aunque la app esté cerrada.
- [ ] Cuando el promedio baja, Nooby se ve y se dice «triste».

**H10.3** Como usuario, quiero que mi Nooby sea el mismo en cualquier teléfono donde inicie sesión.
- [ ] El estado de Nooby se guarda en mi cuenta.

## E11 · Panel de admin

**H11.1** Como admin, quiero entrar al panel web con usuario y clave. (D16, D25)
**H11.2** Como admin, quiero cargar retos, agenda, jurado, mentores, auspiciantes y anuncios con un formulario por sección. (D10)
**H11.3** Como admin, quiero activar los detalles de los retos el día que empieza el hackatón. (D24)
**H11.4** Como admin, quiero definir la clave de mentorías. (S8)
**H11.5** Como admin, quiero editar o eliminar lo que ya cargué en cada sección. (D10)

Los criterios de aceptación de E11 están en la [spec 07](../specs/07-panel-admin.md).

---

## Puntos abiertos que bloquean historias

| Punto | Bloquea | Mientras tanto |
| --- | --- | --- |
| O2 · Lista de retos | E2 con datos reales | Retos de prueba en Firestore, marcados como «[Prueba]» |
| O4 · Cuenta del mentor | E7 | Se construye sin cuenta especial para el mentor |
| O9 · Contenido de mentores y auspiciantes | E6 | Página con nombre, foto o logo y un texto |
| O3 · Lista de auspiciantes | E6 | NTT DATA, Cursor y Supabase |
| O7, O10 · Datos personales | E8 | Desactivar la cuenta, sin borrar datos (D26) |
