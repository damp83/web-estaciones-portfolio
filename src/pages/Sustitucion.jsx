import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Printer, Trash2 } from 'lucide-react';
import Minutos from '../components/ui/Minutos';
import HojaPlan from '../components/sustitucion/HojaPlan';
import { NOMBRES_ESTACIONES, getEstacion } from '../lib/estaciones';
import { TAREAS } from '../lib/tareas';
import { useMateriales } from '../hooks/useMateriales';

const CLAVE = 'sustitucion:v1';
const NO_HOY = 'no', OTRA = 'otra';
const DOC = 'doc:'; // un documento subido se guarda como «doc:<id>»
const MAX_DOCS = 3; // por ejemplo, una ficha por nivel
const tareasDe = (nombre) => TAREAS.filter(t => t.estacion === nombre || t.tambienEn === nombre);

// Si ya se han escrito los nombres de los equipos en el temporizador, se aprovechan
const equiposGuardados = () => {
  try { return JSON.parse(localStorage.getItem('temporizador:v1'))?.equipos; } catch { return null; }
};
const inicial = () => {
  const equipos = equiposGuardados();
  return {
    grupo: '', fecha: '', inicio: '', material: '', ayuda: '', notas: '', explicacion: 20, minutos: 10, recogida: 1, desde: 1, hasta: 5,
    equipos: NOMBRES_ESTACIONES.map((_, i) => (typeof equipos?.[i] === 'string' ? equipos[i].slice(0, 20) : `Equipo ${i + 1}`)),
    estaciones: Object.fromEntries(NOMBRES_ESTACIONES.map(n => [n, { eleccion: tareasDe(n)[0]?.slug || OTRA, mas: [], que: '', material: '' }])),
  };
};
const leer = () => {
  const base = inicial();
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE));
    if (!g || typeof g !== 'object') return base;
    // Solo se aceptan valores del mismo tipo que los iniciales
    const plan = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, typeof g[k] === typeof v && g[k] ? g[k] : (typeof v === 'number' && g[k] === 0 ? 0 : v)]));
    plan.equipos = base.equipos.map((e, i) => (typeof g.equipos?.[i] === 'string' ? g.equipos[i] : e));
    plan.estaciones = Object.fromEntries(NOMBRES_ESTACIONES.map(n => {
      const x = { ...base.estaciones[n], ...g.estaciones?.[n] };
      const vale = [NO_HOY, OTRA, ...tareasDe(n).map(t => t.slug)].includes(x.eleccion) || String(x.eleccion).startsWith(DOC);
      const mas = Array.isArray(x.mas) ? x.mas.filter(m => typeof m === 'string' && m.startsWith(DOC)).slice(0, MAX_DOCS - 1) : [];
      return [n, vale && typeof x.que === 'string' && typeof x.material === 'string' ? { ...x, mas } : base.estaciones[n]];
    }));
    return plan;
  } catch { return base; }
};

// Documentos subidos de una estación, agrupados por carpeta. Los que no tienen estación van al final
const OpcionesDocumentos = ({ materiales, estacion, sin = [] }) => {
  const grupos = new Map();
  for (const m of materiales) {
    if (sin.includes(DOC + m.$id) || (m.categoria !== estacion && getEstacion(m.categoria))) continue;
    const grupo = m.categoria !== estacion ? 'Subidos, sin estación' : m.subcarpeta ? `Subidos: ${m.subcarpeta}` : 'Subidos';
    grupos.set(grupo, [...(grupos.get(grupo) || []), m]);
  }
  const orden = (g) => (g === 'Subidos' ? 0 : g === 'Subidos, sin estación' ? 2 : 1);
  return [...grupos].sort(([a], [b]) => orden(a) - orden(b) || a.localeCompare(b, 'es', { numeric: true }))
    .map(([grupo, lista]) => <optgroup key={grupo} label={grupo}>{lista.map(m => <option key={m.$id} value={DOC + m.$id}>{m.titulo}</option>)}</optgroup>);
};

const panel = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm p-6 sm:p-8';
const campo = 'w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none';
const rotulo = 'block text-left text-sm font-bold text-slate-700 dark:text-slate-300 mb-2';
const tituloPanel = 'text-2xl font-extrabold text-slate-900 dark:text-white mb-5';

export default function Sustitucion() {
  const [plan, setPlan] = useState(leer);
  const cambiar = (cambios) => setPlan(prev => ({ ...prev, ...cambios }));
  const cambiarEstacion = (n, cambios) => setPlan(prev => ({ ...prev, estaciones: { ...prev.estaciones, [n]: { ...prev.estaciones[n], ...cambios } } }));
  useEffect(() => { try { localStorage.setItem(CLAVE, JSON.stringify(plan)); } catch { /* modo privado */ } }, [plan]);

  const { todos: materiales, isLoading, cargandoDrive, errorDrive } = useMateriales();
  const cargando = isLoading || cargandoDrive;
  const buscarDoc = (eleccion) => materiales.find(m => DOC + m.$id === eleccion);

  // Al imprimir desde esta página sale solo el plan
  useEffect(() => {
    document.body.classList.add('imprimir-aparte');
    return () => document.body.classList.remove('imprimir-aparte');
  }, []);

  const deHoy = NOMBRES_ESTACIONES.filter(n => plan.estaciones[n].eleccion !== NO_HOY).map(n => {
    const e = plan.estaciones[n];
    const documentos = e.eleccion.startsWith(DOC) ? [e.eleccion, ...e.mas].map(buscarDoc).filter(Boolean) : [];
    return { nombre: n, tarea: TAREAS.find(t => t.slug === e.eleccion), documentos, que: e.que, material: e.material };
  });
  const total = deHoy.length;
  const hasta = Math.min(plan.hasta, total), desde = Math.min(plan.desde, hasta);
  const equipos = plan.equipos.slice(0, total).map((e, i) => e.trim() || `Equipo ${i + 1}`);

  const entrada = (clave, etiqueta, extra) => (
    <label><span className={rotulo}>{etiqueta}</span><input type="text" maxLength={60} value={plan[clave]} onChange={e => cambiar({ [clave]: e.target.value })} className={campo} {...extra} /></label>
  );
  const elegirTurno = (etiqueta, valor, alCambiar) => (
    <select aria-label={etiqueta} value={valor} onChange={e => alCambiar(Number(e.target.value))} className={`${campo} !w-20`}>{deHoy.map((_, i) => <option key={i}>{i + 1}</option>)}</select>
  );
  const borrar = () => {
    if (window.confirm('¿Borrar todo lo que has escrito en el plan?')) { localStorage.removeItem(CLAVE); setPlan(inicial()); }
  };

  return (
    <div className="space-y-8">
      <div>
        <Link to="/llevatelo" className="inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"><ArrowLeft className="w-4 h-4" /> Llévatelo a tu aula</Link>
        <h1 className="mt-6 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Plan para un sustituto</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 mt-3 text-left max-w-3xl">Dos hojas para que otra persona pueda dar la sesión sin conocer el método: horario, equipos, tareas y qué hacer si algo falla. Lo que dejes vacío sale con una línea para escribir a mano.</p>
      </div>

      <section className={panel}>
        <h2 className={tituloPanel}>La clase</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {entrada('grupo', 'Grupo', { placeholder: '2.º A' })}
          {entrada('fecha', 'Fecha', { type: 'date' })}
          {entrada('inicio', 'Hora de inicio', { type: 'time' })}
        </div>
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {entrada('material', 'Dónde está el material', { placeholder: 'Armario del fondo, balda de abajo' })}
          {entrada('ayuda', 'A quién pedir ayuda', { placeholder: 'La clase de al lado, 2.º B' })}
        </div>
      </section>

      <section className={panel}>
        <h2 className={`${tituloPanel} !mb-2`}>Las tareas</h2>
        <p className="mb-6 text-left text-slate-600 dark:text-slate-400">Elige una tarea de la web, un documento de los que habéis subido a Materiales o escribe otra. Los documentos salen en el plan con su título y un código QR para abrirlos.</p>
        <p role="status" className="empty:hidden mb-5 text-left font-bold text-amber-800 dark:text-amber-300">{cargando ? 'Cargando los documentos subidos…' : errorDrive && 'No se han podido cargar los documentos de Drive. Recarga la página para intentarlo de nuevo.'}</p>
        <div className="space-y-5">
          {NOMBRES_ESTACIONES.map(n => {
            const { icono: Icono, texto } = getEstacion(n);
            const e = plan.estaciones[n];
            const esDoc = e.eleccion.startsWith(DOC);
            const elegidos = esDoc ? [e.eleccion, ...e.mas] : [];
            const perdido = (id) => !buscarDoc(id) && <option value={id}>{cargando ? 'Cargando…' : 'Este documento ya no está: elige otro'}</option>;
            const cambiarMas = (i, id) => cambiarEstacion(n, { mas: (i < e.mas.length ? e.mas.map((x, j) => (j === i ? id : x)) : [...e.mas, id]).filter(Boolean) });
            return (
              <div key={n} className="grid grid-cols-1 md:grid-cols-[14rem_1fr] gap-x-5 gap-y-2 md:items-center">
                <label htmlFor={`tarea-${n}`} className="flex items-center gap-2 font-bold text-slate-800 dark:text-white"><Icono aria-hidden="true" className={`w-5 h-5 ${texto}`} /> {n}</label>
                <select id={`tarea-${n}`} value={e.eleccion} onChange={x => cambiarEstacion(n, { eleccion: x.target.value, mas: [] })} className={campo}>
                  {esDoc && perdido(e.eleccion)}
                  <optgroup label="Tareas de la web">{tareasDe(n).map(t => <option key={t.slug} value={t.slug}>{t.tarea}</option>)}</optgroup>
                  {OpcionesDocumentos({ materiales, estacion: n })}
                  <option value={OTRA}>Otra tarea (la escribo yo)</option>
                  <option value={NO_HOY} disabled={e.eleccion !== NO_HOY && total <= 2}>Hoy no se hace</option>
                </select>
                {(e.eleccion === OTRA || esDoc) && (
                  <div className="md:col-start-2 min-w-0 grid grid-cols-1 gap-3">
                    {esDoc && [...e.mas, ...(elegidos.length < MAX_DOCS ? [''] : [])].map((id, i) => (
                      <select key={i} aria-label={`Documento ${i + 2} de ${n}`} value={id} onChange={x => cambiarMas(i, x.target.value)} className={campo}>
                        <option value="">{id ? 'Quitar este documento' : 'Añadir otro documento (opcional)'}</option>
                        {id && perdido(id)}
                        {OpcionesDocumentos({ materiales, estacion: n, sin: elegidos.filter(x => x !== id) })}
                      </select>
                    ))}
                    {esDoc && (
                      <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-left">
                        {elegidos.map(buscarDoc).filter(d => d?.archivoUrl).map(d => <a key={d.$id} href={d.archivoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-w-0 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"><ExternalLink aria-hidden="true" className="w-4 h-4 shrink-0" /><span className="[overflow-wrap:anywhere]">Abrir «{d.titulo}»</span></a>)}
                      </p>
                    )}
                    <textarea aria-label={`Qué hacen en ${n}`} rows={2} maxLength={280} value={e.que} placeholder={(esDoc && buscarDoc(e.eleccion)?.descripcion?.slice(0, 280)) || 'Qué hacen, en dos o tres frases'} onChange={x => cambiarEstacion(n, { que: x.target.value })} className={campo} />
                    <input aria-label={`Material de ${n}`} type="text" maxLength={110} value={e.material} placeholder="Material" onChange={x => cambiarEstacion(n, { material: x.target.value })} className={campo} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-left text-sm text-slate-600 dark:text-slate-400">Deja los documentos impresos en su bandeja: el código QR es por si falta alguno.</p>
      </section>

      <section className={panel}>
        <h2 className={tituloPanel}>Tiempos y equipos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Minutos etiqueta="Explicar las tareas" valor={plan.explicacion} min={0} max={40} paso={5} onChange={v => cambiar({ explicacion: v })} />
          <Minutos etiqueta="Tiempo en cada estación" valor={plan.minutos} min={1} max={60} onChange={v => cambiar({ minutos: v })} />
          <Minutos etiqueta="Tiempo para recoger" valor={plan.recogida} min={0} max={5} onChange={v => cambiar({ recogida: v })} />
          <div role="group" aria-label="Turnos de hoy">
            <p className={rotulo}>Turnos de hoy</p>
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              del {elegirTurno('Primer turno', desde, d => cambiar({ desde: d, hasta: Math.max(d, hasta) }))}
              al {elegirTurno('Último turno', hasta, h => cambiar({ desde: Math.min(desde, h), hasta: h }))}
            </div>
          </div>
        </div>
        <fieldset className="mt-6">
          <legend className={rotulo}>Nombres de los equipos</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {deHoy.map(({ nombre }, i) => <input key={nombre} type="text" maxLength={20} aria-label={`Nombre del equipo ${i + 1}`} value={plan.equipos[i]} placeholder={`Equipo ${i + 1}`} onChange={e => cambiar({ equipos: plan.equipos.map((x, j) => (j === i ? e.target.value : x)) })} className={campo} />)}
          </div>
        </fieldset>
        <label className="block mt-6">
          <span className={rotulo}>Algo más que deba saber</span>
          <textarea rows={3} maxLength={400} value={plan.notas} placeholder="La señal para pedir silencio, el recreo, quién viene a ayudar…" onChange={e => cambiar({ notas: e.target.value })} className={campo} />
        </label>
        <p className="mt-3 text-left text-sm text-slate-600 dark:text-slate-400">La hoja puede quedar a la vista: no escribas datos de salud ni informes del alumnado. Dáselos en persona o por el canal del centro.</p>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold shadow-lg transition-colors"><Printer aria-hidden="true" className="w-6 h-6" /> Imprimir o guardar en PDF</button>
        <button type="button" onClick={borrar} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"><Trash2 aria-hidden="true" className="w-5 h-5" /> Borrar todo</button>
        <p className="text-left text-sm text-slate-600 dark:text-slate-400">Se guarda solo en este dispositivo.</p>
      </div>

      {createPortal(<div className="solo-imprimir"><HojaPlan plan={plan} estaciones={deHoy} equipos={equipos} desde={desde} hasta={hasta} /></div>, document.body)}
    </div>
  );
}
