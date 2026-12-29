import { PDFDocument, PDFPage, StandardFonts, rgb } from 'pdf-lib';
import { zipSync } from 'fflate';
import { DRIVE_MATERIALES_URL } from './materialesDrive';

// Prepara el ZIP de la semana en el propio navegador: «Para imprimir.pdf», con todo unido, y los originales por carpetas.
// Se carga solo al pulsar «Descargar» (pdf-lib es grande).
const A4 = [595.28, 841.89];
const EXTENSIONES = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export const MOTIVOS = {
  script: 'falta actualizar el script de Google',
  grande: 'es un vídeo o pesa demasiado',
  'no-publicado': 'ya no está compartido',
  fallo: 'no se ha podido descargar',
  formato: 'está en su carpeta, pero no se puede unir al PDF',
  aparte: 'está en su carpeta: imprímelo aparte, en A3',
  paginas: 'no tiene alguna de las páginas indicadas',
};
const fallo = (motivo) => Object.assign(new Error(motivo), { motivo });

const deDrive = async (id) => {
  const r = await fetch(`${DRIVE_MATERIALES_URL}?archivo=${encodeURIComponent(id)}`);
  if (!r.ok) throw fallo('fallo');
  const d = await r.json();
  if (d.materiales) throw fallo('script'); // la versión antigua del script devuelve siempre la lista
  if (!d.datos) throw fallo(MOTIVOS[d.error] ? d.error : 'fallo');
  return { bytes: Uint8Array.from(atob(d.datos), c => c.charCodeAt(0)), tipo: d.tipo, nombre: d.nombre };
};
const deLaWeb = async ({ url, nombre }) => {
  const r = await fetch(url);
  if (!r.ok) throw fallo('fallo');
  return { bytes: new Uint8Array(await r.arrayBuffer()), tipo: (r.headers.get('content-type') || '').split(';')[0], nombre };
};

const empiezaPor = (bytes, ...firma) => firma.every((b, i) => bytes[i] === b);
const tipoReal = ({ bytes, tipo }) => (empiezaPor(bytes, 0x25, 0x50, 0x44, 0x46) ? 'application/pdf'
  : empiezaPor(bytes, 0xff, 0xd8) ? 'image/jpeg' : empiezaPor(bytes, 0x89, 0x50, 0x4e, 0x47) ? 'image/png' : tipo);

const limpio = (t) => t.normalize('NFC').replace(/[\\/:*?"<>|\n\r\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90).replace(/[. ]+$/, '') || 'archivo';

export async function prepararDescarga({ titulo, sesiones, turnos, lista, repetir, dobleCara, alAvanzar }) {
  // 1. Descargar cada archivo una sola vez, de tres en tres
  const papeles = lista.flatMap(e => e.papeles.filter(p => p.copias > 0));
  const unicos = [...new Map(papeles.map(p => [p.url, p])).values()];
  const archivos = new Map(), motivos = new Map();
  let hechos = 0;
  const cola = [...unicos];
  await Promise.all([0, 1, 2].map(async () => {
    for (let p = cola.shift(); p; p = cola.shift()) {
      try { archivos.set(p.url, p.drive ? await deDrive(p.drive) : await deLaWeb(p)); }
      catch (e) { motivos.set(p.url, e.motivo || 'fallo'); }
      alAvanzar?.(++hechos, unicos.length);
    }
  }));

  // 2. Unir en un PDF
  const doc = await PDFDocument.create();
  doc.setTitle(titulo); doc.setLanguage('es');
  const normal = await doc.embedFont(StandardFonts.Helvetica), negrita = await doc.embedFont(StandardFonts.HelveticaBold);
  // Las letras estándar de los PDF no tienen todos los signos (emojis, por ejemplo): los que faltan se quitan
  const signos = new Set(normal.getCharacterSet());
  const legible = (t) => Array.from(String(t).normalize('NFC')).filter(c => signos.has(c.codePointAt(0))).join('');
  const lineas = (texto, fuente, tam, ancho) => {
    const salida = [''];
    for (const palabra of legible(texto).split(/\s+/)) {
      const junta = salida[salida.length - 1] ? `${salida[salida.length - 1]} ${palabra}` : palabra;
      if (fuente.widthOfTextAtSize(junta, tam) <= ancho || !salida[salida.length - 1]) salida[salida.length - 1] = junta;
      else salida.push(palabra);
    }
    return salida;
  };
  const paginaDeTexto = (bloques) => {
    let pag = doc.addPage(A4), y = A4[1] - 60;
    for (const { t, tam = 12, fuerte = false, antes = 6 } of bloques) {
      const fuente = fuerte ? negrita : normal;
      y -= antes;
      for (const l of lineas(t, fuente, tam, A4[0] - 100)) {
        if (y < 60) { pag = doc.addPage(A4); y = A4[1] - 60; }
        y -= tam * 1.3;
        pag.drawText(l, { x: 50, y, size: tam, font: fuente, color: rgb(0.06, 0.09, 0.16) });
      }
    }
  };
  // A doble cara, cada ficha empieza en una hoja nueva
  const cerrarHoja = () => { if (dobleCara && doc.getPageCount() % 2) doc.addPage(A4); };
  const cuantas = (n) => `${n} ${n === 1 ? 'copia' : 'copias'}`;

  paginaDeTexto([
    { t: titulo, tam: 22, fuerte: true },
    ...sesiones.map(t => ({ t })),
    { t: 'Qué hay que imprimir', tam: 15, fuerte: true, antes: 18 },
    ...lista.flatMap(e => [{ t: `${e.nombre}${e.tarea && `: ${e.tarea}`}`, fuerte: true, antes: 10 }, ...e.papeles.filter(p => p.copias > 0).map(p => ({ t: `- ${p.titulo}: ${cuantas(p.copias)}`, antes: 2 }))]),
    { t: 'A qué estación va cada equipo', tam: 15, fuerte: true, antes: 18 },
    ...turnos.map(t => ({ t, tam: 11, antes: 3 })),
  ]);
  cerrarHoja();

  const origenes = new Map(); // PDF ya abiertos
  const paginasDe = async (p) => {
    const a = archivos.get(p.url), tipo = tipoReal(a);
    if (tipo === 'image/jpeg' || tipo === 'image/png') {
      const img = await (tipo === 'image/png' ? doc.embedPng(a.bytes) : doc.embedJpg(a.bytes));
      const suelta = PDFPage.create(doc); suelta.setSize(...A4);
      const { width, height } = img.scaleToFit(A4[0] - 60, A4[1] - 60);
      suelta.drawImage(img, { x: (A4[0] - width) / 2, y: (A4[1] - height) / 2, width, height });
      return [suelta];
    }
    if (tipo !== 'application/pdf') throw fallo('formato');
    if (!origenes.has(p.url)) origenes.set(p.url, await PDFDocument.load(a.bytes));
    const origen = origenes.get(p.url);
    if (p.paginas?.some(n => n > origen.getPageCount())) throw fallo('paginas');
    return doc.copyPages(origen, p.paginas ? p.paginas.map(n => n - 1) : origen.getPageIndices());
  };

  const avisos = [];
  for (const e of lista) {
    const suyos = e.papeles.filter(p => p.copias > 0);
    if (!suyos.length) continue;
    paginaDeTexto([
      { t: e.nombre, tam: 34, fuerte: true, antes: 120 }, { t: e.tarea, tam: 18 },
      ...suyos.map((p, i) => ({ t: `${cuantas(p.copias)}: ${p.titulo}`, tam: 14, antes: i ? 6 : 30 })),
    ]);
    cerrarHoja();
    for (const p of suyos) {
      const avisar = (motivo) => avisos.push({ estacion: e.nombre, titulo: p.titulo, url: p.url, motivo });
      if (!archivos.has(p.url)) { avisar(motivos.get(p.url)); continue; }
      if (p.aparte) { avisar('aparte'); continue; }
      let paginas;
      try { paginas = await paginasDe(p); } catch (err) { avisar(err.motivo || 'formato'); continue; } // Word, PDF con contraseña…
      for (let c = 0; c < (repetir ? p.copias : 1); c++) {
        for (const pag of paginas) {
          if (c === 0) { doc.addPage(pag); continue; }
          // Las copias comparten el contenido con la primera: el PDF apenas crece
          const nodo = pag.node.clone();
          doc.addPage(PDFPage.of(nodo, doc.context.register(nodo), doc));
        }
        cerrarHoja();
      }
    }
  }

  // 3. ZIP. Los PDF y las imágenes ya están comprimidos: se guardan tal cual
  const contenido = { 'Para imprimir.pdf': await doc.save() };
  lista.forEach((e, i) => {
    const vistos = new Set();
    for (const p of e.papeles.filter(x => x.copias > 0)) {
      const a = archivos.get(p.url);
      if (!a || vistos.has(p.url)) continue;
      vistos.add(p.url);
      const extension = EXTENSIONES[tipoReal(a)] || (a.nombre?.match(/\.([a-z0-9]{2,5})$/i)?.[1] || 'bin').toLowerCase();
      const base = `${i + 1} ${limpio(e.nombre)}/${limpio(!p.url.startsWith('/') ? p.original : `${e.tarea} - ${p.titulo}`)}`;
      let ruta = `${base}.${extension}`;
      for (let n = 2; contenido[ruta]; n++) ruta = `${base} (${n}).${extension}`;
      contenido[ruta] = a.bytes;
    }
  });
  return {
    blob: new Blob([zipSync(contenido, { level: 0 })], { type: 'application/zip' }),
    // Sin tildes ni «º»: algunos navegadores descartan el nombre si los lleva
    nombre: `${limpio(titulo.normalize('NFKD').replace(/[^\x20-\x7e]/g, ''))}.zip`,
    paginas: doc.getPageCount(), avisos,
  };
}
