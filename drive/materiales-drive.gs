/**
 * Mi Aula Dinámica · Materiales desde Google Drive
 *
 * Publica como lista JSON los archivos de una carpeta de Drive para que la web
 * los muestre en «Materiales». Cada subcarpeta es una estación (Juego simbólico,
 * Lecto-escritura, Lógico-matemática, Mentalandia, Sabiómetro); los archivos
 * sueltos en la carpeta principal aparecen como «General».
 *
 * Solo se publican archivos compartidos con «Cualquier persona con el enlace»
 * (o públicos): lo que no sea visible para las familias no sale en la web.
 *
 * Instrucciones de instalación: docs/materiales-desde-drive.md
 */

// ID de la carpeta principal: lo que aparece en la dirección después de /folders/
const CARPETA_ID = 'PEGA_AQUI_EL_ID_DE_LA_CARPETA';

// Minutos que se guarda la lista antes de volver a leer Drive
const MINUTOS_CACHE = 5;
const MAX_ARCHIVOS = 500;

const ESTACIONES = [
  ['juegosimbolico', 'Juego simbólico'],
  ['lectoescritura', 'Lecto-escritura'],
  ['logicomatematica', 'Lógico-matemática'],
  ['logicamatematica', 'Lógico-matemática'],
  ['mentalandia', 'Mentalandia'],
  ['sabiometro', 'Sabiómetro'],
];

const TIPOS = {
  'application/pdf': 'PDF',
  'application/vnd.google-apps.document': 'documento',
  'application/vnd.google-apps.presentation': 'presentación',
  'application/vnd.google-apps.spreadsheet': 'hoja de cálculo',
  'application/vnd.google-apps.form': 'formulario',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'documento',
  'application/msword': 'documento',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'presentación',
  'application/vnd.ms-powerpoint': 'presentación',
};

function doGet() {
  const cache = CacheService.getScriptCache();
  let json = cache.get('materiales');
  if (!json) {
    json = JSON.stringify(leerMateriales_());
    // La caché admite hasta 100 KB por clave; si la lista es mayor, no se guarda
    if (json.length < 100000) cache.put('materiales', json, MINUTOS_CACHE * 60);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

// Ejecuta esta función desde el editor para comprobar qué se publicará
function probar() {
  const datos = leerMateriales_();
  Logger.log('Archivos publicados: ' + datos.materiales.length);
  datos.materiales.forEach(function (m) { Logger.log('[' + (m.categoria || 'General') + '] ' + m.titulo + ' (' + m.tipo + ')'); });
  if (datos.privados) Logger.log('Archivos NO publicados porque no están compartidos con «Cualquier persona con el enlace»: ' + datos.privados);
}

function leerMateriales_() {
  const raiz = DriveApp.getFolderById(CARPETA_ID);
  const salida = { actualizado: new Date().toISOString(), materiales: [], privados: 0 };
  recorrer_(raiz, '', salida, 0);
  salida.materiales.sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
  return salida;
}

function recorrer_(carpeta, categoria, salida, nivel) {
  const archivos = carpeta.getFiles();
  while (archivos.hasNext() && salida.materiales.length < MAX_ARCHIVOS) {
    añadir_(archivos.next(), categoria, salida);
  }
  if (nivel > 3) return; // evita recorrer árboles demasiado profundos
  const subcarpetas = carpeta.getFolders();
  while (subcarpetas.hasNext()) {
    const sub = subcarpetas.next();
    // En la carpeta principal, cada subcarpeta es una estación; más abajo se hereda
    const cat = nivel === 0 ? estacion_(sub.getName()) : categoria;
    recorrer_(sub, cat, salida, nivel + 1);
  }
}

function añadir_(archivo, categoria, salida) {
  try {
    if (archivo.isTrashed()) return;
    // Accesos directos: se publica el archivo al que apuntan
    if (archivo.getMimeType() === 'application/vnd.google-apps.shortcut') {
      archivo = DriveApp.getFileById(archivo.getTargetId());
      if (archivo.isTrashed()) return;
    }
    const acceso = archivo.getSharingAccess();
    if (acceso !== DriveApp.Access.ANYONE && acceso !== DriveApp.Access.ANYONE_WITH_LINK) {
      salida.privados++;
      return;
    }
    const tipo = archivo.getMimeType();
    salida.materiales.push({
      id: archivo.getId(),
      titulo: archivo.getName().replace(/\.[a-z0-9]{2,5}$/i, ''),
      descripcion: archivo.getDescription() || '',
      categoria: categoria,
      url: archivo.getUrl(),
      tipo: TIPOS[tipo] || (tipo.indexOf('image/') === 0 ? 'imagen' : tipo.indexOf('video/') === 0 ? 'vídeo' : 'archivo'),
      fecha: archivo.getLastUpdated().toISOString(),
    });
  } catch (e) {
    // Un archivo sin acceso (por ejemplo, el destino de un acceso directo) no detiene el resto
  }
}

function estacion_(nombre) {
  const clave = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  for (let i = 0; i < ESTACIONES.length; i++) {
    if (clave.indexOf(ESTACIONES[i][0]) !== -1) return ESTACIONES[i][1];
  }
  return ''; // subcarpeta que no es una estación: sus archivos salen como «General»
}
