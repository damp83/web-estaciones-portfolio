import React from 'react';
import { Plus, X, Loader2, Edit, Trash2, Upload } from 'lucide-react';

// Piezas de interfaz compartidas por los formularios de administración.

export const inputClass = 'w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500';

export const Campo = ({ label, className = '', children }) => (
  <div className={className}>
    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">{label}</label>
    {children}
  </div>
);

/** Formulario con botón de cerrar, título y botón de guardar. `col` = admin de useColeccion. */
export const FormularioAdmin = ({ col, titulo, textoGuardar, textoGuardando = 'Guardando...', grid = false, children }) => (
  <form onSubmit={col.guardar} className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-indigo-100 dark:border-slate-800 mb-8 relative animate-in slide-in-from-top-4 transition-colors">
    <button type="button" onClick={col.cerrar} aria-label="Cerrar" className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X className="w-6 h-6" /></button>
    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4">{titulo}</h3>
    <div className={`mb-4 ${grid ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}`}>{children}</div>
    <button type="submit" disabled={col.isSaving} className="w-full bg-indigo-600 dark:bg-indigo-500 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
      {col.isSaving ? <><Loader2 className="w-5 h-5 animate-spin" /> {textoGuardando}</> : textoGuardar}
    </button>
  </form>
);

/** Selector de archivo enlazado al archivo de useColeccion. */
export const CampoArchivo = ({ col, label, accept, icono: Icono = Upload, texto = 'Seleccionar archivo', className = '' }) => (
  <Campo label={label} className={className}>
    <div className="flex items-center gap-3">
      <label className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700">
        <Icono className="w-4 h-4" /><span className="text-sm font-medium">{col.archivo ? 'Cambiar archivo' : texto}</span>
        <input type="file" accept={accept} className="hidden" onChange={e => col.setArchivo(e.target.files[0] || null)} />
      </label>
      {col.archivo && <span className="text-sm text-emerald-600 font-medium truncate max-w-[200px]">{col.archivo.name}</span>}
    </div>
  </Campo>
);

/** Botón «Nuevo…» de la cabecera de cada sección. */
export const BotonNuevo = ({ onClick, children }) => (
  <button onClick={onClick} className="bg-indigo-600 dark:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors flex items-center gap-2 shadow-md shrink-0">
    <Plus className="w-5 h-5" /> {children}
  </button>
);

/**
 * Botones editar/borrar de una tarjeta. En dispositivos con ratón aparecen al pasar por encima
 * (la tarjeta debe tener la clase `group`); en pantallas táctiles se ven siempre.
 */
export const BotonesAdmin = ({ onEdit, onDelete, className = 'top-3 right-3' }) => (
  <div className={`absolute z-10 flex gap-1 p-1 rounded-lg bg-white/90 dark:bg-slate-800/90 shadow-sm can-hover:opacity-0 can-hover:group-hover:opacity-100 focus-within:opacity-100 transition-opacity ${className}`}>
    <button onClick={(e) => { e.stopPropagation(); onEdit(); }} aria-label="Editar" className="p-1.5 text-slate-500 dark:text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900 rounded-md transition-colors"><Edit className="w-4 h-4" /></button>
    <button onClick={(e) => { e.stopPropagation(); onDelete(); }} aria-label="Eliminar" className="p-1.5 text-slate-500 dark:text-slate-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded-md transition-colors"><Trash2 className="w-4 h-4" /></button>
  </div>
);
