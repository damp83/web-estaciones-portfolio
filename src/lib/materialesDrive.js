import { NOMBRES_ESTACIONES } from './estaciones';

// Dirección del script de Google publicado (ver docs/materiales-desde-drive.md). Opcional.
export const DRIVE_MATERIALES_URL = import.meta.env.VITE_DRIVE_MATERIALES_URL;

// Solo se aceptan enlaces de Google Drive o Docs
const esEnlaceDrive = (url) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && ['drive.google.com', 'docs.google.com'].includes(u.hostname);
  } catch { return false; }
};

const texto = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

// Convierte un archivo de Drive al mismo formato que los materiales de Appwrite
const aMaterial = (a) => ({
  $id: `drive-${texto(a.id, 100)}`,
  $createdAt: texto(a.fecha, 40),
  titulo: texto(a.titulo, 200),
  descripcion: texto(a.descripcion, 1000),
  categoria: NOMBRES_ESTACIONES.includes(a.categoria) ? a.categoria : 'General',
  subcarpeta: texto(a.subcarpeta, 100),
  ruta: texto(a.ruta, 300),
  archivoUrl: a.url,
  archivoNombre: texto(a.tipo, 40) || 'archivo',
  origen: 'drive',
});

let peticion = null;

// Se pide una vez por visita; si falla, se vuelve a intentar en la siguiente carga de la página Materiales
export const cargarMaterialesDrive = () => {
  if (!DRIVE_MATERIALES_URL) return Promise.resolve([]);
  if (!peticion) {
    peticion = fetch(DRIVE_MATERIALES_URL)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(datos => (Array.isArray(datos?.materiales) ? datos.materiales : [])
        .filter(a => a && typeof a.id === 'string' && esEnlaceDrive(a.url))
        .map(aMaterial))
      .catch(e => { peticion = null; throw e; });
  }
  return peticion;
};
