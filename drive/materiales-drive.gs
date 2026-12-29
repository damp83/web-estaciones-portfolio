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
// Con la actualización automática instalada, la lista se renueva en segundo plano y se guarda durante más
// tiempo (6 horas es el máximo de Google), así nadie espera a que se recorra Drive al abrir la web
const MINUTOS_CACHE_AUTOMATICA = 360;
// Google limita cuánto pueden trabajar al día los activadores (90 minutos en las cuentas gratuitas).
// Con muchos archivos la lista se renueva más despacio para no pasar de estos minutos
const MINUTOS_AL_DIA = 60;
const CLAVE_CACHE = 'materiales';
const MAX_ARCHIVOS = 2000;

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
  return leerCache_() || generarLista_(MINUTOS_CACHE);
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
  guardarCache_(json, minutos * 60);
  return json;
}

// La caché admite hasta 100 KB por clave, así que la lista se guarda en trozos.
// Cada lista lleva su propia marca: nunca se mezclan trozos de dos listas distintas
function guardarCache_(json, segundos) {
  const LARGO = 30000; // caracteres: como mucho 90 KB, aunque lleven tildes
  const marca = CLAVE_CACHE + ':' + Date.now() + ':';
  const trozos = {};
  let n = 0;
  for (let i = 0; i < json.length; i += LARGO) trozos[marca + n++] = json.slice(i, i + LARGO);
  const cache = CacheService.getScriptCache();
  cache.putAll(trozos, segundos);
  cache.put(CLAVE_CACHE, JSON.stringify({ marca: marca, n: n }), segundos);
}

function leerCache_() {
  const cache = CacheService.getScriptCache();
  let indice;
  try { indice = JSON.parse(cache.get(CLAVE_CACHE)); } catch (e) { return null; }
  if (!indice || !indice.n) return null;
  const claves = [];
  for (let i = 0; i < indice.n; i++) claves.push(indice.marca + i);
  const trozos = cache.getAll(claves);
  // Si Google ha borrado algún trozo antes de tiempo, se vuelve a leer Drive
  if (claves.some(function (c) { return !trozos[c]; })) return null;
  return claves.map(function (c) { return trozos[c]; }).join('');
}

// La ejecuta el activador cada 5 minutos (ver instalarActualizacionAutomatica)
function actualizarCache() {
  const cache = CacheService.getScriptCache();
  const ultima = JSON.parse(cache.get('ultimaLectura') || '{}');
  // Descanso según lo que tardó la última vez: con 10 segundos basta con 4 minutos; con 1 minuto, 24
  const descanso = (ultima.segundos || 0) * 1440 / (MINUTOS_AL_DIA * 60) * 60000;
  if (ultima.fin && Date.now() - ultima.fin < descanso && leerCache_()) return;
  const inicio = Date.now();
  generarLista_(MINUTOS_CACHE_AUTOMATICA);
  cache.put('ultimaLectura', JSON.stringify({ fin: Date.now(), segundos: (Date.now() - inicio) / 1000 }), MINUTOS_CACHE_AUTOMATICA * 60);
}

// Ejecútala UNA vez desde el editor: crea un activador que renueva la lista cada 5 minutos
function instalarActualizacionAutomatica() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'actualizarCache'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('actualizarCache').timeBased().everyMinutes(5).create();
  vaciarCache();
  actualizarCache();
  Logger.log('Actualización automática instalada: la lista se renueva sola.');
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
  const inicio = Date.now();
  const datos = leerMateriales_(true);
  const segundos = Math.round((Date.now() - inicio) / 1000);
  datos.revision.forEach(function (linea) { Logger.log(linea); });
  Logger.log('— Publicados: ' + datos.materiales.length + ' · No publicados por cómo están compartidos: ' + datos.privados + ' · Con error: ' + datos.errores);
  Logger.log('— Leer la carpeta ha tardado ' + segundos + ' segundos. Con la actualización automática, la lista se renueva cada ' + Math.max(5, Math.ceil(segundos * 1440 / (MINUTOS_AL_DIA * 60) / 5) * 5) + ' minutos, más o menos.');
  if (datos.materiales.length >= MAX_ARCHIVOS) Logger.log('⚠️ Se ha llegado al máximo de ' + MAX_ARCHIVOS + ' archivos: los demás no salen en la web.');
  if (datos.privados) {
    Logger.log('Para publicarlos, compártelos (o la carpeta) con «Cualquier persona con el enlace · Lector». En una unidad compartida, revisa también su configuración y la de tu organización: pueden impedir compartir fuera del centro.');
  }
  Logger.log('Para que la web vea los cambios al momento, ejecuta «vaciarCache».');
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
