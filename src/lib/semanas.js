import { NOMBRES_ESTACIONES } from './estaciones';
import { DOC, planInicial, validarPlan } from './planSustitucion';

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

const guardadas = () => {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(g) ? g.slice(0, MAX_SEMANAS).map(validarSemana) : [];
  } catch { return []; }
};

export const leerSemanas = () => {
  const lista = guardadas();
  if (lista.length) return lista;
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

// En qué otra semana se puso cada documento: { id: 'Puesto el 13 ene 2027 · 2.º A' }. Si hay varias, la más reciente
export const usosDeDocumentos = (exceptoId) => {
  const usos = {};
  for (const s of guardadas().filter(x => x.id !== exceptoId).sort((a, b) => a.plan.fecha.localeCompare(b.plan.fecha))) {
    for (const e of Object.values(s.plan.estaciones)) {
      if (!e.eleccion.startsWith(DOC)) continue;
      for (const d of [e.eleccion, ...e.mas]) usos[d.slice(DOC.length)] = s.plan.fecha ? `Puesto el ${nombreSemana(s)}` : `Puesto en otra semana${s.plan.grupo.trim() && ` · ${s.plan.grupo.trim()}`}`;
    }
  }
  return usos;
};

// --- Copias de unas páginas ---
// Un documento suele llevar dentro la guía y varias fichas. Se puede apuntar cuántas copias hacen falta de unas páginas:
// { idDocumento: [{ paginas: '4', copias: 10 }] }. Se recuerda para la próxima vez que se use ese documento.
export const MAX_LINEAS = 10;
const CLAVE_PAGINAS = 'paginas:v1';
export const leerPaginas = () => {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE_PAGINAS));
    return Object.fromEntries(Object.entries(g || {}).filter(([, l]) => Array.isArray(l)).map(([id, l]) => [id, l
      .filter(x => typeof x?.paginas === 'string' && Number.isInteger(x.copias) && x.copias >= 0 && x.copias <= MAX_COPIAS)
      .slice(0, MAX_LINEAS).map(x => ({ paginas: x.paginas.slice(0, 30), copias: x.copias }))]));
  } catch { return {}; }
};
export const guardarPaginas = (paginas) => { try { localStorage.setItem(CLAVE_PAGINAS, JSON.stringify(paginas)); } catch { /* modo privado */ } };
// «4, 6-8» → [4, 6, 7, 8]. null si no se entiende
export const numerosDePagina = (texto) => {
  const salida = new Set();
  for (const trozo of (texto || '').replace(/\s*[-–]\s*/g, '-').split(/[\s,;y]+/).filter(Boolean)) {
    const m = trozo.match(/^(\d{1,3})(?:-(\d{1,3}))?$/);
    const a = Number(m?.[1]), b = Number(m?.[2] || m?.[1]);
    if (!m || a < 1 || b < a || b - a > 60) return null;
    for (let i = a; i <= b; i++) salida.add(i);
  }
  return [...salida].sort((x, y) => x - y);
};
// Un vídeo no se imprime y una imagen no tiene páginas
export const tienePaginas = (d) => d.archivoNombre !== 'vídeo' && d.archivoNombre !== 'imagen' && !/\.(jpe?g|png|webp|gif|mp4|docx?|pptx?)$/i.test(d.archivoNombre || '');

// Días de trabajo de la semana, con los turnos de cada uno
export const sesionesDe = (s, total) => {
  const corte = Math.min(s.corte, total - 1);
  return corte > 0
    ? [{ nombre: 'Primer día', fecha: s.plan.fecha, desde: 1, hasta: corte }, { nombre: 'Segundo día', fecha: s.fecha2, desde: corte + 1, hasta: total }]
    : [{ nombre: 'Sesión', fecha: s.plan.fecha, desde: 1, hasta: total }];
};

// Lo que hay que imprimir en cada estación. «copias» es una propuesta que se puede cambiar.
// En las tareas de la web, las fichas se reparten entre los niveles; de los documentos subidos sale una copia completa
// y las de las páginas que se hayan apuntado.
export const listaImpresion = (s, estaciones, paginas) => estaciones.map(({ nombre, tarea, documentos }) => {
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
    papeles = conArchivo.flatMap(d => {
      const archivo = { original: d.titulo, url: d.archivoUrl, drive: d.origen === 'drive' ? d.$id.slice('drive-'.length) : null, nombre: d.archivoNombre };
      const lineas = tienePaginas(d) ? (paginas[d.$id] || []) : [];
      return [
        { ...archivo, id: d.$id, titulo: d.titulo, documento: d, copias: d.archivoNombre === 'vídeo' ? 0 : 1 },
        ...lineas.map((l, i) => ({ l, i, p: numerosDePagina(l.paginas) })).filter(({ p }) => p?.length)
          .map(({ l, i, p }) => ({ ...archivo, id: `${d.$id}:${i}`, titulo: `${d.titulo}, ${p.length === 1 ? 'página' : 'páginas'} ${l.paginas.trim()}`, paginas: p, linea: true, copias: l.copias })),
      ];
    });
  }
  return { nombre, tarea: tarea?.tarea || documentos[0]?.titulo || '', papeles: papeles.map(p => ({ ...p, copias: s.copias[p.id] ?? p.copias })) };
});
