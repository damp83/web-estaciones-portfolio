import { NOMBRES_ESTACIONES } from './estaciones';
import { planInicial, validarPlan } from './planSustitucion';

// Semanas del planificador. Cada una guarda un «plan» igual que el del sustituto (tareas, equipos y tiempos)
// y lo propio de la semana: alumnos, copias y, si la sesión se parte en dos, el segundo día.
const CLAVE = 'semanas:v1';
const MAX_SEMANAS = 80; // más de un curso con dos grupos
export const MAX_COPIAS = 200;

const nuevoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
// corte: último turno del primer día. 0 = todo en una sesión
export const semanaInicial = (equipos) => ({ id: nuevoId(), alumnos: 25, corte: 0, fecha2: '', copias: {}, plan: planInicial(equipos) });

const validarSemana = (g) => {
  const base = semanaInicial();
  const entero = (v, min, max, d) => (Number.isInteger(v) && v >= min && v <= max ? v : d);
  return {
    id: typeof g?.id === 'string' && g.id ? g.id : base.id,
    alumnos: entero(g?.alumnos, 1, 60, 25),
    corte: entero(g?.corte, 0, NOMBRES_ESTACIONES.length - 1, 0),
    fecha2: /^\d{4}-\d{2}-\d{2}$/.test(g?.fecha2) ? g.fecha2 : '',
    copias: Object.fromEntries(Object.entries(g?.copias || {}).filter(([, v]) => entero(v, 0, MAX_COPIAS, -1) >= 0)),
    plan: validarPlan(g?.plan, base.plan),
  };
};

export const leerSemanas = () => {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE));
    if (Array.isArray(g) && g.length) return g.slice(0, MAX_SEMANAS).map(validarSemana);
  } catch { /* nada guardado */ }
  let equipos = null;
  try { equipos = JSON.parse(localStorage.getItem('temporizador:v1'))?.equipos; } catch { /* sin ajustes */ }
  return [semanaInicial(equipos)];
};
// La más reciente va primero. Si se llena, se pierden las más antiguas
export const guardarSemanas = (semanas) => { try { localStorage.setItem(CLAVE, JSON.stringify(semanas.slice(0, MAX_SEMANAS))); } catch { /* modo privado */ } };

const sumarDias = (fecha, dias) => {
  if (!fecha) return '';
  const d = new Date(`${fecha}T12:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
};
// Semana siguiente: mismo grupo, equipos, tiempos y días. Con «conTareas» se repiten también las tareas y las copias
export const semanaSiguiente = (s, conTareas) => ({
  ...s, id: nuevoId(), fecha2: sumarDias(s.fecha2, 7), copias: conTareas ? s.copias : {},
  plan: { ...s.plan, fecha: sumarDias(s.plan.fecha, 7), notas: conTareas ? s.plan.notas : '', estaciones: conTareas ? s.plan.estaciones : planInicial().estaciones },
});

export const fechaLarga = (f) => (f ? new Date(`${f}T12:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) : '');
export const nombreSemana = (s) => [s.plan.fecha ? new Date(`${s.plan.fecha}T12:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Sin fecha', s.plan.grupo.trim()].filter(Boolean).join(' · ');

// Días de trabajo de la semana, con los turnos de cada uno
export const sesionesDe = (s, total) => {
  const corte = Math.min(s.corte, total - 1);
  return corte > 0
    ? [{ nombre: 'Primer día', fecha: s.plan.fecha, desde: 1, hasta: corte }, { nombre: 'Segundo día', fecha: s.fecha2, desde: corte + 1, hasta: total }]
    : [{ nombre: 'Sesión', fecha: s.plan.fecha, desde: 1, hasta: total }];
};

// Lo que hay que imprimir en cada estación. «copias» es una propuesta que se puede cambiar.
// Las fichas se reparten entre los niveles; los modelos, entre los alumnos de cada nivel.
export const listaImpresion = (s, estaciones) => estaciones.map(({ nombre, tarea, documentos }) => {
  const repartir = (partes) => Math.ceil(s.alumnos / partes);
  let papeles;
  if (tarea) {
    const [[titulo, url], ...otros] = tarea.archivos;
    papeles = [
      { id: `${tarea.slug}:0`, titulo, url, copias: 1 },
      ...(tarea.fichas || []).map(([t, paginas, por]) => ({ id: `${tarea.slug}:${t}`, titulo: t, url, paginas, copias: por === 'equipo' ? estaciones.length : repartir(tarea.fichas.length * paginas.length) })),
      ...otros.map(([t, u]) => ({ id: `${tarea.slug}:${t}`, titulo: t, url: u, copias: 1, aparte: t.includes('A3') })),
    ];
  } else {
    const conArchivo = documentos.filter(d => d.archivoUrl);
    papeles = conArchivo.map(d => ({ id: d.$id, titulo: d.titulo, url: d.archivoUrl, drive: d.origen === 'drive' ? d.$id.slice('drive-'.length) : null, nombre: d.archivoNombre, copias: d.archivoNombre === 'vídeo' ? 0 : repartir(conArchivo.filter(x => x.archivoNombre !== 'vídeo').length) }));
  }
  return { nombre, tarea: tarea?.tarea || documentos[0]?.titulo || '', papeles: papeles.map(p => ({ ...p, copias: s.copias[p.id] ?? p.copias })) };
});
