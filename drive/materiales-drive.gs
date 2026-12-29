/**
 * Estaciones de Aprendizaje · Materiales desde Google Drive
 *
 * Publica como lista JSON los archivos de una carpeta de Drive para que la web
 * los muestre en «Materiales». Cada subcarpeta es una estación (Juegos de mesa,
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
// Con la actualización automática instalada, la lista se renueva cada 5 minutos en segundo plano
// y se guarda durante más tiempo, así nadie espera a que se recorra Drive al abrir la web
const MINUTOS_CACHE_AUTOMATICA = 20;
const CLAVE_CACHE = 'materiales';
const MAX_ARCHIVOS = 500;

const ESTACIONES = [
  ['juegosdemesa', 'Juegos de mesa'],
  ['juegodemesa', 'Juegos de mesa'],
  ['juegosimbolico', 'Juegos de mesa'], // nombre anterior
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

// Sin parámetros devuelve la lista; con ?archivo=ID, el contenido de ese archivo (para el planificador semanal)
function doGet(e) {
  const id = e && e.parameter && e.parameter.archivo;
  const json = id ? JSON.stringify(leerArchivo_(id)) : lista_();
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function lista_() {
  return CacheService.getScriptCache().get(CLAVE_CACHE) || generarLista_(MINUTOS_CACHE);
}

const MAX_MB_DESCARGA = 20;

// Solo entrega archivos que están en la lista publicada y que siguen compartidos con cualquiera que tenga el enlace.
// Los documentos de Google se convierten a PDF
function leerArchivo_(id) {
  try {
    if (!JSON.parse(lista_()).materiales.some(function (m) { return m.id === id; })) return { error: 'no-publicado' };
    const archivo = DriveApp.getFileById(id);
    const acceso = archivo.getSharingAccess();
    if (archivo.isTrashed() || (acceso !== DriveApp.Access.ANYONE && acceso !== DriveApp.Access.ANYONE_WITH_LINK)) return { error: 'no-publicado' };
    const tipo = archivo.getMimeType();
    if (tipo.indexOf('video/') === 0 || archivo.getSize() > MAX_MB_DESCARGA * 1024 * 1024) return { error: 'grande' };
    const blob = tipo.indexOf('application/vnd.google-apps.') === 0 ? archivo.getAs('application/pdf') : archivo.getBlob();
    return { id: id, nombre: archivo.getName(), tipo: blob.getContentType(), datos: Utilities.base64Encode(blob.getBytes()) };
  } catch (err) {
    return { error: 'fallo' };
  }
}

// Recorre Drive y guarda la lista en la caché durante los minutos indicados
function generarLista_(minutos) {
  const datos = leerMateriales_(false);
  const json = JSON.stringify({ actualizado: datos.actualizado, materiales: datos.materiales });
  // La caché admite hasta 100 KB por clave; si la lista es mayor, no se guarda
  if (json.length < 100000) CacheService.getScriptCache().put(CLAVE_CACHE, json, minutos * 60);
  return json;
}

// La ejecuta el activador cada 5 minutos (ver instalarActualizacionAutomatica)
function actualizarCache() {
  generarLista_(MINUTOS_CACHE_AUTOMATICA);
}

// Ejecútala UNA vez desde el editor: crea un activador que renueva la lista cada 5 minutos
function instalarActualizacionAutomatica() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'actualizarCache'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('actualizarCache').timeBased().everyMinutes(5).create();
  actualizarCache();
  Logger.log('Actualización automática instalada: la lista se renueva cada 5 minutos.');
}

// Por si se quiere volver al funcionamiento anterior
function quitarActualizacionAutomatica() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'actualizarCache'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  Logger.log('Actualización automática desactivada.');
}

const NOMBRES_ACCESO = {
  ANYONE: 'público',
  ANYONE_WITH_LINK: 'cualquier persona con el enlace',
  DOMAIN: 'solo tu organización',
  DOMAIN_WITH_LINK: 'solo tu organización con el enlace',
  PRIVATE: 'restringido',
};

// Ejecuta esta función desde el editor para comprobar qué se publicará y por qué
function probar() {
  let raiz;
  try {
    raiz = DriveApp.getFolderById(CARPETA_ID);
  } catch (e) {
    Logger.log('❌ No se puede abrir la carpeta con ID «' + CARPETA_ID + '». Revisa el ID y que esta cuenta tenga acceso. (' + e.message + ')');
    return;
  }
  Logger.log('Carpeta principal: «' + raiz.getName() + '»');
  const datos = leerMateriales_(true);
  datos.revision.forEach(function (linea) { Logger.log(linea); });
  Logger.log('— Publicados: ' + datos.materiales.length + ' · No publicados por cómo están compartidos: ' + datos.privados + ' · Con error: ' + datos.errores);
  if (datos.privados) {
    Logger.log('Para publicarlos, compártelos (o la carpeta) con «Cualquier persona con el enlace · Lector». En una unidad compartida, revisa también su configuración y la de tu organización: pueden impedir compartir fuera del centro.');
  }
  Logger.log('La web se actualiza en unos ' + MINUTOS_CACHE + ' minutos (o al ejecutar «vaciarCache»).');
}

// Borra la lista guardada para que la web vea los cambios al momento
function vaciarCache() {
  CacheService.getScriptCache().remove(CLAVE_CACHE);
  Logger.log('Caché vaciada.');
}

function leerMateriales_(conRevision) {
  const raiz = DriveApp.getFolderById(CARPETA_ID);
  const salida = { actualizado: new Date().toISOString(), materiales: [], privados: 0, errores: 0 };
  if (conRevision) salida.revision = [];
  recorrer_(raiz, '', [], salida, 0);
  salida.materiales.sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
  // La revisión (con nombres de archivos no publicados) solo se ve en el editor, nunca en la web
  return salida;
}

// ruta: subcarpetas por debajo de la estación (p. ej. ['Fichas de trazo', 'Vocales'])
function recorrer_(carpeta, categoria, ruta, salida, nivel) {
  const archivos = carpeta.getFiles();
  while (archivos.hasNext() && salida.materiales.length < MAX_ARCHIVOS) {
    añadir_(archivos.next(), categoria, ruta, salida);
  }
  if (nivel > 3) return; // evita recorrer árboles demasiado profundos
  const subcarpetas = carpeta.getFolders();
  while (subcarpetas.hasNext()) {
    const sub = subcarpetas.next();
    // En la carpeta principal, cada subcarpeta es una estación; más abajo se hereda
    const cat = nivel === 0 ? estacion_(sub.getName()) : categoria;
    if (salida.revision && nivel === 0) salida.revision.push('📁 «' + sub.getName() + '» → ' + (cat || 'General (el nombre no coincide con ninguna estación)'));
    // Una subcarpeta de la raíz que no es una estación cuenta como subcarpeta de «General»
    const subruta = nivel === 0 && cat ? [] : ruta.concat(sub.getName());
    recorrer_(sub, cat, subruta, salida, nivel + 1);
  }
}

function añadir_(archivo, categoria, ruta, salida) {
  const nombre = archivo.getName();
  const anotar = function (texto) { if (salida.revision) salida.revision.push('   ' + texto + ' «' + nombre + '»'); };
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
      anotar('⛔ No publicado (acceso: ' + (NOMBRES_ACCESO[String(acceso)] || String(acceso)) + '):');
      return;
    }
    const tipo = archivo.getMimeType();
    salida.materiales.push({
      id: archivo.getId(),
      titulo: archivo.getName().replace(/\.[a-z0-9]{2,5}$/i, ''),
      descripcion: archivo.getDescription() || '',
      categoria: categoria,
      subcarpeta: ruta[0] || '',           // primer nivel: se usa para filtrar
      ruta: ruta.join(' / '),               // ruta completa: se muestra en la tarjeta
      url: archivo.getUrl(),
      tipo: TIPOS[tipo] || (tipo.indexOf('image/') === 0 ? 'imagen' : tipo.indexOf('video/') === 0 ? 'vídeo' : 'archivo'),
      fecha: archivo.getLastUpdated().toISOString(),
    });
    anotar('✅ Publicado [' + (categoria || 'General') + (ruta.length ? ' › ' + ruta.join(' / ') : '') + ']:');
  } catch (e) {
    // Un archivo sin acceso (por ejemplo, el destino de un acceso directo) no detiene el resto
    salida.errores++;
    anotar('⚠️ Error (' + e.message + '):');
  }
}

function estacion_(nombre) {
  const clave = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  for (let i = 0; i < ESTACIONES.length; i++) {
    if (clave.indexOf(ESTACIONES[i][0]) !== -1) return ESTACIONES[i][1];
  }
  return ''; // subcarpeta que no es una estación: sus archivos salen como «General»
}
