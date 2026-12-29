// Tareas reales del aula, una por estación. Cada una tiene su página en /tareas/<slug>.
// «estacion» debe coincidir con lib/estaciones.js. Los textos salen de la guía docente de cada PDF.
// Para añadir una: ponla aquí, añade su slug en vercel.json y ejecuta «node docs/guia/muestras.js».
// «fichas»: páginas del primer PDF que se fotocopian, para el planificador semanal (una por alumno o, con 'equipo', una por equipo).
// Las instrucciones con pictogramas están en lib/pictogramas.js.
const DIR = '/guia/ejemplos/';

export const TAREAS = [
  {
    slug: 'describo-objetos', estacion: 'Lecto-escritura', tarea: 'Describo objetos', mini: DIR + 'mini-lengua.webp',
    resumen: 'Sacan sin mirar un objeto de la bolsa misteriosa, lo tocan y lo describen en seis pasos. Al final, los demás adivinan qué es.',
    trabaja: ['Describir de forma ordenada: qué es, tamaño y forma, color, material y tacto, partes y para qué sirve.', 'Tocar y observar un objeto real antes de escribir.', 'Leer en voz alta la descripción para que los demás adivinen.'],
    material: 'Bolsa de tela con 10-12 objetos del aula, mural, fichas y lápiz.',
    niveles: [['Semilla', 'Rodea palabras y completa frases con inicio dado.'], ['Brote', 'Planifica los seis pasos y escribe la descripción.'], ['Árbol', 'Descubre un objeto misterioso, usa comparaciones y crea una adivinanza.']],
    tiempos: [['0-1', 'El lector lee la tarjeta y cada uno coge su ficha.'], ['1-2', 'Sacan un objeto de la bolsa, lo tocan y lo observan.'], ['2-7', 'Escriben en la ficha con el mural delante.'], ['7-9', 'Juego «¿Qué objeto es?»: leen sin decir el nombre.'], ['9-10', 'Guardan los objetos y las fichas.']],
    consejos: ['Cambia los objetos de la bolsa entre sesiones para que no se repitan.', 'Si no hay objetos suficientes, usa las tarjetas de objetos de la página 7.'],
    archivos: [['Guía, fichas y solucionario', DIR + 'lecto-escritura-describo-objetos.pdf']],
    fichas: [['Ficha Semilla', [4]], ['Ficha Brote', [5]], ['Ficha Árbol', [6]]],
    muestras: [[0, 2, 'Tarjeta de la estación'], [0, 3, 'Mural de los 6 pasos'], [0, 4, 'Ficha Semilla'], [0, 5, 'Ficha Brote'], [0, 6, 'Ficha Árbol']],
  },
  {
    slug: 'litros-medios-y-cuartos', estacion: 'Lógico-matemática', tarea: 'Litros, medios y cuartos', mini: DIR + 'mini-mates.webp',
    resumen: 'Llenan un brik de un litro con botellas y vasos, y cuentan en voz alta cuántos hacen falta. Después pasan a los dibujos y a los números.',
    trabaja: ['El litro, el medio litro y el cuarto de litro.', 'Equivalencias: 1 litro son 2 medios litros o 4 cuartos.', 'Comparar capacidades y resolver problemas sencillos.'],
    material: 'Un brik de 1 litro, 2 botellas de medio litro, 4 vasos de un cuarto, arroz o lentejas y un embudo.',
    niveles: [['Semilla', 'Cuenta cuántos llenan el brik y colorea la jarra.'], ['Brote', 'Completa equivalencias y resuelve el problema del zumo.'], ['Árbol', 'Busca dos formas de llenar el brik e inventa un problema.']],
    tiempos: [['0-1', 'El lector lee la tarjeta y cada uno coge la ficha de su gomet.'], ['1-4', 'Experimentan por turnos: uno llena y el resto cuenta en voz alta.'], ['4-9', 'Cada uno completa su ficha. Quien termina hace el reto o ayuda a un compañero.'], ['9-10', 'Recogen y dejan la bandeja preparada.']],
    consejos: ['Insiste en llenar cada recipiente hasta arriba: si no, las cuentas no salen.', 'Con arroz o lentejas no se moja nada. Si usas agua, pon una bandeja grande y un trapo.', 'Pregunta clave: «¿Qué cabe más, una botella de medio litro o dos vasos de un cuarto?».'],
    archivos: [['Guía, fichas y solucionario', DIR + 'logico-matematica-litros-medios-cuartos.pdf']],
    fichas: [['Ficha Semilla', [3]], ['Ficha Brote', [4]], ['Ficha Árbol', [5]]],
    muestras: [[0, 2, 'Tarjeta de la estación'], [0, 3, 'Ficha Semilla'], [0, 4, 'Ficha Brote'], [0, 5, 'Ficha Árbol']],
  },
  {
    slug: 'leo-carteles', estacion: 'Sabiómetro', tarea: 'Leo carteles', mini: DIR + 'mini-sabiometro.webp',
    resumen: 'Leen carteles como los del cole y el barrio, y buscan qué es, cuándo, dónde, cuánto cuesta y quién lo organiza.',
    trabaja: ['Localizar información concreta en un cartel.', 'Sacar conclusiones sencillas y comparar dos carteles.', 'Reconocer las partes de un cartel: título, imagen, datos y mensaje final.'],
    material: 'Tres carteles en color plastificados, fichas, lápiz y solucionario.',
    niveles: [['Semilla', 'Rodea y une los datos del cartel.'], ['Brote', 'Escribe los datos y saca conclusiones.'], ['Árbol', 'Compara dos carteles, calcula con euros y crea el suyo.']],
    tiempos: [['0-1', 'El lector lee la tarjeta y cada uno coge la ficha de su gomet.'], ['1-2', 'Miran el título y la imagen: ¿de qué tratará?'], ['2-8', 'Leen el cartel y completan la ficha.'], ['8-10', 'Corrigen en pareja con el solucionario y recogen.']],
    consejos: ['Cuelga los carteles en la estación o déjalos sobre la mesa.', 'Recuérdales que pueden volver a mirar el cartel: la respuesta está ahí.'],
    archivos: [['Guía, carteles, fichas y solucionario', DIR + 'sabiometro-leo-carteles.pdf']],
    fichas: [['Ficha Semilla', [6]], ['Ficha Brote', [7]], ['Ficha Árbol', [8]]],
    muestras: [[0, 3, 'Cartel A'], [0, 4, 'Cartel B'], [0, 6, 'Ficha Semilla'], [0, 7, 'Ficha Brote'], [0, 8, 'Ficha Árbol']],
  },
  {
    slug: 'combina-las-lineas', estacion: 'Mentalandia', tarea: 'Combina las líneas', mini: DIR + 'mini-mentalandia.webp',
    resumen: 'En cada casilla dibujan juntas las líneas de su columna y las de su fila. Hay cinco modelos por nivel para que no se copien.',
    trabaja: ['Atención sostenida y memoria de trabajo.', 'Percepción visual: líneas verticales, horizontales e inclinadas.', 'Razonamiento lógico: deducir las líneas que faltan.', 'Revisar antes de dar por terminada una casilla.'],
    material: 'Fichas, lápiz, goma, regla y solucionario. Plastificadas, se reutilizan con rotulador borrable.',
    niveles: [['Brote', 'Completa la cuadrícula con líneas y una figura.'], ['Árbol', 'Deduce las cuatro cabeceras escondidas y completa el resto.']],
    tiempos: [['0-1', 'El lector lee la tarjeta y el ejemplo, y cada uno coge su ficha.'], ['1-7', 'Completan la cuadrícula, casilla a casilla.'], ['7-9', 'Por parejas, comprueban con el solucionario y corrigen.'], ['9-10', 'Recogen. Quien terminó antes ayuda a un compañero.']],
    consejos: ['Enseña el «dedo doble»: un dedo en la columna, otro en la fila y los dos van hasta la casilla.', 'Recomienda ir fila a fila.', 'Pregunta clave: «¿Cómo sabes qué líneas van en esta casilla?».'],
    archivos: [['Guía, 10 modelos y solucionarios', DIR + 'mentalandia-combina-las-lineas.pdf']],
    fichas: [['Ficha Brote, 5 modelos', [3, 4, 5, 6, 7]], ['Ficha Árbol, 5 modelos', [8, 9, 10, 11, 12]]],
    muestras: [[0, 2, 'Tarjeta de la estación'], [0, 3, 'Ficha Brote, modelo A'], [0, 8, 'Ficha Árbol, modelo A'], [0, 13, 'Solucionario']],
    credito: 'Idea original: actividad «Line Combination» de @smartycapy.',
  },
  {
    slug: 'el-camino-de-los-cuentos', estacion: 'Juegos de mesa', tambienEn: 'Lecto-escritura', tarea: 'El camino de los cuentos', mini: DIR + 'mini-juego.webp',
    resumen: 'Juego cooperativo: una sola ficha recorre el inicio, el nudo y el final mientras el equipo inventa un cuento entre todos.',
    trabaja: ['Inventar y contar un cuento con inicio, nudo y final.', 'Usar palabras de enlace para unir las ideas.', 'Escuchar a los demás y ponerse de acuerdo.'],
    material: 'Tablero en A3, 54 cartas, 8 cartas de ayuda, un dado, una ficha y la hoja del cuento.',
    niveles: [['Más fácil', 'Una sola frase por turno y sin cartas de error creativo.'], ['Más difícil', 'Cada frase usa una palabra de enlace distinta.']],
    tiempos: [['0-1', 'El lector lee la tarjeta, eligen secretario y cogen la carta del protagonista.'], ['1-8', 'Tiran el dado por turnos y van contando el cuento.'], ['8-9', 'En la meta inventan el final y el narrador cuenta el cuento completo.'], ['9-10', 'Revisan la hoja del cuento y recogen.']],
    consejos: ['Imprime las cartas a doble cara, por el borde largo: cada mazo lleva el reverso del color de su casilla.', 'Plastifica y recorta las cartas para que duren.'],
    archivos: [['Guía, cartas y hoja del cuento', DIR + 'juego-camino-de-los-cuentos-guia-y-cartas.pdf'], ['Tablero (A3)', DIR + 'juego-camino-de-los-cuentos-tablero-a3.pdf']],
    fichas: [['Hoja del cuento', [5], 'equipo']],
    muestras: [[1, 1, 'Tablero'], [0, 3, 'Tarjeta de la estación'], [0, 6, 'Cartas de personaje'], [0, 18, 'Cartas de ayuda'], [0, 5, 'Hoja del cuento']],
    nota: 'Es una tarea de Lecto-escritura en forma de juego: puedes usarla en esa estación o en la de Juegos de mesa.',
    credito: 'Inspirado en la «Gramática de la fantasía» de Gianni Rodari.',
  },
];

export const rutaTarea = (t) => `/tareas/${t.slug}`;
export const rutaPictos = (t) => `/tareas/${t.slug}/pictogramas`;
export const imagenMuestra = (t, i) => `${DIR}muestras/${t.slug}-${i + 1}.webp`;
export const imagenCompartir = (t) => `/compartir/${t.slug}.jpg`;
