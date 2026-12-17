import React from 'react';
import { Plus } from 'lucide-react';

// Mensaje para listas vacías; el docente ve además un botón para añadir el primer elemento.
export default function EstadoVacio({ icono: Icono, texto, isAdmin, onNuevo, textoBoton = 'Añadir el primero' }) {
  return (
    <div className="flex flex-col items-center text-center py-16 px-6 bg-white/60 dark:bg-slate-900/60 rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700">
      <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 mb-4">
        <Icono className="w-10 h-10 text-indigo-500 dark:text-indigo-400" />
      </div>
      <p className="text-center text-slate-600 dark:text-slate-300 font-medium">{texto}</p>
      {isAdmin && onNuevo && (
        <button type="button" onClick={onNuevo} className="mt-5 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-5 rounded-xl transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> {textoBoton}
        </button>
      )}
    </div>
  );
}
