import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, ExternalLink, Eye, FileText, Folder, Plus, Search, X } from 'lucide-react';
import { CURSOS } from '../../lib/cursos';
import { getEstacion } from '../../lib/estaciones';
import { miniatura, vistaPrevia } from '../../lib/vistaDocumento';

const plano = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const POR_PAGINA = 30;
const enlace = 'inline-flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400 hover:underline';
const principal = 'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 enabled:hover:bg-indigo-700 disabled:bg-slate-600 text-white text-sm font-bold transition-colors';

function Miniatura({ material }) {
  const [falla, setFalla] = useState(false);
  const src = miniatura(material);
  if (!src || falla) return <FileText aria-hidden="true" className="w-12 h-12 m-auto text-slate-400 dark:text-slate-500" />;
  return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFalla(true)} className="w-full h-full object-cover object-top bg-white" />;
}

// Ventana para elegir un documento subido: por carpetas o buscando, con miniatura y vista previa.
// «usos» indica en qué otras semanas del planificador se ha puesto cada documento
export default function BuscadorDocumentos({ materiales, estacion, elegidos, usos, curso, setCurso, cargando, onElegir, onCerrar }) {
  const ventana = useRef(null), cuerpo = useRef(null);
  const [texto, setTexto] = useState('');
  const [todas, setTodas] = useState(false);
  const [sinUsar, setSinUsar] = useState(false);
  const [camino, setCamino] = useState([]); // carpetas abiertas
  const [cuantos, setCuantos] = useState(POR_PAGINA);
  const [viendo, setViendo] = useState(null);
  useEffect(() => { ventana.current.showModal(); }, []);
  useEffect(() => { setCuantos(POR_PAGINA); cuerpo.current?.scrollTo(0, 0); }, [texto, todas, sinUsar, camino, curso]);

  // Carpetas de cada documento. Al ver todas las estaciones, la estación es la primera carpeta
  const todos = useMemo(() => materiales
    .filter(m => todas || m.categoria === estacion || !getEstacion(m.categoria))
    .map(m => ({ ...m, carpetas: [todas && (getEstacion(m.categoria) ? m.categoria : 'Sin estación'), ...(m.ruta || '').split(' / ')].filter(Boolean), donde: plano([m.titulo, m.descripcion, m.ruta].join(' ')) })), [materiales, estacion, todas]);
  const filtrados = todos.filter(m => (!curso || m.cursos.includes(curso)) && (!sinUsar || !usos[m.$id]));

  const palabras = plano(texto).split(/\s+/).filter(Boolean);
  const buscando = palabras.length > 0;
  const dentro = filtrados.filter(m => camino.every((c, i) => m.carpetas[i] === c));
  const documentos = buscando ? filtrados.filter(m => palabras.every(p => m.donde.includes(p))) : dentro.filter(m => m.carpetas.length === camino.length);
  const carpetas = new Map();
  if (!buscando) for (const m of dentro) if (m.carpetas.length > camino.length) carpetas.set(m.carpetas[camino.length], (carpetas.get(m.carpetas[camino.length]) || 0) + 1);
  const nombresCarpetas = [...carpetas.keys()].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));

  const cursos = CURSOS.filter(c => c === curso || materiales.some(m => m.cursos.includes(c)));
  const elegir = (m) => { onElegir(m.$id); ventana.current.close(); };
  const abrir = (c) => { setCamino(c); };
  const total = buscando ? documentos.length : dentro.length;
  const casilla = (valor, poner, etiqueta) => <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={valor} onChange={e => poner(e.target.checked)} className="w-5 h-5 accent-indigo-600" /> {etiqueta}</label>;

  return (
    <dialog ref={ventana} aria-labelledby="buscador-titulo" onClose={onCerrar} onClick={e => { if (e.target === ventana.current) ventana.current.close(); }}
      className="w-[calc(100%-1.5rem)] max-w-4xl p-0 rounded-3xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xl backdrop:bg-slate-950/60">
      <div className="flex flex-col h-[90vh] p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h2 id="buscador-titulo" className="min-w-0 text-left text-xl font-extrabold [overflow-wrap:anywhere]">{viendo ? viendo.titulo : `Documento para ${estacion}`}</h2>
          <button type="button" aria-label="Cerrar" onClick={() => ventana.current.close()} className="p-2 -m-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-6 h-6" /></button>
        </div>

        {viendo && (
          <>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-3">
              <button type="button" autoFocus onClick={() => setViendo(null)} className={enlace}><ArrowLeft aria-hidden="true" className="w-5 h-5" /> Volver a la lista</button>
              <a href={viendo.archivoUrl} target="_blank" rel="noopener noreferrer" className={enlace}><ExternalLink aria-hidden="true" className="w-4 h-4" /> Abrir en otra pestaña</a>
              <button type="button" disabled={elegidos.includes(viendo.$id)} onClick={() => elegir(viendo)} className={`${principal} sm:ml-auto`}><Plus aria-hidden="true" className="w-4 h-4" /> {elegidos.includes(viendo.$id) ? 'Ya elegido' : 'Elegir este'}</button>
            </div>
            <iframe src={vistaPrevia(viendo)} title={`Vista previa de ${viendo.titulo}`} referrerPolicy="no-referrer" className="flex-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100" />
          </>
        )}

        {/* Se oculta en lugar de quitarse, para volver al mismo punto de la lista */}
        <div hidden={!!viendo} className={viendo ? '' : 'flex flex-col flex-1 min-h-0'}>
          <div className="relative">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-5 h-5" />
            <input type="search" autoFocus aria-label="Buscar por nombre" placeholder="Buscar por nombre o contenido trabajado" value={texto} onChange={e => setTexto(e.target.value)} className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-3 text-sm">
            {cursos.length > 0 && <label className="flex items-center gap-2 font-bold">Curso
              <select value={curso} onChange={e => setCurso(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-normal"><option value="">Todos</option>{cursos.map(c => <option key={c}>{c}</option>)}</select>
            </label>}
            {casilla(todas, v => { setTodas(v); setCamino([]); }, 'Todas las estaciones')}
            {Object.keys(usos).length > 0 && casilla(sinUsar, setSinUsar, 'Solo sin usar')}
          </div>
          {!buscando && camino.length > 0 && (
            <nav aria-label="Carpetas abiertas" className="flex flex-wrap items-center gap-x-2 mt-4 text-left">
              <button type="button" onClick={() => abrir([])} className={enlace}>{todas ? 'Todas' : estacion}</button>
              {camino.map((c, i) => <React.Fragment key={i}><span aria-hidden="true">›</span>{i < camino.length - 1 ? <button type="button" onClick={() => abrir(camino.slice(0, i + 1))} className={enlace}>{c}</button> : <span aria-current="page" className="font-bold">{c}</span>}</React.Fragment>)}
            </nav>
          )}
          <p role="status" className="mt-4 mb-2 text-left text-sm text-slate-600 dark:text-slate-400">
            {cargando && !total ? 'Cargando los documentos…' : total ? `${total} ${total === 1 ? 'documento' : 'documentos'}` : `No hay ningún documento con estos filtros.${curso ? ' Los que no indican su curso solo salen en «Todos».' : ''}`}
          </p>
          <div ref={cuerpo} className="flex-1 min-h-0 overflow-y-auto -mx-2 px-2 pb-2">
            {nombresCarpetas.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
                {nombresCarpetas.map(c => (
                  <li key={c}><button type="button" onClick={() => abrir([...camino, c])} className="w-full flex items-center gap-3 p-3 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950 transition-colors">
                    <Folder aria-hidden="true" className="w-6 h-6 shrink-0 text-indigo-600 dark:text-indigo-400" /><span className="flex-1 min-w-0 font-bold [overflow-wrap:anywhere]">{c}</span><span className="text-sm text-slate-600 dark:text-slate-300">{carpetas.get(c)}<span className="sr-only"> documentos</span></span>
                  </button></li>
                ))}
              </ul>
            )}
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {documentos.slice(0, cuantos).map(m => {
                const puesto = elegidos.includes(m.$id), conVista = !!vistaPrevia(m);
                const detalles = [buscando && m.carpetas.join(' › '), !buscando && !todas && !getEstacion(m.categoria) && 'Sin estación', m.cursos.join(', ')].filter(Boolean).join(' · ');
                const imagen = <span className="flex h-36 sm:h-44 overflow-hidden bg-slate-100 dark:bg-slate-800"><Miniatura material={m} /></span>;
                return (
                  <li key={m.$id} className="flex flex-col min-w-0 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
                    {conVista ? <button type="button" aria-label={`Ver ${m.titulo}`} onClick={() => setViendo(m)} className="relative block w-full group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500">{imagen}<span aria-hidden="true" className="absolute right-2 bottom-2 p-1.5 rounded-lg bg-slate-900/80 text-white"><Eye className="w-4 h-4" /></span></button> : imagen}
                    <div className="flex-1 flex flex-col gap-1 p-3 text-left [overflow-wrap:anywhere]">
                      <h3 className="font-bold leading-snug">{m.titulo}</h3>
                      {detalles && <p className="text-left text-xs text-slate-600 dark:text-slate-400">{detalles}</p>}
                      {usos[m.$id] && <p className="flex gap-1 text-left text-xs font-bold text-emerald-800 dark:text-emerald-300"><Check aria-hidden="true" className="w-4 h-4 shrink-0" /> {usos[m.$id]}</p>}
                      <button type="button" disabled={puesto} aria-label={puesto ? `${m.titulo}, ya elegido` : `Elegir ${m.titulo}`} onClick={() => elegir(m)} className={`${principal} mt-auto`}>{puesto ? 'Ya elegido' : 'Elegir'}</button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {documentos.length > cuantos && <button type="button" onClick={() => setCuantos(cuantos + POR_PAGINA)} className="block mx-auto mt-4 px-5 py-2.5 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700">Ver más ({documentos.length - cuantos})</button>}
          </div>
        </div>
      </div>
    </dialog>
  );
}
