// Avisos del temporizador, generados por el navegador (sin archivos de sonido)
const MELODIAS = {
  aviso: [[660, 0, 0.5]],                                          // queda 1 minuto: una nota suave
  recoger: [[784, 0, 0.5], [659, 0.35, 0.5], [523, 0.7, 1.1]],     // fin del turno: campana descendente
  empezar: [[523, 0, 0.4], [784, 0.3, 0.9]],                       // empieza el turno: dos notas ascendentes
  final: [[523, 0, 0.4], [659, 0.25, 0.4], [784, 0.5, 0.4], [1047, 0.75, 1.4]],
};

let audio = null;

// Los navegadores solo permiten sonido después de una pulsación: hay que llamarla al tocar un botón
export const prepararSonido = () => {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch { /* navegador sin sonido */ }
};

export const sonar = (nombre) => {
  if (!audio) return;
  try {
    MELODIAS[nombre].forEach(([frecuencia, retraso, duracion]) => {
      const t = audio.currentTime + retraso;
      const nota = audio.createOscillator(), volumen = audio.createGain();
      nota.type = 'triangle';
      nota.frequency.value = frecuencia;
      volumen.gain.setValueAtTime(0.0001, t);
      volumen.gain.exponentialRampToValueAtTime(nombre === 'aviso' ? 0.3 : 0.7, t + 0.03);
      volumen.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
      nota.connect(volumen).connect(audio.destination);
      nota.start(t);
      nota.stop(t + duracion);
    });
  } catch { /* sin sonido */ }
};
