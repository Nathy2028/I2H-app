# Spec 11 · Mentorías (clave y contacto directo)

- **Épica:** E7 · Mentorías (H7.1; H7.2 reemplazada, ver abajo)
- **Entrega:** Final
- **Lee antes:** PRD D15 (con su actualización), S8, S9, S10; spec 07 (Clave de mentorías, Pedidos de mentoría y dudas 12 y 16); spec 10 (página del mentor).
- **Nota de trazabilidad:** esta parte se construyó como pedido del equipo durante la spec 07 (duda 12) y se documenta aquí como spec propia.

## Decisión
La reserva de un horario (H7.2) se reemplazó por el **contacto directo** (decisión del equipo, spec 07, duda 12; PRD D15 actualizado): con la clave de mentorías, el participante ve el teléfono del mentor. No hay turnos.

## Pantalla · página del mentor (`app/persona/mentor/[id]`)
- Botón «Pedir mentoría». Al tocarlo: texto que explica la clave, `CampoTexto` «Clave de mentorías», «Confirmar y ver el contacto» y «Cancelar».
- Clave correcta: «✓» con el teléfono del mentor, «Llamar» y «Escribir por WhatsApp». La próxima vez, el contacto se ve directo (no pide la clave otra vez).
- Clave incorrecta: «Esa clave no es la del evento. Revísala e inténtalo otra vez.»

## Seguridad (sin Cloud Functions)
- El pedido `solicitudesMentoria/{uid}_{mentor}` solo se crea si su `clave` coincide con `privado/mentorias` (reglas de Firestore). La clave real nunca se le envía al participante.
- `mentoresContacto/{mentor}` (el teléfono) solo lo lee quien ya tiene un pedido con ese mentor, o el admin.
- Nadie fuera del admin lee `privado/mentorias`.

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] Con la clave correcta, la página del mentor muestra su teléfono con «Llamar» y «Escribir por WhatsApp». | Expo Go, con la clave del panel (comprobado el 13 de diciembre de 2026). |
| [x] Con una clave incorrecta, sale el mensaje de error y no se ve el teléfono. | Expo Go (comprobado el 13 de diciembre de 2026). |
| [x] Al volver a la página del mismo mentor, el contacto se ve sin pedir la clave. | Expo Go (comprobado el 13 de diciembre de 2026). |
| [x] El pedido aparece en el panel, en «Pedidos de mentoría», agrupado por mentor. | Panel web (comprobado el 13 de diciembre de 2026). |
| [x] Nadie fuera del admin lee `privado/mentorias`. | Comprobado contra el proyecto real (spec 07). |
| [x] Los horarios del mentor se muestran por día, con desde-hasta y lugares. | Expo Go (spec 07, duda 16). |

## Fuera de alcance
Reservas por turnos, cupos y cancelaciones (H7.2 original).

## Dudas
1. Cambiar la clave no quita el acceso a quien ya la usó (S9): su pedido sigue guardado.
