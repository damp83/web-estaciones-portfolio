// Avisos del temporizador, generados por el navegador (sin archivos de sonido).
// Son campanas repetidas: se tienen que oír con la clase trabajando.
// notas: [frecuencia, segundo en que empieza, duración]; la secuencia se repite «veces», cada «cada» segundos
const AVISOS = {
  aviso: { notas: [[880, 0, 1.2], [880, 0.45, 1.6]], veces: 2, cada: 1.6 },                            // queda 1 minuto
  recoger: { notas: [[1047, 0, 1.3], [880, 0.4, 1.3], [698, 0.8, 2]], veces: 4, cada: 1.9 },           // a recoger: el más largo
  empezar: { notas: [[698, 0, 1.2], [1047, 0.4, 2]], veces: 2, cada: 1.7 },                            // empieza el turno
  final: { notas: [[698, 0, 1.2], [880, 0.3, 1.2], [1047, 0.6, 1.2], [1397, 0.9, 2.2]], veces: 3, cada: 2.2 },
};
// Armónicos de una campana: [múltiplo de la frecuencia, volumen]. Los agudos atraviesan mejor el ruido del aula
const ARMONICOS = [[1, 0.6], [2, 0.4], [3, 0.25], [4.2, 0.12]];

export const programar = (audio, destino, nombre) => {
  const { notas, veces, cada } = AVISOS[nombre];
  const inicio = audio.currentTime + 0.05;
  for (let v = 0; v < veces; v++) {
    for (const [frecuencia, retraso, duracion] of notas) {
      const t = inicio + v * cada + retraso;
      for (const [multiplo, fuerza] of ARMONICOS) {
        const nota = audio.createOscillator(), volumen = audio.createGain();
        nota.frequency.value = frecuencia * multiplo;
        volumen.gain.setValueAtTime(0.0001, t);
        volumen.gain.exponentialRampToValueAtTime(fuerza, t + 0.01);
        volumen.gain.exponentialRampToValueAtTime(0.0001, t + duracion / Math.sqrt(multiplo));
        nota.connect(volumen).connect(destino);
        nota.start(t);
        nota.stop(t + duracion);
      }
    }
  }
};

// Sube el volumen medio sin que el sonido se distorsione
export const crearSalida = (audio) => {
  const compresor = audio.createDynamicsCompressor(), salida = audio.createGain();
  compresor.threshold.value = -40;
  compresor.ratio.value = 12;
  compresor.attack.value = 0;
  compresor.release.value = 0.15;
  salida.gain.value = 2;
  compresor.connect(salida).connect(audio.destination);
  return { entrada: compresor, salida };
};

let audio = null, sonando = null;

// Los navegadores solo permiten sonido después de una pulsación: hay que llamarla al tocar un botón
export const prepararSonido = () => {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state !== 'running') audio.resume();
  } catch { /* navegador sin sonido */ }
};

export const callar = () => {
  if (!sonando) return;
  try {
    sonando.salida.gain.setTargetAtTime(0, audio.currentTime, 0.03);
    const { salida } = sonando;
    setTimeout(() => salida.disconnect(), 300);
  } catch { /* ya no sonaba */ }
  sonando = null;
};

export const sonar = (nombre) => {
  if (!audio) return;
  callar();
  try {
    sonando = crearSalida(audio);
    programar(audio, sonando.entrada, nombre);
  } catch { /* sin sonido */ }
};
