// Contenido de «Llévatelo a tu aula». Lo usan la página web y los PDF (docs/guia/generar.js):
// si cambias algo aquí, vuelve a generar los PDF para que digan lo mismo.

// Correo del centro para quien quiera preguntar. Vacío = no se muestra ningún contacto.
export const CORREO_CONTACTO = '';

export const PDF_GUIA = '/guia/guia-estaciones.pdf';
export const PDF_PLANTILLAS = '/guia/plantillas-estaciones.pdf';

export const PASOS = [
  { titulo: 'Prepara el espacio', texto: 'Junta mesas o reserva rincones para 5 zonas. Pon en cada una su cartel y una bandeja con todo lo necesario, para que nadie tenga que levantarse a buscar material.' },
  { titulo: 'Forma 5 grupos', texto: 'Grupos pequeños y flexibles: mezcla niveles cuando la tarea sea abierta y agrupa por necesidades cuando quieras reforzar o ampliar. Cámbialos a lo largo del curso.' },
  { titulo: 'Diseña una tarea por estación', texto: 'Tareas cortas, que quepan en 10 minutos y se entiendan con un dibujo. Prevé tres niveles: inicial, medio y reto.' },
  { titulo: 'Explica antes de empezar', texto: 'Dedica unos 20 minutos a enseñar las 5 tareas a todo el grupo. Haz un ejemplo delante de la clase y deja las instrucciones a la vista.' },
  { titulo: 'Rota con una alarma', texto: '10 minutos de trabajo y 1 minuto para recoger. Al sonar la alarma, cada grupo deja la bandeja lista para el siguiente y pasa a la próxima estación.' },
  { titulo: 'Observa y ajusta', texto: 'Quédate en el Sabiómetro con un grupo cada vez y anota lo que ves. Con eso decides qué reforzar o ampliar en la próxima sesión.' },
];

export const HORARIOS = [
  { titulo: 'En una sesión larga', total: '75 min', partes: ['20 min: explicar las 5 tareas', '55 min: 5 turnos de 10 + 1 min'] },
  { titulo: 'En dos sesiones cortas', total: '53 + 27 min', partes: ['Día 1: 20 min de explicación y 3 turnos', 'Día 2: 5 min de repaso y los 2 turnos que faltan'] },
];

// Una tarea de ejemplo por estación, con sus tres niveles. El nombre debe coincidir con lib/estaciones.js
export const EJEMPLOS = [
  { estacion: 'Juego simbólico', tarea: 'La tienda del barrio', material: 'Envases vacíos, cestas, carteles de precios y monedas de juguete.', niveles: ['Compra y vende nombrando los productos.', 'Sigue una lista de la compra de tres productos.', 'Prepara la lista, atiende al cliente y calcula cuánto cuesta.'] },
  { estacion: 'Lecto-escritura', tarea: 'La caja de los sonidos', material: 'Objetos pequeños, letras móviles y bandeja de sémola o pizarra.', niveles: ['Agrupa los objetos que empiezan por el mismo sonido.', 'Forma el nombre del objeto con letras móviles.', 'Escribe una frase con dos objetos de la caja.'] },
  { estacion: 'Lógico-matemática', tarea: 'Construye el número', material: 'Regletas o tapones, dados y tarjetas con números.', niveles: ['Tira el dado y coloca tantos tapones como puntos.', 'Forma el número de la tarjeta de dos maneras distintas.', 'Inventa un problema que se resuelva con ese número.'] },
  { estacion: 'Mentalandia', tarea: '¿Qué ha cambiado?', material: 'Objetos del aula, un pañuelo y tarjetas con series.', niveles: ['Mira 4 objetos y di cuál ha desaparecido.', 'Mira 6 objetos y ponlos en el mismo orden.', 'Crea una serie con una regla secreta para tu grupo.'] },
  { estacion: 'Sabiómetro', tarea: 'Enséñame lo que sabes', material: 'Hoja de observación y material de las otras estaciones.', niveles: ['Repite la tarea con ayuda y material.', 'Resuélvela sin ayuda y explica cómo lo has hecho.', 'Aplica lo aprendido a una situación nueva.'] },
];
export const NIVELES = ['Inicial', 'Medio', 'Reto'];

export const CONSEJOS = [
  { problema: 'El primer día es un caos', idea: 'Empieza con 2 estaciones que ya conozcan y añade una nueva cuando las rotaciones salgan solas.' },
  { problema: 'Un grupo termina antes', idea: 'Deja en cada bandeja una tarjeta de reto que puedan hacer sin preguntar.' },
  { problema: 'Me interrumpen en el Sabiómetro', idea: 'Acordad que primero se mira el cartel, después se pregunta al grupo y solo al final al docente.' },
  { problema: 'Estoy solo o sola en el aula', idea: 'Aprovecha los desdobles o apoyos para la sesión de estaciones. Sin apoyo, usa en las otras cuatro tareas ya conocidas.' },
  { problema: 'No da tiempo a recoger', idea: 'Practicad la recogida como un juego y poned una foto de cómo debe quedar la bandeja.' },
];

export const COMPROBACION = [
  '5 zonas separadas, cada una con su cartel',
  '5 bandejas con el material completo',
  'Instrucciones con dibujos o fotos a la vista',
  'Tres niveles previstos en cada tarea',
  'Una tarjeta de reto para quien termine antes',
  'Grupos hechos y cuadro de rotaciones en la pared',
  'Alarma preparada: 10 min + 1 min',
  'Hoja de observación impresa para el Sabiómetro',
];

export const PLANTILLAS = [
  'Cartel de cada estación, para colgar',
  'Cuadro de rotaciones de los 5 grupos',
  'Planificación de la sesión, con tres niveles',
  'Hoja de observación del Sabiómetro',
  'Lista de comprobación antes de empezar',
];
