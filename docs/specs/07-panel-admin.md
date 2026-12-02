# Spec 07 · Panel de admin (web)

- **Épica:** E11 · Panel de admin (H11.1 a H11.5)
- **Entrega:** Avance 3
- **Lee antes:** PRD D10, D16, D24, D25, S8–S11; DESIGN.md, sección 4 (nota del panel); spec 00 (modelo de datos).

## Qué es

Una página web aparte, en la carpeta `admin/` del mismo repositorio, desde la que la única cuenta de admin añade, edita y elimina el contenido de la app. La app móvil no tiene ninguna opción de admin (D16).

- **Tecnología:** React + TypeScript con Vite, y el SDK web de Firebase, conectado al **mismo proyecto de Firebase** que la app.
- **Estilo:** los mismos tokens de DESIGN.md (`admin/src/tema.css` con variables CSS copiadas de `src/tema/index.ts`), Bungee y DM Sans, esquinas rectas y fondo oscuro.
- **Se ejecuta con:** `cd admin && npm install && npm run dev`.

## Pantallas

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
| Anuncios | Título, Mensaje | `anuncios` (+ `creado`) | Lista del más nuevo al más viejo. El envío como notificación se agrega en la entrega final (E5) |
| Retos | Categoría, Nombre, Descripción general, Detalles, Orden | `retos` y `retosDetalles` (mismo id) | Arriba de la lista, un interruptor «Mostrar detalles de los retos en la app» que cambia `config/evento.detallesRetosVisibles` (D24), con texto que dice si está activo |
| Agenda | Día (Vie 19, Sáb 20, Dom 21), Hora (HH:MM, 24 h), Actividad, Lugar (lista con los 5 lugares) | `agenda` | Lista agrupada por día y ordenada por hora (S11) |
| Jurado | Nombre, URL de la foto, Credenciales, Orden | `jueces` | |
| Mentores | Nombre, URL de la foto, Cargo y empresa, Sobre el mentor, Día de mentorías, Lugar, Horarios (separados por comas: «10:00, 10:20») | `mentores` (`horarios` como lista de textos) | El contenido final de la página del mentor está por definir (O9) |
| Auspiciantes | Nombre, URL del logo, Descripción, Orden | `auspiciantes` | Lista inicial: NTT DATA, Cursor y Supabase (O3) |
| Clave de mentorías | Nueva clave (mínimo 6 caracteres, S10) | `privado/mentorias` (`clave`) | Muestra la clave actual oculta («I2H-••••») con «Mostrar». Cambiarla no deshabilita cuentas (S9) |

Las fotos y los logos se cargan por **URL** en esta entrega. Subir archivos necesita Firebase Storage, que en proyectos nuevos requiere el plan de pago (Blaze); se decide después.

## Seguridad

- La cuenta admin es un usuario de Firebase Auth cuyo uid está en `admins/{uid}`. Ese documento se crea a mano una sola vez en la consola (D25).
- Actualizar `firestore.rules`:
  - Quien está en `admins` puede leer y escribir `retos`, `retosDetalles`, `config`, `agenda`, `anuncios`, `jueces`, `mentores`, `auspiciantes` y `privado`.
  - Los usuarios de la app solo leen esas colecciones (salvo `privado`, que nadie más lee) y `retosDetalles` solo cuando `config/evento.detallesRetosVisibles == true`.
  - Nadie escribe en `admins` desde la app ni desde el panel.

## Criterios de aceptación

- [ ] `npm run dev` dentro de `admin/` abre el panel en el navegador.
- [ ] Solo la cuenta que está en `admins` puede entrar; otra cuenta ve el mensaje de error y no entra.
- [ ] En cada una de las 7 secciones puedo añadir, editar y eliminar, y el cambio se ve en la lista.
- [ ] Un reto añadido desde el panel aparece en la pestaña Retos de la app al actualizar.
- [ ] Al activar «Mostrar detalles de los retos en la app», la app muestra «● DETALLES ABIERTOS» y los detalles.
- [ ] Una actividad añadida aparece en la agenda de la app, en su día y ordenada por hora.
- [ ] Un usuario normal de la app no puede escribir en ninguna colección del panel (probarlo desde la app: debe fallar por permisos).
- [ ] Nadie fuera del admin puede leer `privado/mentorias`.
- [ ] El panel usa los colores, fuentes y esquinas rectas de DESIGN.md, y todos los campos tienen etiqueta.

## Fuera de alcance

Envío de notificaciones push (E5), subir imágenes a Storage, varias cuentas de admin (D25), reservas de mentorías desde la app (E7).

## Dudas

