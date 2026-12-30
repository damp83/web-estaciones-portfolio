import { CalendarDays, ClipboardList, Timer } from 'lucide-react';

// Herramientas para el docente: página /herramientas, portada y menú. Las nuevas se añaden aquí
export const HERRAMIENTAS = [
  { to: '/planificador', titulo: 'Planificador semanal', icono: CalendarDays, color: 'text-indigo-600 dark:text-indigo-400', cuando: 'Antes de la semana', texto: 'Elige la tarea de cada estación, calcula las copias y descárgalo todo listo para imprimir.', accion: 'Planificar la semana' },
  { to: '/temporizador', titulo: 'Temporizador', icono: Timer, color: 'text-amber-700 dark:text-amber-400', cuando: 'Durante la sesión', texto: 'En la pizarra: marca los turnos, avisa para recoger y dice a qué estación va cada equipo.', accion: 'Abrir el temporizador' },
  { to: '/sustitucion', titulo: 'Plan para un sustituto', icono: ClipboardList, color: 'text-emerald-700 dark:text-emerald-400', cuando: 'Si vas a faltar', texto: 'Dos hojas con el horario, los equipos y las tareas, para que otra persona pueda dar la sesión.', accion: 'Preparar el plan' },
];
