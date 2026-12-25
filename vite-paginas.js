import { URL_WEB, IMAGEN_COMPARTIR, PAGINAS } from './src/lib/sitio.js';

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const cabecera = (ruta, { titulo, descripcion, indexar = true, imagen = IMAGEN_COMPARTIR }) => {
  const t = escapar(titulo), d = escapar(descripcion);
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    indexar ? `<link rel="canonical" href="${URL_WEB}${ruta}" />` : '<meta name="robots" content="noindex" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="es_ES" />',
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${URL_WEB}${ruta}" />`,
    `<meta property="og:image" content="${URL_WEB}${imagen}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ');
};

// WhatsApp y otras redes no ejecutan JavaScript: cada página necesita su propio HTML con título, resumen e imagen.
// También genera robots.txt y sitemap.xml para los buscadores.
export default function paginas() {
  const MARCA = '<!--cabecera-->';
  return {
    name: 'paginas',
    transformIndexHtml: { order: 'pre', handler: (html, ctx) => (ctx.server ? html.replace(MARCA, cabecera('/', PAGINAS['/'])) : html) },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const plantilla = bundle['index.html'].source;
        for (const [ruta, datos] of Object.entries(PAGINAS)) {
          const html = plantilla.replace(MARCA, cabecera(ruta, datos));
          if (ruta === '/') bundle['index.html'].source = html;
          else this.emitFile({ type: 'asset', fileName: `${ruta.slice(1)}/index.html`, source: html });
        }
        const urls = Object.entries(PAGINAS).filter(([, d]) => d.indexar !== false).map(([r]) => `  <url><loc>${URL_WEB}${r}</loc></url>`);
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n` });
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${URL_WEB}/sitemap.xml\n` });
      },
    },
  };
}
