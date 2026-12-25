// Descarga los pictogramas de ARASAAC y genera la tarjeta para imprimir de cada tarea (a partir de src/lib/pictogramas.js).
// Uso, desde la raíz del proyecto, con Playwright e ImageMagick (convert): node docs/guia/pictogramas.js
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { PICTOS, PASOS_PICTO, CREDITO_ARASAAC, imagenPicto, pdfPictos } from '../../src/lib/pictogramas.js';
import { TAREAS } from '../../src/lib/tareas.js';
import { URL_WEB } from '../../src/lib/sitio.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const publico = (ruta) => `public${ruta}`;
mkdirSync('public/pictogramas', { recursive: true });
mkdirSync('public/guia/pictogramas', { recursive: true });

// Para cambiar un pictograma, cambia su número y borra su imagen
for (const [nombre, id] of Object.entries(PICTOS)) {
  const destino = publico(imagenPicto(nombre));
  if (existsSync(destino)) continue;
  const png = execFileSync('curl', ['-fsSL', `https://api.arasaac.org/v1/pictograms/${id}?download=false`], { maxBuffer: 2 ** 25 });
  execFileSync('convert', ['png:-', '-resize', '500x500', '-colors', '64', destino], { input: png });
  console.log('Descargado', nombre);
}

const navegador = await chromium.launch();
for (const t of TAREAS.filter(x => PASOS_PICTO[x.slug])) {
  const pagina = await navegador.newPage();
  const pasos = PASOS_PICTO[t.slug].map(({ picto, texto }, i) => `<li><b>${i + 1}</b><img src="data:image/png;base64,${readFileSync(publico(imagenPicto(picto))).toString('base64')}" alt=""><p>${texto}</p></li>`).join('');
  await pagina.setContent(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${t.tarea}: instrucciones con pictogramas</title>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;800&family=Outfit:wght@900&display=swap" rel="stylesheet">
<style>@page{size:A4 landscape;margin:0}*{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact}
body{width:297mm;height:210mm;padding:9mm 11mm 7mm;font-family:Nunito,sans-serif;color:#0f172a;display:flex;flex-direction:column}
h1{font:900 27pt/1 Outfit;margin-bottom:5mm;text-align:center}ol{list-style:none;flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr;gap:5mm}
li{position:relative;border:1mm solid #4338ca;border-radius:6mm;padding:3mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
b{position:absolute;left:3mm;top:3mm;width:11mm;height:11mm;border-radius:50%;background:#4338ca;color:#fff;font:900 18pt/11mm Outfit;text-align:center}
img{height:54mm}p{font-weight:800;font-size:15pt;line-height:1.15;text-align:center;min-height:13mm;display:flex;align-items:center}
footer{margin-top:3mm;font-size:7.5pt;color:#475569;display:flex;justify-content:space-between}</style></head>
<body><h1>${t.tarea}</h1><ol>${pasos}</ol><footer><span>${CREDITO_ARASAAC}</span><span>${URL_WEB.replace('https://', '')}</span></footer></body></html>`, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.pdf({ path: publico(pdfPictos(t.slug)), preferCSSPageSize: true, printBackground: true, tagged: true });
  await pagina.close();
  console.log('Generado', t.slug);
}
await navegador.close();
