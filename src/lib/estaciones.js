import { Users, Pencil, Calculator, Puzzle, LineChart } from 'lucide-react';

// Las 5 estaciones del aula: un solo sitio para nombre, color e icono.
// Las clases se escriben completas para que Tailwind las incluya en el CSS.
export const ESTACIONES = [
  {
    nombre: 'Juego simbólico', icono: Users, resumen: 'Desarrollo social, roles y lenguaje oral.',
    fondo: 'bg-indigo-100 border-indigo-200 dark:bg-indigo-900/30 dark:border-indigo-800/50', texto: 'text-indigo-600 dark:text-indigo-400',
    tarjeta: 'hover:border-indigo-300 dark:hover:border-indigo-700', punto: 'bg-indigo-500',
  },
  {
    nombre: 'Lecto-escritura', icono: Pencil, resumen: 'Conciencia fonológica, trazo, lectura y comprensión.',
    fondo: 'bg-pink-100 border-pink-200 dark:bg-pink-900/30 dark:border-pink-800/50', texto: 'text-pink-600 dark:text-pink-400',
    tarjeta: 'hover:border-pink-300 dark:hover:border-pink-700', punto: 'bg-pink-500',
  },
  {
    nombre: 'Lógico-matemática', icono: Calculator, resumen: 'Numeración, cálculo manipulativo y problemas.',
    fondo: 'bg-blue-100 border-blue-200 dark:bg-blue-900/30 dark:border-blue-800/50', texto: 'text-blue-600 dark:text-blue-400',
    tarjeta: 'hover:border-blue-300 dark:hover:border-blue-700', punto: 'bg-blue-500',
  },
  {
    nombre: 'Mentalandia', icono: Puzzle, resumen: 'Funciones ejecutivas, atención, memoria y retos.',
    fondo: 'bg-amber-100 border-amber-200 dark:bg-amber-900/30 dark:border-amber-800/50', texto: 'text-amber-600 dark:text-amber-400',
    tarjeta: 'hover:border-amber-300 dark:hover:border-amber-700', punto: 'bg-amber-500',
  },
  {
    nombre: 'Sabiómetro', icono: LineChart, resumen: 'Evaluación, refuerzo directo o ampliación.',
    fondo: 'bg-emerald-100 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800/50', texto: 'text-emerald-600 dark:text-emerald-400',
    tarjeta: 'hover:border-emerald-300 dark:hover:border-emerald-700', punto: 'bg-emerald-500',
  },
];

export const NOMBRES_ESTACIONES = ESTACIONES.map(e => e.nombre);
export const getEstacion = (nombre) => ESTACIONES.find(e => e.nombre === nombre);
