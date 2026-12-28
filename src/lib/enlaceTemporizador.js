import { NOMBRES_ESTACIONES } from './estaciones';

// Temporizador ya preparado: /temporizador#10-1-1-5 son 10 minutos, 1 para recoger y turnos del 1 al 5.
// Es corto para poder escribirlo a mano en la pizarra. Puede llevar además qué estaciones se hacen (-134)
// y los nombres de los equipos (/Linces/Zorros/…).
export const rutaTemporizador = ({ minutos, recogida, desde, hasta, estaciones, equipos }) => {
  const cuales = estaciones.length < NOMBRES_ESTACIONES.length ? `-${estaciones.map(n => NOMBRES_ESTACIONES.indexOf(n) + 1).join('')}` : '';
  const nombres = equipos?.some((e, i) => e !== `Equipo ${i + 1}`) ? equipos.map(e => `/${encodeURIComponent(e)}`).join('') : '';
  return `/temporizador#${minutos}-${recogida}-${desde}-${hasta}${cuales}${nombres}`;
};

// Devuelve null si no se entiende
export const leerEnlaceTemporizador = (hash) => {
  const m = hash.match(/^#(\d{1,2})-(\d)-(\d)-(\d)(?:-([1-5]{2,5}))?((?:\/[^/]*)*)$/);
  if (!m) return null;
  const [minutos, recogida, desde, hasta] = m.slice(1, 5).map(Number);
  const estaciones = NOMBRES_ESTACIONES.filter((_, i) => !m[5] || m[5].includes(i + 1));
  if (minutos < 1 || minutos > 60 || recogida > 5 || desde < 1 || desde > hasta || estaciones.length < 2 || hasta > estaciones.length) return null;
  let nombres = [];
  try { nombres = m[6].split('/').slice(1).map(n => decodeURIComponent(n).slice(0, 20)); } catch { /* se quedan «Equipo 1», «Equipo 2»… */ }
  return { minutos, recogida, desde, hasta, estaciones, equipos: NOMBRES_ESTACIONES.map((_, i) => nombres[i] || `Equipo ${i + 1}`) };
};
