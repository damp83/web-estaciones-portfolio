import { Client, Account, Databases, Storage, Teams, Query } from 'appwrite';

export const APPWRITE_ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT;
export const APPWRITE_PROJECT  = import.meta.env.VITE_APPWRITE_PROJECT;
export const APPWRITE_DB       = import.meta.env.VITE_APPWRITE_DB;
export const COL_MATERIALES    = import.meta.env.VITE_COL_MATERIALES;
export const COL_EVALUACION    = import.meta.env.VITE_COL_EVALUACION;
export const COL_FAMILIAS      = import.meta.env.VITE_COL_FAMILIAS;
export const COL_GALERIA       = import.meta.env.VITE_COL_GALERIA;
export const COL_TRAYECTORIA   = import.meta.env.VITE_COL_TRAYECTORIA;
export const COL_EVENTOS       = import.meta.env.VITE_COL_EVENTOS;
export const APPWRITE_BUCKET   = import.meta.env.VITE_APPWRITE_BUCKET;
export const ADMIN_USER_ID     = import.meta.env.VITE_ADMIN_USER_ID;
// Equipo de Appwrite con el profesorado que puede editar (opcional)
export const TEAM_DOCENTES     = import.meta.env.VITE_TEAM_DOCENTES;

export const client = new Client()
    .setEndpoint(APPWRITE_ENDPOINT)
    .setProject(APPWRITE_PROJECT);

export const account   = new Account(client);
export const databases = new Databases(client);
export const storage   = new Storage(client);
export const teams     = new Teams(client);

export const deleteFileFromUrl = async (url) => {
  if (!url) return;
  try {
    const match = url.match(/\/files\/([a-zA-Z0-9_-]+)\//);
    if (match && match[1]) {
      await storage.deleteFile(APPWRITE_BUCKET, match[1]);
      console.log('Archivo físico eliminado del Storage:', match[1]);
    }
  } catch (e) {
    console.warn('No se pudo eliminar el archivo físico (podría estar ya borrado):', e);
  }
};

// URL pública de un archivo, construida con el endpoint configurado (sirve para cualquier región).
export const buildFileViewUrl = (fileId) =>
  `${APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_BUCKET}/files/${fileId}/view?project=${APPWRITE_PROJECT}`;

// Appwrite solo redimensiona imágenes en el endpoint /preview: /view devuelve el original.
export const getOptimizedUrl = (url, w, h, q = 80) => {
  if (!url || !url.includes('storage/buckets')) return url;
  url = url.replace(/\/files\/([^/]+)\/view/, '/files/$1/preview');
  const params = [];
  if (w) params.push(`width=${w}`);
  if (h) params.push(`height=${h}`);
  if (q) params.push(`quality=${q}`);
  if (w && h) { params.push('gravity=center'); params.push('crop=fill'); }
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}${params.join('&')}`;
};

// Descarga todos los documentos de una colección, página a página
// (Appwrite devuelve solo 25 por defecto).
export const listAllDocuments = async (collectionId, queries = []) => {
  const PAGE = 100;
  const all = [];
  let cursor = null;
  while (true) {
    const res = await databases.listDocuments(APPWRITE_DB, collectionId, [
      ...queries,
      Query.limit(PAGE),
      ...(cursor ? [Query.cursorAfter(cursor)] : []),
    ]);
    all.push(...res.documents);
    if (res.documents.length < PAGE) break;
    cursor = res.documents[res.documents.length - 1].$id;
  }
  return all;
};
