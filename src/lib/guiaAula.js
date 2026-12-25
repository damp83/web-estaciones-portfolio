// Contenido de «Llévatelo a tu aula». Lo usan la página web y los PDF (docs/guia/generar.js):
// si cambias algo aquí, vuelve a generar los PDF para que digan lo mismo.

export const PDF_GUIA = '/guia/guia-estaciones.pdf';
export const PDF_PLANTILLAS = '/guia/plantillas-estaciones.pdf';

export const PASOS = [
  { titulo: 'Prepara el espacio', texto: 'Junta mesas o reserva rincones para 5 zonas. Pon en cada una su cartel y una bandeja con todo lo necesario, para que nadie tenga que levantarse a buscar material.' },
  { titulo: 'Forma 5 equipos', texto: 'Equipos heterogéneos de 4 o 5 niños y niñas, cada uno con un papel: lector, comprobador, secretario y guardián del material.' },
  { titulo: 'Diseña una tarea por estación', texto: 'Tareas de 10 minutos que empiecen con material concreto y terminen en la ficha, en tres niveles: Semilla, Brote y Árbol.' },
  { titulo: 'Explica antes de empezar', texto: 'Dedica unos 20 minutos a enseñar las 5 tareas a todo el grupo. Haz un ejemplo delante de la clase y deja las instrucciones a la vista.' },
  { titulo: 'Rota con una alarma', texto: '10 minutos de trabajo y 1 minuto para recoger. Al sonar la alarma, cada equipo deja la bandeja lista para el siguiente y pasa a la próxima estación.' },
  { titulo: 'Observa y ajusta', texto: 'Los equipos se corrigen con el solucionario. Mientras, quédate en el Sabiómetro y anota lo que ves: así decides el nivel de cada uno en la próxima sesión.' },
];

export const HORARIOS = [
  { titulo: 'En una sesión larga', total: 'Unos 70-75 min', partes: ['20 min: explicar las 5 tareas', '55 min: 5 turnos de 10 + 1 min'] },
  { titulo: 'En dos sesiones cortas', total: '53 + 27 min', partes: ['Día 1: 20 min de explicación y 3 turnos', 'Día 2: 5 min de repaso y los 2 turnos que faltan'] },
];

// Los tres niveles: el alumno coge la ficha con tantos círculos como gomets tiene en la tarjeta de su equipo
export const NIVELES = ['Semilla', 'Brote', 'Árbol'];
export const EXPLICACION_NIVELES = [
  { nivel: 'Semilla', circulos: '●', texto: 'Con apoyo: rodear, unir y completar.' },
  { nivel: 'Brote', circulos: '●●', texto: 'Nivel estándar: planificar, escribir y resolver.' },
  { nivel: 'Árbol', circulos: '●●●', texto: 'Ampliación: deducir, comparar y crear.' },
];

const DIR = '/guia/ejemplos/';
export const ZIP_EJEMPLOS = DIR + 'estaciones-ceip-la-arboleda.zip';
export const PDF_TARJETAS_NIVELES = DIR + 'tarjetas-niveles-equipos.pdf';
export const AUTORIA = 'Materiales de Diego Alberto Moya Puerta (CEIP La Arboleda), con licencia Creative Commons BY-NC-SA 4.0: puedes usarlos, copiarlos y adaptarlos citando la autoría, sin fines comerciales y con la misma licencia.';

export const CONSEJOS = [
  { problema: 'El primer día es un caos', idea: 'Empieza con 2 estaciones que ya conozcan y añade una nueva cuando las rotaciones salgan solas.' },
  { problema: 'Un equipo termina antes', idea: 'Quien acaba puede hacer la ficha del nivel superior, el reto final o ayudar a un compañero. Deja en la bandeja fichas de más de Brote y Árbol.' },
  { problema: 'Me interrumpen en el Sabiómetro', idea: 'Acordad que primero se mira la tarjeta de la estación, después se pregunta al equipo y solo al final al docente.' },
  { problema: 'Estoy solo o sola en el aula', idea: 'Aprovecha los desdobles o apoyos e invita cada semana a un familiar para que acompañe a los equipos.' },
  { problema: 'No da tiempo a recoger', idea: 'Practicad la recogida como un juego y poned una foto de cómo debe quedar la bandeja.' },
];

export const COMPROBACION = [
  '5 zonas separadas, cada una con su cartel',
  '5 bandejas con el material completo',
  'Instrucciones con dibujos o fotos a la vista',
  'Fichas Semilla, Brote y Árbol en cada estación',
  'Solucionario plastificado para corregirse',
  'Equipos hechos y cuadro de rotaciones en la pared',
  'Alarma preparada: 10 min + 1 min',
  'Hoja de observación impresa para el Sabiómetro',
];

export const PLANTILLAS = [
  'Cartel de cada estación, para colgar',
  'Cuadro de rotaciones de los 5 equipos',
  'Planificación de la sesión, con tres niveles',
  'Hoja de observación del Sabiómetro',
  'Lista de comprobación antes de empezar',
];
