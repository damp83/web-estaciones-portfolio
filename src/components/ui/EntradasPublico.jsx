import React from 'react';
import { Link } from 'react-router-dom';
import { Backpack, House } from 'lucide-react';

const ENTRADAS = [
  { to: '/llevatelo', icono: Backpack, titulo: 'Soy docente', texto: 'Guía y plantillas para tu aula', clase: 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600', sub: 'text-indigo-100' },
  { to: '/familias', icono: House, titulo: 'Soy familia', texto: 'Actividades para jugar en casa', clase: 'bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 text-slate-800 dark:text-white border-slate-200 dark:border-slate-700', sub: 'text-slate-600 dark:text-slate-300' },
];

// Las dos entradas de la portada: cada visitante va directo a lo suyo
export default function EntradasPublico() {
  return (
    <nav aria-label="¿Quién eres?" className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 w-full max-w-xl mx-auto lg:mx-0">
      {ENTRADAS.map(({ to, icono: Icono, titulo, texto, clase, sub }) => (
        <Link key={to} to={to} className={`flex items-center gap-4 text-left p-5 rounded-2xl border shadow-lg shadow-indigo-600/10 transition-all hover:-translate-y-1 ${clase}`}>
          <Icono className="w-8 h-8 shrink-0" />
          <span>
            <span className="block text-lg font-extrabold leading-tight">{titulo}</span>
            <span className={`block text-sm mt-1 leading-snug ${sub}`}>{texto}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}
