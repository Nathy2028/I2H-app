# Auspiciantes en el Inicio · diseño corto

## Por qué

Los auspiciantes (NTT DATA, Cursor, Supabase, D13) no aparecen en la app. Mateo los quiere en el Inicio como anuncios, que al tocarlos muestren más y, si el auspiciante tiene sitio web, lleven a él. La organización pone esa URL desde el panel.

## Enfoques

- **Banner que rota (elegido por Mateo).** Un auspiciante a la vez, del ancho de la pantalla, pasa solo al siguiente; también se desliza con el dedo. Es lo que más se siente como anuncio.
- Fila que se desliza: todos los logos en una fila, nada se mueve solo. Más simple, se nota menos.
- Lista de tarjetas (`TarjetaPersona`): lo más simple, ocupa más y no parece anuncio.

## Diseño

- **Datos (`src/datos/auspiciantes.ts`).** `useAuspiciantes()` lee `auspiciantes` en tiempo real, ordenados por `orden`; `useAuspiciante(id)` lee uno. Campos: `nombre`, `logo?`, `descripcion`, `orden`, `url?`. Las reglas ya dejan leer con sesión: no cambian.
- **Panel (spec 07).** Auspiciantes gana el campo opcional «Sitio web» (`url`), de tipo nuevo `url`: si se escribe algo, debe empezar con `https://` y ser una URL válida; si no, error «Escribe una dirección que empiece con https://».
- **Inicio.** Sección «Auspiciantes» después de «Anuncios», con el componente nuevo `BannerAuspiciantes`:
  - Una página por auspiciante (`ScrollView` horizontal con `pagingEnabled`): logo en recuadro sobre `fondo` (o el nombre si no hay logo), etiqueta «AUSPICIANTE», nombre, descripción en 2 líneas y «Ver más ›».
  - Pasa solo cada 5 s (`ROTAR_MS`) y vuelve al primero al final. No rota con un solo auspiciante, mientras el dedo está encima, ni con lector de pantalla activo (`AccessibilityInfo`).
  - Indicador de página con puntos (●/○, `radio.circulo`), que también dicen «2 de 3» al lector de pantalla.
  - Cada página es un botón (`accessibilityRole="button"`, etiqueta «Auspiciante, Cursor, …. Ver más») de al menos 48 de alto que abre `/persona/auspiciante/[id]`.
  - Sin auspiciantes, la sección no aparece; al cargar o con error, `EstadoPantalla` como las demás secciones.
- **Página del auspiciante (`app/persona/[tipo]/[id].tsx`, tipo `auspiciante`).** Encabezado con «Auspiciante» y el nombre, logo grande, descripción y, solo si hay `url`, el botón primario «Visitar sitio web» que abre la URL con `Linking.openURL` (en el navegador del teléfono). Si no se puede abrir, aviso de error con texto y símbolo.
- **Textos** en `src/textos.ts`, con tuteo. Medidas nuevas (alto del banner, tiempo de rotación) en `src/tema/`.
- **Docs.** Spec 07: la tabla de Auspiciantes suma «Sitio web» y una duda nueva «Auspiciantes en el Inicio (pedido del equipo; adelanta E6)». DESIGN.md: `BannerAuspiciantes` en componentes y en la pantalla Inicio.

## Fuera de alcance

Niveles de auspicio (O3 abierto), contar clics, páginas de jueces.

## Lo que queda al constructor

Los tamaños exactos del banner dentro del sistema de DESIGN.md; cómo se prueba la lógica de rotación (una función pura `siguiente(i, n)` con su autoprueba).
