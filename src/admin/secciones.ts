import { marcaDeTiempo, type Documento } from '../datos/admin';
import { dias } from '../datos/agenda';
import { resumenDias } from '../datos/horariosMentores';
import { lugares } from '../datos/lugares';
import type { ConfigSeccion } from './SeccionCrud';

// Formularios del panel (spec 07, «Formularios por sección»).
const opcionesDia = dias.map((d) => ({ valor: d.id, texto: d.texto }));
const opcionesLugar = lugares.map((l) => ({ valor: l, texto: l }));
const porOrden = (a: Documento, b: Documento) => (a.orden ?? 0) - (b.orden ?? 0);
const indiceDia = (d: Documento) => dias.findIndex((x) => x.id === d.dia);

export const anuncios: ConfigSeccion = {
  coleccion: 'anuncios',
  campos: [
    { clave: 'titulo', etiqueta: 'Título' },
    { clave: 'mensaje', etiqueta: 'Mensaje', tipo: 'parrafo' },
  ],
  alCrear: () => ({ creado: marcaDeTiempo() }),
  // Del más nuevo al más viejo; uno recién creado (sin fecha todavía) va arriba.
  ordenar: (a, b) => (b.creado?.toMillis?.() ?? Infinity) - (a.creado?.toMillis?.() ?? Infinity),
  fila: (d) => ({ titulo: d.titulo, detalle: d.mensaje }),
};

export const retos: ConfigSeccion = {
  coleccion: 'retos',
  campos: [
    { clave: 'categoria', etiqueta: 'Categoría' },
    { clave: 'nombre', etiqueta: 'Nombre' },
    { clave: 'descripcionGeneral', etiqueta: 'Descripción general', tipo: 'parrafo', ayuda: 'Se ve en la app desde antes del evento.' },
    {
      clave: 'detalles',
      etiqueta: 'Detalles',
      tipo: 'parrafo',
      ayuda: 'Solo se ven en la app cuando activas «Mostrar detalles de los retos en la app».',
    },
    { clave: 'orden', etiqueta: 'Orden', tipo: 'numero', ayuda: 'Posición en la lista de la app: 1, 2, 3…' },
  ],
  // Los detalles van en retosDetalles para que las reglas impidan leerlos antes de tiempo (D24).
  aparte: { coleccion: 'retosDetalles', campos: ['detalles'] },
  ordenar: porOrden,
  fila: (d) => ({ titulo: `${d.orden}. ${d.nombre}`, detalle: d.categoria }),
};

export const agenda: ConfigSeccion = {
  coleccion: 'agenda',
  campos: [
    { clave: 'dia', etiqueta: 'Día', tipo: 'opciones', opciones: opcionesDia },
    { clave: 'hora', etiqueta: 'Hora', tipo: 'hora', ayuda: 'En 24 horas, por ejemplo 09:00 o 15:30.' },
    { clave: 'actividad', etiqueta: 'Actividad' },
    { clave: 'lugar', etiqueta: 'Lugar', tipo: 'opciones', opciones: opcionesLugar },
  ],
  // Agrupada por día y ordenada por hora (S11).
  ordenar: (a, b) => indiceDia(a) - indiceDia(b) || String(a.hora).localeCompare(String(b.hora)),
  grupo: (d) => dias.find((x) => x.id === d.dia)?.etiqueta ?? '',
  fila: (d) => ({ titulo: `${d.hora} · ${d.actividad}`, detalle: d.lugar }),
};

export const jurado: ConfigSeccion = {
  coleccion: 'jueces',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre' },
    { clave: 'foto', etiqueta: 'Foto', tipo: 'imagen', formato: 'foto', opcional: true, ayuda: 'PNG, JPG o WEBP. Sin foto, la app muestra las iniciales.' },
    { clave: 'credenciales', etiqueta: 'Credenciales', tipo: 'parrafo' },
    { clave: 'orden', etiqueta: 'Orden', tipo: 'numero' },
  ],
  ordenar: porOrden,
  fila: (d) => ({ titulo: `${d.orden}. ${d.nombre}`, detalle: d.credenciales }),
};

export const mentores: ConfigSeccion = {
  coleccion: 'mentores',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre' },
    { clave: 'foto', etiqueta: 'Foto', tipo: 'imagen', formato: 'foto', opcional: true, ayuda: 'PNG, JPG o WEBP. Sin foto, la app muestra las iniciales.' },
    { clave: 'cargo', etiqueta: 'Cargo y empresa' },
    {
      clave: 'telefono',
      etiqueta: 'Teléfono',
      tipo: 'telefono',
      ayuda: 'Con código de país, por ejemplo +593 99 123 4567. Solo lo ve quien pide mentoría con la clave.',
    },
    { clave: 'sobre', etiqueta: 'Sobre el mentor', tipo: 'parrafo' },
    {
      clave: 'bloques',
      etiqueta: 'Horarios',
      tipo: 'bloques',
      ayuda: 'Un horario por bloque: día, horas con guion y uno o varios lugares. Dos horarios del mismo día no se pueden cruzar.',
    },
    {
      clave: 'disponible',
      etiqueta: 'Disponible',
      tipo: 'booleano',
      textoSi: 'Disponible',
      textoNo: 'No disponible',
      ayuda: 'Los mentores disponibles aparecen en el Inicio de la app.',
    },
  ],
  // El teléfono va aparte: mentores/{id} lo leen todos; mentoresContacto/{id}, solo quien pidió mentoría.
  aparte: { coleccion: 'mentoresContacto', campos: ['telefono'] },
  // Activar o desactivar desde la lista, sin abrir el formulario.
  alternarEnFila: 'disponible',
  // Formato anterior (un día, un lugar y horas sueltas): se borra al guardar el mentor con sus horarios nuevos.
  borrarAlEditar: ['dia', 'lugar', 'horarios'],
  ordenar: (a, b) => String(a.nombre).localeCompare(String(b.nombre)),
  fila: (d) => ({
    titulo: d.nombre,
    detalle: [d.cargo, resumenDias(d.bloques, ', ') || 'Sin horarios'].join(' · '),
  }),
};

export const auspiciantes: ConfigSeccion = {
  coleccion: 'auspiciantes',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre' },
    { clave: 'logo', etiqueta: 'Logo', tipo: 'imagen', formato: 'logo', opcional: true, ayuda: 'PNG con fondo transparente, si se puede. Sin logo, la app muestra el nombre.' },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'parrafo' },
    {
      clave: 'url',
      etiqueta: 'Sitio web',
      tipo: 'url',
      opcional: true,
      ayuda: 'Opcional. Con https://, por ejemplo https://cursor.com. En la app aparece el botón «Visitar sitio web».',
    },
    { clave: 'orden', etiqueta: 'Orden', tipo: 'numero' },
  ],
  ordenar: porOrden,
  fila: (d) => ({ titulo: `${d.orden}. ${d.nombre}`, detalle: [d.descripcion, d.url].filter(Boolean).join(' · ') }),
};
