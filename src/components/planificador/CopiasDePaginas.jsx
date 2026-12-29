import React from 'react';
import { Plus, X } from 'lucide-react';
import { MAX_COPIAS, MAX_LINEAS, numerosDePagina, tienePaginas } from '../../lib/semanas';

const campo = 'w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none';
const borde = 'border-slate-300 dark:border-slate-700';
const accion = 'inline-flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400 hover:underline';

// Copias de algunas páginas de un documento subido. Es opcional: sin líneas, solo sale la copia completa
export default function CopiasDePaginas({ documento, lineas, cambiar }) {
  if (!tienePaginas(documento)) return null;
  const poner = (i, cambios) => cambiar(prev => prev.map((l, j) => (j === i ? { ...l, ...cambios } : l)));
  return (
    <div role="group" aria-label={`Copias de páginas de ${documento.titulo}`} className="mt-2 ml-4 sm:ml-[5.75rem] space-y-2">
      {lineas.map((l, i) => {
        const mal = numerosDePagina(l.paginas) === null;
        return (
          <div key={i}>
            <div className="flex items-end gap-2 sm:gap-3">
              <label className="flex-1 min-w-0 max-w-[12rem] text-left text-sm font-bold text-slate-700 dark:text-slate-300">Páginas<input type="text" autoFocus={!l.paginas} maxLength={30} value={l.paginas} placeholder="4 o 5-6" aria-invalid={mal} aria-describedby={mal ? `mal-${documento.$id}-${i}` : undefined} onChange={x => poner(i, { paginas: x.target.value })} className={`${campo} mt-1 ${mal ? 'border-red-600' : borde}`} /></label>
              <label className="w-20 shrink-0 text-left text-sm font-bold text-slate-700 dark:text-slate-300">Copias<input type="number" inputMode="numeric" min={0} max={MAX_COPIAS} value={l.copias} onFocus={x => x.target.select()} onChange={x => poner(i, { copias: Math.min(MAX_COPIAS, Math.max(0, Math.round(Number(x.target.value)) || 0)) })} className={`${campo} mt-1 ${borde}`} /></label>
              <button type="button" aria-label={`Quitar las copias de las páginas ${l.paginas || 'sin indicar'}`} onClick={() => cambiar(prev => prev.filter((_, j) => j !== i))} className="p-2.5 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-5 h-5" /></button>
            </div>
            {mal && <p id={`mal-${documento.$id}-${i}`} className="mt-1 text-left text-sm text-red-700 dark:text-red-300">Escribe los números de página, por ejemplo 4 o 5-6.</p>}
          </div>
        );
      })}
      <p className="flex flex-wrap gap-x-5 gap-y-1 text-left text-sm">
        {lineas.length < MAX_LINEAS && <button type="button" onClick={() => cambiar(prev => [...prev, { paginas: '', copias: 1 }])} className={accion}><Plus aria-hidden="true" className="w-4 h-4" /> Añadir copias de unas páginas</button>}
        {lineas.length > 0 && <a href={documento.archivoUrl} target="_blank" rel="noopener noreferrer" className={accion}>Abrir el documento para ver las páginas</a>}
      </p>
    </div>
  );
}
