import { useEffect, useRef, useState } from 'react';

const disponible = typeof window !== 'undefined' && 'speechSynthesis' in window;

// Lee frases con la voz del dispositivo (no hay archivos de audio). «leyendo» es el número de la frase que suena.
export function useVoz(frases) {
  const [leyendo, setLeyendo] = useState(null);
  const [fallo, setFallo] = useState(!disponible);
  const turno = useRef(0); // descarta los avisos de una lectura que ya se ha cortado
  const actual = useRef(null); // si no se guarda, algunos navegadores borran la frase a medias

  const parar = () => {
    turno.current++;
    if (disponible) window.speechSynthesis.cancel();
    setLeyendo(null);
  };
  useEffect(() => parar, []);

  const leer = (i, seguir) => {
    const mio = turno.current;
    const frase = new SpeechSynthesisUtterance(frases[i]);
    const voces = window.speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('es'));
    const voz = voces.find(v => v.lang.replace('_', '-').toLowerCase() === 'es-es') || voces[0];
    if (voz) frase.voice = voz;
    frase.lang = 'es-ES';
    frase.rate = 0.85;
    frase.onend = () => {
      if (mio !== turno.current) return;
      if (seguir && i + 1 < frases.length) leer(i + 1, true); else setLeyendo(null);
    };
    frase.onerror = () => { if (mio === turno.current) { setLeyendo(null); setFallo(true); } };
    actual.current = frase;
    setLeyendo(i);
    window.speechSynthesis.speak(frase);
  };

  const empezar = (i, seguir) => {
    parar();
    if (!disponible) return;
    setFallo(false);
    leer(i, seguir);
  };

  return { leyendo, fallo, parar, leerUna: (i) => empezar(i, false), leerTodas: () => empezar(0, true) };
}
