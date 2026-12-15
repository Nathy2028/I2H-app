# Interact2Hack 2027 · App móvil

App informativa del hackatón Interact2Hack 2027 (19–21 de febrero de 2027, campus de la USFQ). Cualquier persona crea una cuenta y ve los retos, la agenda, el mapa del campus, los anuncios y las páginas del jurado, los mentores y los auspiciantes, y cuida a Nooby. El mismo proyecto, abierto en el navegador, es el panel de admin desde el que la organización carga todo el contenido.

Proyecto final del curso: construido a partir del [PRD](docs/prd/interact2hack.md) y de [DESIGN.md](DESIGN.md), con la cadena spec-driven del curso (historias → specs → código) y Claude Code como agente ([AGENTS.md](AGENTS.md)).

## Integrantes

- Mateo Montesdeoca
- Nathalia Barriga

Los commits con el autor «Alex Romero» son de Mateo Montesdeoca (mismo correo de la USFQ).

## Cómo correr la app

Requisitos: Node.js 20 o más y la app **Expo Go** en el teléfono (Android o iOS).

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Crea el archivo `.env` a partir de `.env.example` y llénalo con la configuración web del proyecto de Firebase (consola de Firebase → Configuración del proyecto → Tus apps → Web). Las variables son `EXPO_PUBLIC_FIREBASE_*`. **No subas `.env` al repositorio.**
3. Abre la app:
   ```bash
   npx expo start
   ```
   Escanea el QR con Expo Go (el teléfono y la computadora en la misma red wifi).

   **Iniciar sesión con Google** solo funciona en la APK de desarrollo de Android, no en Expo Go ni en iPhone (en esos casos el botón no aparece). Para crearla: `npx eas-cli build -p android --profile development`; con la APK instalada, `npx expo start` (y `npx expo start --go` para Expo Go). La configuración está en la [spec 12](docs/specs/12-cuenta-google.md).
4. **Panel de admin** (solo para la cuenta que está en `admins/{uid}` de Firestore):
   ```bash
   npx expo start --web
   ```
   o la tecla `w` en `npx expo start`.
5. Revisión antes de cada commit:
   ```bash
   npx tsc --noEmit
   npm run prueba:mapa            # rutas a pie del campus
   npm run prueba:auspiciantes    # banner y sitio web de auspiciantes
   npm run prueba:horarios        # horarios de mentores por día y lugar
   npm run prueba:cuenta          # fecha de nacimiento, edad y quién debe verificar el correo
   ```
6. Reglas de seguridad de Firestore (`firestore.rules`):
   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```

## Qué está hecho

Cada parte tiene sus historias en [docs/historias/epicas.md](docs/historias/epicas.md), con la decisión del PRD de la que sale (D1, D2…), y una spec en [docs/specs/](docs/specs/) con su tabla criterio → verificación.

| Parte | Spec | Estado |
| --- | --- | --- |
| Base: tema, componentes, navegación (5 pestañas), splash con Nooby | [00](docs/specs/00-base.md) | Hecho |
| Registro, inicio de sesión, recuperar contraseña, elegir reto | [01](docs/specs/01-acceso.md) | Hecho |
| Retos con detalles protegidos hasta que el admin los activa (D24) | [02](docs/specs/02-retos.md) | Hecho |
| Agenda por día, ordenada por hora, con «● AHORA» | [03](docs/specs/03-agenda.md) | Hecho |
| Mapa 3D del campus con GPS y rutas a pie | [04](docs/specs/04-mapa.md) | Hecho |
| Inicio: cuenta regresiva, próximo, anuncios, auspiciantes, mentores y jurado | [05](docs/specs/05-inicio.md) | Hecho |
| Cuida a Nooby (Tamagotchi, propuesta del equipo) | [06](docs/specs/06-nooby.md) | Hecho |
| Panel de admin web (anuncios, retos, agenda, jurado, mentores, auspiciantes, clave de mentorías, participantes) | [07](docs/specs/07-panel-admin.md) | Hecho |
| Perfil: editar datos y eliminar la cuenta (se desactiva, D26) | [08](docs/specs/08-perfil-cuenta.md) | Hecho |
| Anuncios en la app (lista y aviso en tiempo real) | [09](docs/specs/09-anuncios.md) | Hecho |
| Páginas de jurado, mentores y auspiciantes | [10](docs/specs/10-personas.md) | Hecho |
| Mentorías: clave del evento y contacto directo | [11](docs/specs/11-mentorias.md) | Hecho |
| Cuenta verificada por correo, fecha de nacimiento y entrar con Google (solo en la APK de Android) | [12](docs/specs/12-cuenta-google.md) | Hecho |

Todas las pantallas que cargan datos tienen estados de carga, vacío (con Nooby) y error con «Reintentar», con los textos de [src/textos.ts](src/textos.ts). Los colores, espacios y textos salen de [src/tema/](src/tema/index.ts), con los nombres de DESIGN.md.

## Qué falta

- **Notificaciones push de los anuncios** (H5.2, D18): decisión del equipo (14 de diciembre de 2026), quedan para una versión futura, si la organización decide usar la app en el evento real. Necesitan `expo-notifications`, un *development build* y un servicio de envío, y no son necesarias para la demo. Los anuncios sí llegan dentro de la app (lista y aviso en tiempo real, [spec 09](docs/specs/09-anuncios.md)).
- **Entrar con Google en iPhone** (H1.4): necesita la cuenta de Apple Developer. En Android ya funciona ([spec 12](docs/specs/12-cuenta-google.md)).
- **Fecha de nacimiento** (D3, O22): falta que el cliente valide pedirla y si hace falta una edad mínima o permiso para menores de edad.
- **`.env` en el historial de git:** se subió por error en el commit `689c571d` y se sacó del repositorio después. Las versiones anteriores siguen en el historial; no lo reescribimos para no romper los clones del equipo. La configuración web de Firebase no es una contraseña (los datos los protegen las reglas de Firestore).
- **Borrado definitivo de datos y su plazo** (O7, O10): puntos abiertos con el cliente.
- Reservar un horario con un mentor (H7.2) se reemplazó por el contacto directo (PRD D15 actualizado).

## Datos de prueba

El cliente todavía no entregó los retos, la agenda, el jurado, los mentores ni los auspiciantes reales. La app usa **datos de ejemplo**, cargados desde el panel de admin o según [docs/specs/datos-de-prueba.md](docs/specs/datos-de-prueba.md): «Reto de prueba 1», «Actividad de prueba 2», etc. Se reemplazan por los reales desde el panel, sin publicar otra versión de la app (D10).

## Qué contiene este repositorio

```
README.md                  Este archivo
AGENTS.md                  Instrucciones para el agente que construye la app
CLAUDE.md                  Importa AGENTS.md para Claude Code
DESIGN.md                  Sistema de diseño escrito para el agente
.env.example               Variables de Firebase, sin valores
.claude/skills/            Skill del proyecto: cómo cerramos cada spec
app/                       Pantallas (Expo Router)
src/                       Tema, componentes, datos (Firestore y campus), textos y panel de admin
assets/                    Logo, ícono y Nooby
firestore.rules            Reglas de seguridad de Firestore
docs/
  cliente/respuestas.md    Preguntas del Avance 1 con las respuestas del cliente (P, T, N, A)
  prd/interact2hack.md     PRD, con su historial de cambios
  historias/epicas.md      Épicas e historias, con la decisión del PRD de cada una
  specs/                   Una spec por parte de la app, con su tabla criterio → verificación
  diseno/                  Brief, brand board, referencias, marca y Nooby del equipo
  superpowers/             Diseños y planes de trabajo de las partes más grandes (mapa, auspiciantes)
  IA.md                    Cómo usamos la IA: prompts, qué generó el agente y qué corregimos
  capturas/                Capturas de las pantallas construidas
```

Cómo se relacionan: [respuestas.md](docs/cliente/respuestas.md) es la fuente; el [PRD](docs/prd/interact2hack.md) cita esos códigos en cada decisión (D1, D2…), y lo que el cliente no dijo está en Supuestos (S) o en Puntos abiertos (O). Las [historias](docs/historias/epicas.md) citan las decisiones, y cada [spec](docs/specs/) cita sus historias. El [brand board](docs/diseno/brand-board.html) y [DESIGN.md](DESIGN.md) describen el mismo sistema: el primero para el equipo y el cliente, el segundo para el agente.

**Sobre Nooby:** el cliente entregó el Nooby original (en `docs/diseno/marca/`) y dio libertad creativa mientras se respete su diseño. Nathalia lo redibujó en pixel art (`docs/diseno/nooby-equipo/nooby-pixel.png`) para el estilo retro de la app. El logo y el ícono se extrajeron, sin cambios, del brandboard «Señal Neón» del cliente.

## Cómo abrir el brand board

Descarga `docs/diseno/brand-board.html` y ábrelo con doble clic en Chrome, Firefox, Edge o Safari. Funciona solo (las imágenes van incrustadas); Bungee y Press Start 2P se cargan desde Google Fonts. En GitHub el archivo se ve como código.

## Uso de IA

Ver [docs/IA.md](docs/IA.md).
