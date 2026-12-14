# Spec 10 · Personas: jurado, mentores y auspiciantes

- **Épica:** E6 · Personas (H6.1, H6.2, H6.3)
- **Entrega:** Final
- **Lee antes:** PRD D12, D13, D14; DESIGN.md, `TarjetaPersona`, `BannerAuspiciantes` y pantalla «Auspiciantes, mentores y jueces»; spec 05 (Inicio) y spec 07 (formularios y dudas 6, 12, 14 y 16).
- **Nota de trazabilidad:** estas páginas se construyeron como pedidos del equipo durante las specs 05 y 07 (spec 07, dudas 6, 12 y 14; spec 05, sección «Jurado»). Aquí se documentan juntas, con lo que ya está hecho.

## Pantallas

### Inicio (`app/(tabs)/index.tsx`)
- **Auspiciantes:** `BannerAuspiciantes`, un auspiciante a la vez, pasa cada 5 s y se desliza con el dedo; no rota con un solo auspiciante, con lector de pantalla ni con «reducir movimiento». Sin auspiciantes, la sección no aparece. Diseño: `docs/superpowers/specs/2026-12-13-auspiciantes-design.md`.
- **Mentores disponibles:** `TarjetaPersona` de los mentores con `disponible: true`, con los días en que están.
- **Jurado:** `TarjetaPersona` por juez, por `orden`. Sin jueces, la sección no aparece.

### Página de cada persona · `app/persona/[tipo]/[id].tsx`
- **Juez** (`tipo = juez`, D12): foto o iniciales, nombre, «Jurado» y credenciales. Se ve desde siempre.
- **Mentor** (`tipo = mentor`, D14): foto o iniciales, cargo, «Sobre el mentor» y sus horarios por día (spec 07, duda 16). La parte de pedir mentoría está en la spec 11.
- **Auspiciante** (`tipo = auspiciante`, D13): logo grande (o el nombre), descripción y, si tiene sitio web `https://`, «Visitar sitio web».
- Estados con `EstadoPantalla`: cargando y error con «Reintentar».

## Reglas
- La app solo lee `jueces`, `mentores` y `auspiciantes` (los escribe el admin, spec 07).
- Solo se abren sitios `https://` con dominio (`esUrlSitio`, autoprueba `npm run prueba:auspiciantes`).

## Criterios de aceptación

| Criterio | Verificación |
| --- | --- |
| [x] Con jueces cargados, el Inicio muestra «Jurado» por `orden` y cada juez abre su página con foto o iniciales, nombre y credenciales. | Expo Go (comprobado el 13 de diciembre de 2026, spec 05). |
| [x] La página del mentor muestra sus horarios agrupados por día y la tarjeta del Inicio solo los días. | Expo Go (comprobado el 13 de diciembre de 2026, spec 07). |
| [x] El banner de auspiciantes pasa solo cada 5 s, se desliza con el dedo y, al tocarlo, abre la página del auspiciante. | Expo Go con 4 auspiciantes (comprobado el 13 de diciembre de 2026); captura `05-inicio-auspiciantes.jpg`. |
| [x] Con sitio web, la página del auspiciante tiene «Visitar sitio web» y lo abre en el navegador del teléfono; sin sitio web, no aparece el botón. | Expo Go, con Cursor con y sin sitio web (comprobado el 13 de diciembre de 2026); captura `10-auspiciante.jpg`. |
| [x] Solo se aceptan sitios `https://` con dominio. | `npm run prueba:auspiciantes`. |
| [x] Una persona borrada desde el panel muestra el error con «Reintentar» si su página estaba abierta. | Panel web + Expo Go, con un juez (comprobado el 13 de diciembre de 2026). |

## Fuera de alcance
Listas aparte de todos los mentores, jueces o auspiciantes (el Inicio ya los muestra). `FilaAvatares` (DESIGN.md) no se usa.

## Dudas
1. El contenido de las páginas de mentores y auspiciantes estaba por definir (O9). Se usó lo que tiene el formulario del panel (spec 07, duda 2).
