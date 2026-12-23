// Contenido de «Llévatelo a tu aula». Lo usan la página web y los PDF (docs/guia/generar.js):
// si cambias algo aquí, vuelve a generar los PDF para que digan lo mismo.

// Correo del centro para quien quiera preguntar. Vacío = no se muestra ningún contacto.
export const CORREO_CONTACTO = '';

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
export const URL_LICENCIA = 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es';

// Tareas reales del aula, una por estación. «estilo» es la estación de lib/estaciones.js de la que toma color e icono
export const EJEMPLOS = [
  {
    estacion: 'Lecto-escritura', estilo: 'Lecto-escritura', tarea: 'Describo objetos', mini: DIR + 'mini-lengua.webp',
    resumen: 'Sacan sin mirar un objeto de la bolsa misteriosa, lo tocan y lo describen en seis pasos. Al final, los demás adivinan qué es.',
    material: 'Bolsa de tela con 10-12 objetos del aula, mural, fichas y lápiz.',
    niveles: [['Semilla', 'Rodea palabras y completa frases con inicio dado.'], ['Brote', 'Planifica los seis pasos y escribe la descripción.'], ['Árbol', 'Descubre un objeto misterioso, usa comparaciones y crea una adivinanza.']],
    archivos: [['Guía, fichas y solucionario', DIR + 'lecto-escritura-describo-objetos.pdf']],
  },
  {
    estacion: 'Lógico-matemática', estilo: 'Lógico-matemática', tarea: 'Litros, medios y cuartos', mini: DIR + 'mini-mates.webp',
    resumen: 'Llenan un brik de un litro con botellas y vasos, y cuentan en voz alta cuántos hacen falta. Después pasan a los dibujos y a los números.',
    material: 'Un brik de 1 litro, 2 botellas de medio litro, 4 vasos de un cuarto, arroz o lentejas y un embudo.',
    niveles: [['Semilla', 'Cuenta cuántos llenan el brik y colorea la jarra.'], ['Brote', 'Completa equivalencias y resuelve el problema del zumo.'], ['Árbol', 'Busca dos formas de llenar el brik e inventa un problema.']],
    archivos: [['Guía, fichas y solucionario', DIR + 'logico-matematica-litros-medios-cuartos.pdf']],
  },
  {
    estacion: 'Sabiómetro', estilo: 'Sabiómetro', tarea: 'Leo carteles', mini: DIR + 'mini-sabiometro.webp',
    resumen: 'Leen carteles como los del cole y el barrio, y buscan qué es, cuándo, dónde, cuánto cuesta y quién lo organiza.',
    material: 'Tres carteles en color plastificados, fichas, lápiz y solucionario.',
    niveles: [['Semilla', 'Rodea y une los datos del cartel.'], ['Brote', 'Escribe los datos y saca conclusiones.'], ['Árbol', 'Compara dos carteles, calcula con euros y crea el suyo.']],
    archivos: [['Guía, carteles, fichas y solucionario', DIR + 'sabiometro-leo-carteles.pdf']],
  },
  {
    estacion: 'Mentalandia', estilo: 'Mentalandia', tarea: 'Combina las líneas', mini: DIR + 'mini-mentalandia.webp',
    resumen: 'En cada casilla dibujan juntas las líneas de su columna y las de su fila. Hay cinco modelos por nivel para que no se copien.',
    material: 'Fichas, lápiz, goma, regla y solucionario. Plastificadas, se reutilizan con rotulador borrable.',
    niveles: [['Brote', 'Completa la cuadrícula con líneas y una figura.'], ['Árbol', 'Deduce las cuatro cabeceras escondidas y completa el resto.']],
    archivos: [['Guía, 10 modelos y solucionarios', DIR + 'mentalandia-combina-las-lineas.pdf']],
    credito: 'Idea original: actividad «Line Combination» de @smartycapy.',
  },
  {
    estacion: 'Juego de mesa', estilo: 'Juego simbólico', tarea: 'El camino de los cuentos', mini: DIR + 'mini-juego.webp',
    resumen: 'Juego cooperativo: una sola ficha recorre el inicio, el nudo y el final mientras el equipo inventa un cuento entre todos.',
    material: 'Tablero en A3, 54 cartas, 8 cartas de ayuda, un dado, una ficha y la hoja del cuento.',
    niveles: [['Más fácil', 'Una sola frase por turno y sin cartas de error creativo.'], ['Más difícil', 'Cada frase usa una palabra de enlace distinta.']],
    archivos: [['Guía, cartas y hoja del cuento', DIR + 'juego-camino-de-los-cuentos-guia-y-cartas.pdf'], ['Tablero (A3)', DIR + 'juego-camino-de-los-cuentos-tablero-a3.pdf']],
    credito: 'Inspirado en la «Gramática de la fantasía» de Gianni Rodari.',
  },
];

export const CONSEJOS = [
  { problema: 'El primer día es un caos', idea: 'Empieza con 2 estaciones que ya conozcan y añade una nueva cuando las rotaciones salgan solas.' },
  { problema: 'Un equipo termina antes', idea: 'Incluye un reto al final de la ficha o proponles ayudar a un compañero.' },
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
