// Cálculos y textos del plan para un sustituto
const aMinutos = (hora) => { const [h, m] = hora.split(':').map(Number); return h * 60 + m; };
const aHora = (min) => `${Math.floor(min / 60) % 24}:${String(min % 60).padStart(2, '0')}`;

// Filas del horario. Con hora de inicio da horas del reloj («9:20 - 9:31»); sin ella, solo la duración.
export const crearHorario = ({ inicio, explicacion, minutos, recogida, desde, hasta }) => {
  const filas = [];
  if (explicacion > 0) filas.push({ que: 'Explica las tareas a toda la clase, con un ejemplo de cada una', dura: explicacion });
  for (let t = desde; t <= hasta; t++) filas.push({ que: `Turno ${t}: ${minutos} min de trabajo${recogida ? ` y ${recogida} para recoger` : ''}`, dura: minutos + recogida });
  let reloj = inicio ? aMinutos(inicio) : null;
  return filas.map(f => {
    if (reloj === null) return { ...f, cuando: `${f.dura} min` };
    const cuando = `${aHora(reloj)} - ${aHora(reloj + f.dura)}`;
    reloj += f.dura;
    return { ...f, cuando };
  });
};

// Estación de un equipo en un turno: el mismo orden que el temporizador (equipoEnEstacion, en lib/rotaciones.js)
export const estacionDeEquipo = (equipo, turno, total) => (equipo + turno - 1) % total;

// Textos de la hoja que se pueden cambiar en cada plan, con una frase por línea.
// Lo que va antes de los dos puntos sale en negrita si es corto («Tu papel: …»).
export const TEXTOS = {
  minuto: `Cada alumno coge la ficha de su nivel, según los gomets de la tarjeta de su equipo: ● Semilla, ●● Brote, ●●● Árbol.
Los equipos leen la tarjeta de la estación y se corrigen con el solucionario.
Tu papel: dar comienzo a cada turno, pasear entre los equipos y ayudar a quien lo pida. No tienes que evaluar.`,
  antes: `Pon en cada zona su cartel y su bandeja con el material.
Deja en cada bandeja las fichas de los tres niveles y el solucionario.
Ten a la vista las tarjetas de niveles y el cuadro de equipos.
Abre el temporizador en la pizarra y prueba el sonido.`,
  falla: `Un equipo no sabe qué hacer: Que mire la tarjeta de la estación. Si la tarea tiene código QR, ábrelo con el móvil.
Alguien termina antes: Puede hacer la ficha del nivel superior o ayudar a un compañero.
Hay mucho ruido: Pausa el temporizador, pide silencio y sigue cuando estén listos.
No da tiempo: Quita el último turno. Otro día se hace el que falta.`,
};

export const enLineas = (texto) => texto.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
  const [, inicio, resto] = l.match(/^([^:]{1,40}:)\s+(.+)$/) || [null, '', l];
  return { inicio, resto };
});
