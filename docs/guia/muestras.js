// Genera las muestras de las fichas y la imagen para compartir de cada tarea (a partir de src/lib/tareas.js).
// Uso, desde la raíz del proyecto, con Playwright, poppler (pdftoppm) e ImageMagick (convert): node docs/guia/muestras.js
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TAREAS, imagenMuestra, imagenCompartir } from '../../src/lib/tareas.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const tmp = mkdtempSync(join(tmpdir(), 'muestras-'));
const publico = (ruta) => join('public', ruta);
const enDatos = (ruta, tipo) => `data:${tipo};base64,${readFileSync(ruta).toString('base64')}`;
mkdirSync('public/guia/ejemplos/muestras', { recursive: true });
mkdirSync('public/compartir', { recursive: true });

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
for (const t of TAREAS) {
  t.muestras.forEach(([archivo, n], i) => {
    const png = join(tmp, `${t.slug}-${i}`);
    execFileSync('pdftoppm', ['-png', '-singlefile', '-r', '150', '-f', String(n), '-l', String(n), publico(t.archivos[archivo][1]), png]);
    execFileSync('convert', [`${png}.png`, '-resize', '640x', '-quality', '78', publico(imagenMuestra(t, i))]);
  });
  const fotos = [0, 2].map(i => `<img class="f" src="${enDatos(publico(imagenMuestra(t, i)), 'image/webp')}">`).join('');
  await pagina.setContent(`<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700&family=Outfit:wght@700;900&display=swap" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#312e81;color:#fff;display:flex;align-items:center;overflow:hidden}
div{width:610px;padding-left:64px}h1{font:900 70px/1.05 Outfit;margin:22px 0 26px}p{font:700 31px/1.35 Nunito;color:#e0e7ff}b{font:700 29px Outfit;color:#fcd34d}
section{position:relative;flex:1;height:630px}.f{position:absolute;background:#fff;border-radius:12px;box-shadow:0 12px 40px #0008;max-width:350px;max-height:480px}.f:first-child{left:40px;top:50px;transform:rotate(-4deg)}.f:last-child{right:40px;bottom:-20px;transform:rotate(4deg)}
</style><div><b>${t.estacion}</b><h1>${t.tarea}</h1><p>Fichas gratis para imprimir<br>Estaciones de Aprendizaje</p></div><section>${fotos}</section>`, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.screenshot({ path: publico(imagenCompartir(t)), type: 'jpeg', quality: 80 });
  console.log('Generado', t.slug);
}
await navegador.close();
