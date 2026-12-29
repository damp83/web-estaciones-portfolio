import React, { useState } from 'react';
import { FileText, Plus, X } from 'lucide-react';
import { NOMBRES_ESTACIONES, getEstacion } from '../../lib/estaciones';
import { DOC, MAX_DOCS, NO_HOY, OTRA, tareasDe } from '../../lib/planSustitucion';
import { usosDeDocumentos } from '../../lib/semanas';
import BuscadorDocumentos from './BuscadorDocumentos';

const BUSCAR = 'buscar';
const campo = 'w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none';

// Tarea de cada estación: una de la web, documentos subidos, otra escrita a mano o ninguna.
// Lo usan el plan para un sustituto y el planificador semanal
export default function ElegirTareas({ plan, cambiarEstacion, materiales, buscarDoc, cargando, semanaId }) {
  const total = NOMBRES_ESTACIONES.filter(n => plan.estaciones[n].eleccion !== NO_HOY).length;

  // Documentos de una estación: el primero va en «eleccion» y los demás en «mas»
  const [buscador, abrirBuscador] = useState(null); // { estacion, usos }
  const setBuscador = (estacion) => abrirBuscador(estacion && { estacion, usos: usosDeDocumentos(semanaId) });
  const [curso, setCurso] = useState('');
  const docsDe = (n) => (plan.estaciones[n].eleccion.startsWith(DOC) ? [plan.estaciones[n].eleccion, ...plan.estaciones[n].mas] : []);
  const ponerDocs = (n, [primero, ...mas]) => cambiarEstacion(n, { eleccion: primero || OTRA, mas });

  return (
    <>
    <div className="space-y-5">
      {NOMBRES_ESTACIONES.map(n => {
        const { icono: Icono, texto } = getEstacion(n);
        const e = plan.estaciones[n];
        const docs = docsDe(n), esDoc = docs.length > 0;
        const elegir = (valor) => (valor === BUSCAR ? setBuscador(n) : cambiarEstacion(n, { eleccion: valor, mas: [] }));
        return (
          <div key={n} className="grid grid-cols-1 md:grid-cols-[12rem_1fr] gap-x-5 gap-y-2 md:items-center">
            <label htmlFor={`tarea-${n}`} className="flex items-center gap-2 font-bold text-slate-800 dark:text-white"><Icono aria-hidden="true" className={`w-5 h-5 ${texto}`} /> {n}</label>
            <select id={`tarea-${n}`} value={esDoc ? 'doc' : e.eleccion} onChange={x => elegir(x.target.value)} className={campo}>
              <optgroup label="Tareas de la web">{tareasDe(n).map(t => <option key={t.slug} value={t.slug}>{t.tarea}</option>)}</optgroup>
              {esDoc && <option value="doc">{docs.length === 1 ? 'Documento subido' : `${docs.length} documentos subidos`}</option>}
              {!esDoc && <option value={BUSCAR}>Buscar un documento subido…</option>}
              <option value={OTRA}>Otra tarea (la escribo yo)</option>
              <option value={NO_HOY} disabled={e.eleccion !== NO_HOY && total <= 2}>Hoy no se hace</option>
            </select>
            {(e.eleccion === OTRA || esDoc) && (
              <div className="md:col-start-2 min-w-0 grid grid-cols-1 gap-3">
                {esDoc && (
                  <ul className="space-y-2">
                    {docs.map(id => {
                      const d = buscarDoc(id), nombre = d?.titulo || (cargando ? 'Cargando…' : 'Este documento ya no está');
                      return (
                        <li key={id} className="flex items-center gap-2 pl-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-slate-900 dark:text-white">
                          <FileText aria-hidden="true" className="w-5 h-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                          <span className="flex-1 min-w-0 py-2 text-left font-bold [overflow-wrap:anywhere]">{d?.archivoUrl ? <a href={d.archivoUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">{nombre}</a> : nombre}</span>
                          <button type="button" aria-label={`Quitar «${nombre}» de ${n}`} onClick={() => ponerDocs(n, docs.filter(x => x !== id))} className="p-3 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900"><X className="w-5 h-5" /></button>
                        </li>
                      );
                    })}
                    {docs.length < MAX_DOCS && <li className="text-left"><button type="button" aria-label={`Añadir otro documento a ${n}`} onClick={() => setBuscador(n)} className="inline-flex items-center gap-2 py-2 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"><Plus aria-hidden="true" className="w-5 h-5" /> Añadir otro documento</button></li>}
                  </ul>
                )}
                <textarea aria-label={`Qué hacen en ${n}`} rows={2} maxLength={280} value={e.que} placeholder={(esDoc && buscarDoc(e.eleccion)?.descripcion?.slice(0, 280)) || 'Qué hacen, en dos o tres frases'} onChange={x => cambiarEstacion(n, { que: x.target.value })} className={campo} />
                <input aria-label={`Material de ${n}`} type="text" maxLength={110} value={e.material} placeholder="Material" onChange={x => cambiarEstacion(n, { material: x.target.value })} className={campo} />
              </div>
            )}
          </div>
        );
      })}
    </div>
      {buscador && <BuscadorDocumentos materiales={materiales} estacion={buscador.estacion} usos={buscador.usos} elegidos={docsDe(buscador.estacion).map(id => id.slice(DOC.length))} curso={curso} setCurso={setCurso} cargando={cargando}
        onElegir={id => ponerDocs(buscador.estacion, [...docsDe(buscador.estacion), DOC + id])} onCerrar={() => setBuscador(null)} />}
    </>
  );
}
