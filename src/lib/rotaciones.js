// Cálculos del temporizador, separados de la pantalla

// Fases de una sesión: cada turno son los minutos de estación y, si los hay, los de recogida
export const crearSesion = ({ desde, hasta, minutos, recogida }) => {
  const fases = [];
  for (let turno = desde; turno <= hasta; turno++) {
    fases.push({ tipo: 'estacion', turno, segundos: minutos * 60 });
    if (recogida > 0) fases.push({ tipo: 'recogida', turno, segundos: recogida * 60 });
  }
  return fases;
};

export const crearTiempoSuelto = (minutos) => [{ tipo: 'suelto', turno: 0, segundos: minutos * 60 }];

// Equipo que está en cada estación en un turno (1, 2, 3…). Mismo orden que el cuadro de rotaciones de las plantillas:
// el equipo 1 empieza en la primera estación, el 2 en la segunda, y todos avanzan una en cada turno.
export const equipoEnEstacion = (estacion, turno, total) => (((estacion - (turno - 1)) % total) + total) % total;

// Avanza por las fases hasta el momento «ahora». El fin de cada fase es una hora del reloj, así el tiempo
// no se retrasa aunque el navegador frene la página. Devuelve null cuando la sesión ha terminado.
export const situar = (fases, indice, fin, ahora) => {
  let i = indice, f = fin;
  while (f <= ahora) {
    i += 1;
    if (i >= fases.length) return null;
    f += fases[i].segundos * 1000;
  }
  return { indice: i, fin: f };
};

export const formatoTiempo = (segundos) => `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;

export const duracionTotal = (fases) => Math.round(fases.reduce((s, f) => s + f.segundos, 0) / 60);
