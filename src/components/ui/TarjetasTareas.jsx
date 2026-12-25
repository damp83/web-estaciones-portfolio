import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getEstacion } from '../../lib/estaciones';
import { TAREAS, rutaTarea } from '../../lib/tareas';

// En el móvil es una lista compacta; en pantallas grandes, una fila de fichas
export default function TarjetasTareas({ excepto }) {
  const tareas = TAREAS.filter(t => t.slug !== excepto);
  return (
    <ul className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 ${tareas.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
      {tareas.map(t => {
        const { icono: Icono, texto, tarjeta } = getEstacion(t.estacion);
        return (
          <li key={t.slug}>
            <Link to={rutaTarea(t)} className={`group h-full flex sm:flex-col items-center sm:items-stretch gap-4 p-3 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${tarjeta}`}>
              <span className="block shrink-0 w-24 h-28 sm:w-full sm:h-48 rounded-2xl overflow-hidden bg-white border border-slate-200 dark:border-slate-700">
                <img src={t.mini} alt="" loading="lazy" className={`w-full h-full ${t.slug === 'el-camino-de-los-cuentos' ? 'object-contain' : 'object-cover object-top'}`} />
              </span>
              <span className="flex-1 flex flex-col gap-1 min-w-0 sm:px-1 sm:pb-1">
                <span className="flex items-center gap-1.5 text-sm font-bold text-slate-600 dark:text-slate-300"><Icono aria-hidden="true" className={`w-4 h-4 shrink-0 ${texto}`} />{t.estacion}</span>
                <span className="text-lg font-extrabold leading-tight text-slate-800 dark:text-white">{t.tarea}</span>
                <span className="mt-auto pt-1 flex items-center gap-1 text-sm font-bold text-indigo-600 dark:text-indigo-400">Ver la tarea <ArrowRight aria-hidden="true" className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
