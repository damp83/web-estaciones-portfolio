import { NOMBRES_ESTACIONES } from './estaciones';
import { TAREAS } from './tareas';
import { TEXTOS } from './sustitucion';

// Datos del plan para un sustituto: valores iniciales, comprobación y paso a enlace
export const CLAVE_PLAN = 'sustitucion:v1'; // donde se guarda en el navegador
export const NO_HOY = 'no', OTRA = 'otra';
export const DOC = 'doc:'; // un documento subido se guarda como «doc:<id>»
export const MAX_DOCS = 3; // por ejemplo, una ficha por nivel
export const MAX_TEXTO = 600;
export const tareasDe = (nombre) => TAREAS.filter(t => t.estacion === nombre || t.tambienEn === nombre);

const LARGOS = { grupo: 60, material: 60, ayuda: 60, notas: 400 };
const FORMATOS = { fecha: /^\d{4}-\d{2}-\d{2}$/, inicio: /^([01]\d|2[0-3]):[0-5]\d$/ };
const NUMEROS = { explicacion: [0, 40, 20], minutos: [1, 60, 10], recogida: [0, 5, 1], desde: [1, 5, 1], hasta: [1, 5, 5] };

export const planInicial = (equipos) => ({
  grupo: '', fecha: '', inicio: '', material: '', ayuda: '', notas: '',
  ...Object.fromEntries(Object.entries(NUMEROS).map(([k, [, , v]]) => [k, v])),
  equipos: NOMBRES_ESTACIONES.map((_, i) => (typeof equipos?.[i] === 'string' ? equipos[i].slice(0, 20) : `Equipo ${i + 1}`)),
  estaciones: Object.fromEntries(NOMBRES_ESTACIONES.map(n => [n, { eleccion: tareasDe(n)[0]?.slug || OTRA, mas: [], que: '', material: '' }])),
  textos: Object.fromEntries(Object.keys(TEXTOS).map(k => [k, null])), // null: el texto original
});

// Devuelve siempre un plan correcto: lo que falta o no vale se cambia por el valor de «base».
// Hace falta porque los datos pueden venir de un enlace.
export const validarPlan = (g, base) => {
  const texto = (v, max, defecto) => (typeof v === 'string' ? v.slice(0, max) : defecto);
  const esDoc = (v) => typeof v === 'string' && v.startsWith(DOC) && v.length < 150;
  const plan = { ...base };
  for (const [k, max] of Object.entries(LARGOS)) plan[k] = texto(g?.[k], max, base[k]);
  for (const [k, f] of Object.entries(FORMATOS)) plan[k] = typeof g?.[k] === 'string' && f.test(g[k]) ? g[k] : base[k];
  if (plan.fecha && Number.isNaN(Date.parse(plan.fecha))) plan.fecha = '';
  for (const [k, [min, max]] of Object.entries(NUMEROS)) plan[k] = Number.isInteger(g?.[k]) && g[k] >= min && g[k] <= max ? g[k] : base[k];
  plan.equipos = base.equipos.map((e, i) => texto(g?.equipos?.[i], 20, e));
  plan.textos = Object.fromEntries(Object.keys(TEXTOS).map(k => [k, texto(g?.textos?.[k], MAX_TEXTO, null)]));
  plan.estaciones = Object.fromEntries(NOMBRES_ESTACIONES.map(n => {
    const x = g?.estaciones?.[n], b = base.estaciones[n];
    const vale = esDoc(x?.eleccion) || [NO_HOY, OTRA, ...tareasDe(n).map(t => t.slug)].includes(x?.eleccion);
    return [n, {
      eleccion: vale ? x.eleccion : b.eleccion,
      mas: esDoc(x?.eleccion) && Array.isArray(x.mas) ? x.mas.filter(esDoc).slice(0, MAX_DOCS - 1) : [],
      que: texto(x?.que, 280, ''), material: texto(x?.material, 110, ''),
    }];
  }));
  // Con menos de dos estaciones no hay rotación
  if (NOMBRES_ESTACIONES.filter(n => plan.estaciones[n].eleccion !== NO_HOY).length < 2) plan.estaciones = base.estaciones;
  return plan;
};

// --- El plan dentro de un enlace ---
// Va detrás de «#», la parte de la dirección que el navegador no envía al servidor. Solo se incluye lo que cambia
// respecto al plan inicial. Termina en «.1» (versión): si falta, el enlace se ha cortado al enviarlo.
const MARCA = '#plan=', FINAL = '.1';
export const esEnlacePlan = (hash) => hash.startsWith(MARCA);

const diferencias = (a, b) => {
  const d = {};
  for (const k of Object.keys(a)) {
    if (JSON.stringify(a[k]) === JSON.stringify(b[k])) continue;
    d[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? diferencias(a[k], b[k]) : a[k];
  }
  return d;
};

export const planAEnlace = (plan) => {
  // Lo escrito para «otra tarea» no se manda si ya no se usa: el sustituto no lo vería en la hoja
  const estaciones = Object.fromEntries(Object.entries(plan.estaciones).map(([n, e]) => [n, e.eleccion === OTRA || e.eleccion.startsWith(DOC) ? e : { ...e, que: '', material: '' }]));
  const bytes = new TextEncoder().encode(JSON.stringify(diferencias({ ...plan, estaciones }, planInicial())));
  const base64 = btoa(Array.from(bytes, b => String.fromCharCode(b)).join(''));
  return `/sustitucion${MARCA}${base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}${FINAL}`;
};

// Devuelve null si el enlace está incompleto o no se entiende
export const enlaceAPlan = (hash) => {
  if (!esEnlacePlan(hash) || !hash.endsWith(FINAL)) return null;
  try {
    const binario = atob(hash.slice(MARCA.length, -FINAL.length).replace(/-/g, '+').replace(/_/g, '/'));
    const datos = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binario, c => c.charCodeAt(0))));
    return datos && typeof datos === 'object' ? validarPlan(datos, planInicial()) : null;
  } catch { return null; }
};
