// Curso de cada material. No necesita un campo propio en Appwrite ni en Drive: se guarda como última línea
// de la descripción («Curso: Infantil, 1.º de Primaria») y, si no está, se deduce de la carpeta, el título y el texto.
export const CURSOS = ['Infantil', '1.º de Primaria', '2.º de Primaria'];

const LINEA_CURSO = /(?:^|\n)[ \t]*cursos?[ \t]*:[ \t]*([^\n]*)\s*$/i;

// Sin tildes ni mayúsculas; «1.º», «1º» y «1ª» quedan como «1o» / «1a»
const normalizar = (t) => (t || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/_/g, ' ').replace(/(\d)\s*\.\s*(o|a|er)\b/g, '$1$2');

const PRIMARIA = '(?:de\\s+)?(?:educacion\\s+)?(?:primaria|ep)\\b';
const N1 = '(?:1(?:o|er)?|primero?)', N2 = '(?:2o?|segundo)';

// «suelto»: acepta también «1.º» sin «Primaria». Solo en carpetas y en la línea «Curso:»; en un texto puede ser «1.º lee la ficha»
const buscar = (texto, suelto) => {
  const t = normalizar(texto);
  const hay = (patron) => new RegExp(patron).test(t);
  const ciclo = hay('\\b(?:1er|1o|primer)\\s+ciclo\\b(?!\\s+(?:de\\s+)?(?:educacion\\s+)?infantil)');
  const ambos = hay(`\\b${N1}\\s*(?:y|e|-|,|/)\\s*${N2}\\s*${PRIMARIA}`);
  const curso = (n, otro) => ciclo || ambos || hay(`\\b${n}\\s*${PRIMARIA}`)
    || (suelto && hay(`\\b${otro}\\b(?!\\s*(?:trimestre|evaluacion|sesion|unidad|ciclo|nivel|semana|parte))`));
  return [
    /\binfantil\b/.test(t.replace(/\b(literatura|cuentos?|cancion|canciones|poesia|juegos?)\s+infantil\b/g, '')) || hay('\\b[345]\\s*anos\\b'),
    curso(N1, '(?:1o|1er|primero)'),
    curso(N2, '(?:2o|segundo)'),
  ].map((si, i) => si && CURSOS[i]).filter(Boolean);
};

export const separarCurso = (descripcion = '') => {
  const linea = (descripcion || '').match(LINEA_CURSO);
  return linea
    ? { texto: descripcion.slice(0, linea.index).trimEnd(), cursos: buscar(linea[1], true) }
    : { texto: descripcion || '', cursos: [] };
};

export const unirCurso = (texto, cursos) => (cursos.length ? `${texto.trimEnd()}\n\nCurso: ${CURSOS.filter(c => cursos.includes(c)).join(', ')}` : texto);

// Añade «cursos» al material y quita la línea «Curso:» de la descripción que se muestra
export const conCurso = (m) => {
  const { texto, cursos } = separarCurso(m.descripcion);
  if (cursos.length) return { ...m, descripcion: texto, cursos };
  const deducidos = new Set([...buscar(m.ruta, true), ...buscar(m.titulo), ...buscar(m.descripcion)]);
  return { ...m, cursos: CURSOS.filter(c => deducidos.has(c)) };
};
