import React from 'react';
import { Minus, Plus } from 'lucide-react';

const boton = 'p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors';

// Elegir minutos con dos botones grandes. «paso» es cuánto suma o resta cada pulsación
export default function Minutos({ etiqueta, valor, min, max, paso = 1, onChange }) {
  const cuanto = paso === 1 ? 'un minuto' : `${paso} minutos`;
  return (
    <div role="group" aria-label={etiqueta}>
      <p className="text-left text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{etiqueta}</p>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Quitar ${cuanto}`} disabled={valor <= min} onClick={() => onChange(Math.max(min, valor - paso))} className={boton}><Minus className="w-5 h-5" /></button>
        <output className="w-24 text-center text-2xl font-black font-heading tabular-nums text-slate-900 dark:text-white">{valor} min</output>
        <button type="button" aria-label={`Añadir ${cuanto}`} disabled={valor >= max} onClick={() => onChange(Math.min(max, valor + paso))} className={boton}><Plus className="w-5 h-5" /></button>
      </div>
    </div>
  );
}
