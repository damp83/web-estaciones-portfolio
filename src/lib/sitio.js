import { TAREAS, rutaTarea, rutaPictos, imagenCompartir } from './tareas.js';

// Datos generales de la web. Los usan las páginas, los PDF (docs/guia/generar.js) y la compilación (vite.config.js).
// Si cambia la dirección de la web, cámbiala aquí y vuelve a generar los PDF.
export const URL_WEB = 'https://estacionesaprendizaje.vercel.app';
export const CORREO_CONTACTO = 'estacionesaprendizaje@gmail.com';
export const URL_LICENCIA = 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es';
export const IMAGEN_COMPARTIR = '/compartir.jpg';

// Título y resumen de cada página: pestaña del navegador, Google y vista previa al compartir el enlace.
// «indexar: false» pide a los buscadores que no la muestren.
export const PAGINAS = {
  '/': { titulo: 'Estaciones de aprendizaje · CEIP La Arboleda', descripcion: 'Guía, fichas en tres niveles y plantillas gratis para trabajar por estaciones en Infantil y primer ciclo de Primaria.' },
  '/metodologia': { titulo: 'Cómo trabajamos por estaciones · CEIP La Arboleda', descripcion: 'Cinco estaciones, equipos heterogéneos y tres niveles: así se organiza el aula y así se relaciona con el currículo.' },
  '/llevatelo': { titulo: 'Llévatelo a tu aula: estaciones de aprendizaje', descripcion: 'Descarga gratis la guía, las plantillas y una tarea completa de cada estación, con fichas Semilla, Brote y Árbol.' },
  '/materiales': { titulo: 'Materiales por estaciones · CEIP La Arboleda', descripcion: 'Recursos para lecto-escritura, lógico-matemática, Mentalandia, Sabiómetro y juegos de mesa.' },
  '/herramientas': { titulo: 'Herramientas para las estaciones de aprendizaje', descripcion: 'Planificador semanal, temporizador para la pizarra y plan para un sustituto. Gratis y sin registro.' },
  '/temporizador': { titulo: 'Temporizador de rotaciones para el aula', descripcion: 'Temporizador para proyectar en la pizarra: encadena los turnos, avisa para recoger y muestra a qué estación va cada equipo.' },
  '/sustitucion': { titulo: 'Plan para un sustituto: hoy hay estaciones', descripcion: 'Rellena e imprime dos hojas para que otra persona pueda dar la sesión de estaciones: horario, equipos, tareas y consejos.' },
  '/planificador': { titulo: 'Planificador semanal de estaciones', descripcion: 'Elige la tarea de cada estación, calcula las copias y descarga los materiales de la semana listos para imprimir.' },
  '/evaluacion': { titulo: 'Evaluación en las estaciones · CEIP La Arboleda', descripcion: 'Rúbricas y registros para seguir el progreso de cada alumno.' },
  '/galeria': { titulo: 'Galería · CEIP La Arboleda', descripcion: 'El trabajo por estaciones en imágenes.', indexar: false },
  '/trayectoria': { titulo: 'Quiénes somos · Estaciones de aprendizaje', descripcion: 'Los docentes que hacen posible el proyecto de estaciones del CEIP La Arboleda (Murcia).' },
  '/familias': { titulo: 'Las estaciones en casa: actividades en familia', descripcion: 'Cinco actividades sencillas para jugar en familia con cosas que ya tenéis en casa.' },
  '/privacidad': { titulo: 'Privacidad · Estaciones de aprendizaje', descripcion: 'Qué datos trata esta web y cómo contactar con nosotros.' },
  ...Object.fromEntries(TAREAS.map(t => [rutaTarea(t), { titulo: `${t.tarea}: fichas de ${t.estacion}`, descripcion: t.resumen, imagen: imagenCompartir(t) }])),
  ...Object.fromEntries(TAREAS.map(t => [rutaPictos(t), { titulo: `${t.tarea}: instrucciones con pictogramas`, descripcion: 'Los pasos de la tarea en dibujos y con sonido, para quien aún no lee.', imagen: imagenCompartir(t) }])),
};
