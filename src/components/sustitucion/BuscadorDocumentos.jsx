import React, { useEffect, useRef, useState } from 'react';
import { FileText, Search, X } from 'lucide-react';
import { CURSOS } from '../../lib/cursos';
import { getEstacion } from '../../lib/estaciones';

const plano = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Ventana para elegir un documento subido: por nombre, por curso y, si hace falta, de cualquier estación
export default function BuscadorDocumentos({ materiales, estacion, elegidos, curso, setCurso, cargando, onElegir, onCerrar }) {
  const ventana = useRef(null);
  const [texto, setTexto] = useState('');
  const [todas, setTodas] = useState(false);
  useEffect(() => { ventana.current.showModal(); }, []);

  const deEstacion = todas ? materiales : materiales.filter(m => m.categoria === estacion || !getEstacion(m.categoria));
  const palabras = plano(texto).split(/\s+/).filter(Boolean);
  const lista = deEstacion
    .filter(m => !curso || m.cursos.includes(curso))
    .filter(m => { const donde = plano([m.titulo, m.descripcion, m.ruta, m.subcarpeta].join(' ')); return palabras.every(p => donde.includes(p)); });
  const cursos = CURSOS.filter(c => c === curso || materiales.some(m => m.cursos.includes(c)));

  return (
    <dialog ref={ventana} aria-labelledby="buscador-titulo" onClose={onCerrar} onClick={e => { if (e.target === ventana.current) ventana.current.close(); }}
      className="w-[calc(100%-2rem)] max-w-2xl p-0 rounded-3xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xl backdrop:bg-slate-950/60">
      <div className="flex flex-col max-h-[85vh] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h2 id="buscador-titulo" className="text-left text-xl font-extrabold">Documento para {estacion}</h2>
          <button type="button" aria-label="Cerrar" onClick={() => ventana.current.close()} className="p-2 -m-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-6 h-6" /></button>
        </div>
        <div className="relative">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-5 h-5" />
          <input type="search" autoFocus aria-label="Buscar por nombre" placeholder="Buscar por nombre" value={texto} onChange={e => setTexto(e.target.value)} className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-3 text-sm">
          {cursos.length > 0 && <label className="flex items-center gap-2 font-bold">Curso
            <select value={curso} onChange={e => setCurso(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-normal"><option value="">Todos</option>{cursos.map(c => <option key={c}>{c}</option>)}</select>
          </label>}
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={todas} onChange={e => setTodas(e.target.checked)} className="w-5 h-5 accent-indigo-600" /> Ver los de todas las estaciones</label>
        </div>
        <p role="status" className="mt-4 mb-2 text-left text-sm text-slate-600 dark:text-slate-400">
          {cargando && !lista.length ? 'Cargando los documentos…' : lista.length ? `${lista.length} ${lista.length === 1 ? 'documento' : 'documentos'}` : `No hay ningún documento con estos filtros.${curso ? ' Los que no indican su curso solo salen en «Todos».' : ''}`}
        </p>
        <ul className="overflow-y-auto min-h-0 -mx-2 px-2 pb-1 space-y-2">
          {lista.map(m => {
            const puesto = elegidos.includes(m.$id);
            const detalles = [!getEstacion(m.categoria) ? 'Sin estación' : m.categoria !== estacion && m.categoria, m.ruta || m.subcarpeta, m.cursos.join(', ')].filter(Boolean).join(' · ');
            return (
              <li key={m.$id}>
                <button type="button" disabled={puesto} onClick={() => { onElegir(m.$id); ventana.current.close(); }} className="w-full flex items-start gap-3 p-3 rounded-xl text-left border border-slate-200 dark:border-slate-700 enabled:hover:border-indigo-500 enabled:hover:bg-indigo-50 dark:enabled:hover:bg-indigo-950 disabled:border-dashed transition-colors">
                  <FileText aria-hidden="true" className="w-5 h-5 mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <span className="min-w-0 [overflow-wrap:anywhere]"><span className="block font-bold">{m.titulo}{puesto && ' (ya elegido)'}</span>{detalles && <span className="block text-sm text-slate-600 dark:text-slate-400">{detalles}</span>}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </dialog>
  );
}
