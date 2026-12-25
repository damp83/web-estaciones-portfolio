// Instrucciones con pictogramas para quien aún no lee, por tarea (la clave es el slug de lib/tareas.js).
// Frases cortas, pensadas para escucharse. «picto» es una clave de PICTOS.
// Si cambias algo, ejecuta «node docs/guia/pictogramas.js» para actualizar las imágenes y los PDF.

// Número de cada pictograma en ARASAAC (https://arasaac.org/pictograms/es/<número>)
export const PICTOS = {
  ficha: 11263, sacar: 5568, tocar: 3293, escribir: 2380, completar: 37405, adivinar: 11163, recoger: 32663,
  llenar: 7146, contar: 2714, ayudar: 32648, mirar: 6564, leer: 7141, corregir: 6998, senalar: 6612, dibujar: 8088,
  tablero: 21397, dado: 31071, carta: 3181, narrar: 6461, final: 8115, cuento: 38631,
};

const COGER = { picto: 'ficha', texto: 'Coge tu ficha.' };
const RECOGER = { picto: 'recoger', texto: 'Recoge la mesa.' };
const AYUDAR = { picto: 'ayudar', texto: '¿Has terminado? Ayuda a un compañero.' };

export const PASOS_PICTO = {
  'describo-objetos': [
    COGER,
    { picto: 'sacar', texto: 'Saca un objeto de la bolsa. ¡Sin mirar!' },
    { picto: 'tocar', texto: 'Tócalo y míralo bien.' },
    { picto: 'escribir', texto: 'Escribe cómo es.' },
    { picto: 'adivinar', texto: 'Di cómo es, sin decir el nombre. ¿Lo adivinan?' },
    RECOGER,
  ],
  'litros-medios-y-cuartos': [
    COGER,
    { picto: 'llenar', texto: 'Llena el vaso hasta arriba.' },
    { picto: 'contar', texto: 'Vacíalo en el brik y cuenta en voz alta.' },
    { picto: 'completar', texto: 'Completa tu ficha.' },
    AYUDAR,
    RECOGER,
  ],
  'leo-carteles': [
    COGER,
    { picto: 'mirar', texto: 'Mira el dibujo del cartel.' },
    { picto: 'leer', texto: 'Lee el cartel con calma.' },
    { picto: 'completar', texto: 'Completa tu ficha.' },
    { picto: 'corregir', texto: 'Corregid en pareja.' },
    RECOGER,
  ],
  'combina-las-lineas': [
    COGER,
    { picto: 'senalar', texto: 'Pon un dedo arriba y otro a la izquierda. ¿Dónde se juntan?' },
    { picto: 'dibujar', texto: 'Dibuja ahí las líneas juntas.' },
    { picto: 'corregir', texto: 'Corregid en pareja.' },
    AYUDAR,
    RECOGER,
  ],
  'el-camino-de-los-cuentos': [
    { picto: 'tablero', texto: 'Poned la ficha en la salida.' },
    { picto: 'dado', texto: 'Tira el dado y avanza.' },
    { picto: 'carta', texto: 'Coge una carta del color de la casilla.' },
    { picto: 'narrar', texto: 'Di una frase del cuento.' },
    { picto: 'final', texto: 'En la meta, inventad el final.' },
    { picto: 'cuento', texto: 'Contad el cuento entero.' },
  ],
};

export const imagenPicto = (picto) => `/pictogramas/${picto}.png`;
export const pdfPictos = (slug) => `/guia/pictogramas/${slug}.pdf`;
export const CREDITO_ARASAAC = 'Pictogramas: Sergio Palao para ARASAAC (arasaac.org), propiedad del Gobierno de Aragón, con licencia Creative Commons BY-NC-SA.';
