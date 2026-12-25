// Genera los PDF de «Llévatelo a tu aula» (a partir de src/lib/guiaAula.js) y la imagen que sale al compartir la web.
// Uso, desde la raíz del proyecto y con Playwright instalado: node docs/guia/generar.js
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import * as G from '../../src/lib/guiaAula.js';
import { TAREAS } from '../../src/lib/tareas.js';
import { URL_WEB, CORREO_CONTACTO, IMAGEN_COMPARTIR } from '../../src/lib/sitio.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const salida = (ruta) => fileURLToPath(new URL('../../public' + ruta, import.meta.url));
// En la portada y en la imagen para compartir
const logoSvg = readFileSync(new URL('../../public/logo.svg', import.meta.url), 'utf8');
const enDatos = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const LOGO = enDatos(logoSvg);
const WEB = URL_WEB.replace('https://', '');

// Mismos colores que la web (indigo, pink, blue, amber y emerald de Tailwind)
const COLOR = {
  'Juegos de mesa': ['#4338ca', '#e0e7ff'], 'Lecto-escritura': ['#be185d', '#fce7f3'],
  'Lógico-matemática': ['#1d4ed8', '#dbeafe'], 'Mentalandia': ['#b45309', '#fef3c7'], 'Sabiómetro': ['#047857', '#d1fae5'],
};
const estaciones = Object.keys(COLOR);
const vars = (n) => `style="--c:${COLOR[n][0]};--f:${COLOR[n][1]}"`;

const html = (titulo, cuerpo) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${titulo}</title>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Outfit:wght@700;800;900&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:0} @page apaisada{size:A4 landscape;margin:0}
*{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact}
body{font:11.5pt/1.5 Nunito,sans-serif;color:#1e293b}
h1,h2,h3{font-family:Outfit,sans-serif;line-height:1.15;color:#0f172a}
.hoja{width:210mm;height:297mm;padding:17mm 17mm 20mm;position:relative;break-after:page;overflow:hidden}
.hoja:last-child{break-after:auto}
.apaisada{page:apaisada;width:297mm;height:210mm}
.pie{position:absolute;left:17mm;right:17mm;bottom:9mm;font-size:8.5pt;color:#64748b;display:flex;justify-content:space-between}
h2{font-size:23pt;margin-bottom:3mm} h3{font-size:13.5pt}
.intro{color:#475569;margin-bottom:7mm}
.portada{background:#312e81;color:#fff;display:flex;flex-direction:column;justify-content:center}
.portada h1{color:#fff;font-size:45pt;font-weight:900;margin-bottom:8mm}
.portada p{font-size:15pt;color:#e0e7ff;max-width:145mm}
.portada .pie{color:#c7d2fe}
.tiras{display:flex;gap:3mm;margin-bottom:14mm}.tiras i{height:5mm;flex:1;border-radius:3mm;background:var(--f)}
.paso{display:flex;gap:6mm;margin-bottom:6.5mm}.paso b{font:900 25pt/1 Outfit;color:#4338ca;flex:0 0 10mm}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.caja{border:.4mm solid #cbd5e1;border-radius:4mm;padding:4.5mm}
.caja strong{color:#4338ca;font-size:15pt;font-family:Outfit}
ul{list-style:none}
.est{border-left:2.5mm solid var(--c);background:var(--f);border-radius:2.5mm;padding:3mm 5mm;margin-bottom:3mm;font-size:9.5pt;line-height:1.38}
.est h3{color:var(--c)} .est h3 span{color:#1e293b;font-weight:700}
.consejo{padding:4mm 0;border-bottom:.3mm solid #cbd5e1}
table{width:100%;border-collapse:collapse;table-layout:fixed}
th,td{border:.35mm solid #94a3b8;padding:2.2mm;text-align:left;vertical-align:top}
th{font:700 11pt Outfit;background:#f1f5f9}
.color{background:var(--f);color:var(--c);font:700 12pt/1.2 Outfit;vertical-align:middle}
.linea{border-bottom:.35mm solid #94a3b8;flex:1}.campos{display:flex;gap:4mm;margin:0 0 6mm;align-items:flex-end}
.cartel{padding:14mm 17mm 18mm;border:7mm solid var(--c)}
.cartel h1{font-size:50pt;font-weight:900;color:var(--c);text-align:center;margin-bottom:9mm}
.cartel h3{color:var(--c);font-size:19pt;margin-bottom:3mm}
.dibujos{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm}
.dibujos div{height:108mm;border:.8mm dashed var(--c);border-radius:5mm;background:#fff;padding:3mm;font:900 26pt/1 Outfit;color:var(--c)}
.cartel .pie{bottom:5mm}
.check li{display:flex;gap:5mm;align-items:center;font-size:14pt;padding:4.4mm 0;border-bottom:.3mm solid #cbd5e1}
.check i{width:7mm;height:7mm;border:.6mm solid #4338ca;border-radius:1.5mm;flex:none}
</style></head><body>${cuerpo}</body></html>`;

const pie = (t) => `<div class="pie"><span>${t} · CEIP La Arboleda (Murcia)</span><span>${WEB}</span></div>`;
const hoja = (c, t, clase = '', attr = '') => `<section class="hoja ${clase}" ${attr}>${c}${pie(t)}</section>`;

const T1 = 'Llévatelo a tu aula';
const guia = html('Llévatelo a tu aula: guía para trabajar por estaciones', [
  hoja(`<div class="tiras">${estaciones.map(e => `<i ${vars(e)}></i>`).join('')}</div>
    <img src="${LOGO}" alt="" style="width:34mm;margin-bottom:12mm">
    <h1>Llévatelo<br>a tu aula</h1><p>Guía para trabajar por estaciones en Educación Infantil y primer ciclo de Primaria.</p>`, 'Estaciones de Aprendizaje', 'portada'),
  hoja(`<h2>Seis pasos para empezar</h2><p class="intro">Cinco estaciones funcionan a la vez y cada equipo pasa por todas.</p>
    ${G.PASOS.map((p, i) => `<div class="paso"><b>${i + 1}</b><div><h3>${p.titulo}</h3><p>${p.texto}</p></div></div>`).join('')}
    <h3 style="margin:7mm 0 3mm">Cuánto dura</h3>
    <div class="dos">${G.HORARIOS.map(h => `<div class="caja"><h3>${h.titulo}</h3><strong>${h.total}</strong><ul>${h.partes.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`, T1),
  hoja(`<h2>Un ejemplo para cada estación</h2><p class="intro">Tareas reales de 2.º de Primaria. Las fichas completas se descargan en ${WEB}/llevatelo</p>
    ${TAREAS.map(e => `<div class="est" ${vars(e.estacion)}><h3>${e.estacion}: <span>${e.tarea}</span></h3><p>${e.resumen}</p><p><b>Material:</b> ${e.material}</p>${e.niveles.map(([n, t]) => `<p><b>${n}:</b> ${t}</p>`).join('')}</div>`).join('')}`, T1),
  hoja(`<h2>Si algo no sale a la primera</h2><p class="intro">Dificultades habituales y una idea para cada una.</p>
    ${G.CONSEJOS.map(c => `<div class="consejo"><h3>${c.problema}</h3><p>${c.idea}</p></div>`).join('')}
    <div class="caja" style="margin-top:12mm"><h3>Imprime también las plantillas</h3><p>Carteles, cuadro de rotaciones, planificación, hoja de observación y lista de comprobación, en ${WEB}/llevatelo</p>${CORREO_CONTACTO ? `<p><b>¿Dudas?</b> Escríbenos a ${CORREO_CONTACTO}</p>` : ''}</div><p style="margin-top:10mm;font-size:9.5pt;color:#475569">${G.AUTORIA}</p>`, T1),
].join(''));

const T2 = 'Plantillas para estaciones';
const campos = (...n) => `<div class="campos">${n.map(x => `<b>${x}:</b><span class="linea"></span>`).join('')}</div>`;
const plantillas = html('Plantillas para trabajar por estaciones', [
  ...estaciones.map(e => hoja(`<h1>${e}</h1><h3>¿Qué hacemos?</h3>
    <div class="dibujos"><div>1</div><div>2</div><div>3</div></div>`, 'Dibuja o pega una foto de cada paso', 'apaisada cartel', vars(e))),
  hoja(`<h2>Cuadro de rotaciones</h2><p class="intro">En cada turno, cada equipo está en una estación distinta. Escribe los nombres de los equipos en la primera columna.</p>
    <table><tr><th>Equipo</th>${[1, 2, 3, 4, 5].map(t => `<th>Turno ${t}</th>`).join('')}</tr>
    ${[0, 1, 2, 3, 4].map(g => `<tr style="height:23mm"><td>${g + 1}.</td>${[0, 1, 2, 3, 4].map(t => { const e = estaciones[(g + t) % 5]; return `<td class="color" ${vars(e)}>${e}</td>`; }).join('')}</tr>`).join('')}</table>`, T2, 'apaisada'),
  hoja(`<h2>Planificación de la sesión</h2><br>${campos('Fecha', 'Curso', 'Tema')}
    <table><tr><th style="width:36mm">Estación</th><th>Tarea y material</th>${G.NIVELES.map(n => `<th>${n}</th>`).join('')}</tr>
    ${estaciones.map(e => `<tr style="height:24mm"><td class="color" ${vars(e)}>${e}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>`, T2, 'apaisada'),
  hoja(`<h2>Hoja de observación del Sabiómetro</h2><p class="intro">Marca C (conseguido), P (en proceso) o A (necesita ayuda). Guarda esta hoja en el centro: contiene datos del alumnado.</p>
    ${campos('Fecha', 'Grupo')}${campos('Qué observo')}
    <table><tr><th style="width:52mm">Alumno o alumna</th><th style="width:21mm">C / P / A</th><th>Qué he visto</th><th style="width:44mm">Siguiente paso</th></tr>
    ${'<tr style="height:24mm"><td></td><td></td><td></td><td></td></tr>'.repeat(7)}</table>`, T2),
  hoja(`<h2>Antes de empezar</h2><p class="intro">Repasa la lista antes de que entre el grupo.</p>
    <ul class="check">${G.COMPROBACION.map(c => `<li><i></i>${c}</li>`).join('')}</ul>`, T2),
].join(''));

const navegador = await chromium.launch();
for (const [ruta, contenido] of [[G.PDF_GUIA, guia], [G.PDF_PLANTILLAS, plantillas]]) {
  const pagina = await navegador.newPage();
  await pagina.setContent(contenido, { waitUntil: 'networkidle' });
  const cargadas = await pagina.evaluate(() => document.fonts.ready.then(f => [...f].filter(x => x.status === 'loaded').length));
  if (!cargadas) console.warn('Aviso: no se han podido cargar las fuentes de la web.');
  await pagina.pdf({ path: salida(ruta), preferCSSPageSize: true, printBackground: true, tagged: true });
  console.log('Generado', ruta);
}

// Imagen de la vista previa en WhatsApp y redes (1200 × 630)
const dibujo = readFileSync(new URL('./portada-original.jpg', import.meta.url)).toString('base64');
const compartir = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
await compartir.setContent(`<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700&family=Outfit:wght@700;900&display=swap" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#312e81;color:#fff;display:flex;align-items:center}
div{flex:1;padding:0 48px 0 72px}h1{font:900 78px/1.05 Outfit}p{font:700 33px/1.35 Nunito;color:#e0e7ff;margin-top:28px}b{display:block;font:700 27px Outfit;color:#fcd34d;margin-top:40px}img{width:500px;height:630px;object-fit:cover}.logo{width:104px;height:104px;margin-bottom:24px}</style>
<div><img class="logo" src="${LOGO}"><h1>Estaciones de Aprendizaje</h1><p>Guía, fichas en tres niveles y plantillas gratis para tu aula</p><b>CEIP La Arboleda · Murcia</b></div><img src="data:image/jpeg;base64,${dibujo}">`, { waitUntil: 'networkidle' });
await compartir.evaluate(() => document.fonts.ready);
await compartir.screenshot({ path: salida(IMAGEN_COMPARTIR), type: 'jpeg', quality: 82 });
console.log('Generado', IMAGEN_COMPARTIR);

// Iconos de la web (fondo hasta el borde: cada dispositivo recorta las esquinas a su manera)
const icono = await navegador.newPage();
for (const lado of [192, 512]) {
  await icono.setViewportSize({ width: lado, height: lado });
  await icono.setContent(`<style>*{margin:0}img{display:block;width:${lado}px}</style><img src="${enDatos(logoSvg.replace(' rx="116"', ''))}">`);
  await icono.screenshot({ path: salida(`/icon-${lado}.png`) });
}

// Logo con el nombre, para carteles y documentos: con texto oscuro (fondos claros) y con texto blanco (fondos oscuros)
const conNombre = await navegador.newPage({ viewport: { width: 1200, height: 300 }, deviceScaleFactor: 2 });
for (const [nombre, color, detalle] of [['logo-texto-oscuro', '#1e1b4b', '#4338ca'], ['logo-texto-blanco', '#ffffff', '#c7d2fe']]) {
  await conNombre.setContent(`<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Nunito:wght@800&family=Outfit:wght@900&display=swap" rel="stylesheet">
<style>*{margin:0}#l{display:inline-flex;align-items:center;gap:36px;padding:20px}img{width:220px}h1{font:900 76px/1.02 Outfit;letter-spacing:-1px;color:${color}}p{font:800 27px Nunito;margin-top:14px;color:${detalle}}</style>
<div id="l"><img src="${LOGO}"><div><h1>Estaciones de<br>Aprendizaje</h1><p>CEIP La Arboleda · Infantil y primer ciclo</p></div></div>`, { waitUntil: 'networkidle' });
  await conNombre.evaluate(() => document.fonts.ready);
  await conNombre.locator('#l').screenshot({ path: fileURLToPath(new URL(`../logo/${nombre}.png`, import.meta.url)), omitBackground: true });
}
console.log('Generados los iconos y los logos con nombre (docs/logo)');
await navegador.close();
