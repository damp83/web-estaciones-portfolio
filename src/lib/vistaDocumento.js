import { getOptimizedUrl } from './appwrite';

// Imagen pequeña y vista previa de un documento subido. Drive las da para los archivos compartidos con enlace;
// de los subidos a la web solo hay miniatura si son imágenes. Los dominios deben estar en la CSP de vercel.json
const idDrive = (m) => (m.origen === 'drive' ? encodeURIComponent(m.$id.slice('drive-'.length)) : null);
const esImagen = (m) => /\.(jpe?g|png|webp|gif)$/i.test(m.archivoNombre || '');

export const miniatura = (m) => {
  if (idDrive(m)) return `https://drive.google.com/thumbnail?id=${idDrive(m)}&sz=w400`;
  return m.archivoUrl && esImagen(m) ? getOptimizedUrl(m.archivoUrl, 400) : null;
};
export const vistaPrevia = (m) => (idDrive(m) ? `https://drive.google.com/file/d/${idDrive(m)}/preview` : null);
