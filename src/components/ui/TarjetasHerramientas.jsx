import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HERRAMIENTAS } from '../../lib/herramientas';

export default function TarjetasHerramientas({ nivel: Titulo = 'h3' }) {
  return (
    <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {HERRAMIENTAS.map(({ to, titulo, icono: Icono, color, cuando, texto, accion }) => (
        <li key={to}>
          <Link to={to} className="group h-full flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
            <Icono aria-hidden="true" className={`w-10 h-10 ${color}`} />
            <span className="mt-4 text-sm font-bold text-slate-600 dark:text-slate-400">{cuando}</span>
            <Titulo className="text-xl font-extrabold text-slate-900 dark:text-white">{titulo}</Titulo>
            <span className="mt-2 mb-5 text-slate-600 dark:text-slate-400">{texto}</span>
            <span className="mt-auto inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 group-hover:underline">{accion} <ArrowRight aria-hidden="true" className="w-4 h-4" /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
