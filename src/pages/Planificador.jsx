import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarPlus, ClipboardList, Copy, Printer, Timer, Trash2 } from 'lucide-react';
import Minutos from '../components/ui/Minutos';
import VistaPrevia from '../components/sustitucion/VistaPrevia';
import ElegirTareas from '../components/sustitucion/ElegirTareas';
import HojaSemana from '../components/planificador/HojaSemana';
import DescargarSemana from '../components/planificador/DescargarSemana';
import { useHojaPlan } from '../hooks/useHojaPlan';
import { CLAVE_PLAN } from '../lib/planSustitucion';
import { rutaTemporizador } from '../lib/enlaceTemporizador';
import { MAX_COPIAS, guardarSemanas, leerSemanas, listaImpresion, nombreSemana, semanaInicial, semanaSiguiente, sesionesDe, NIVELES, guardarPaginas, leerPaginas, numerosDePagina, tienePaginas } from '../lib/semanas';

const panel = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm p-6 sm:p-8';
const campo = 'w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none';
const rotulo = 'block text-left text-sm font-bold text-slate-700 dark:text-slate-300 mb-2';
const tituloPanel = 'text-2xl font-extrabold text-slate-900 dark:text-white mb-2';
const texto = 'text-left text-slate-600 dark:text-slate-400';
const boton = 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors';
const entero = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v)) || min));

export default function Planificador() {
  const navigate = useNavigate();
  const [semanas, setSemanas] = useState(leerSemanas);
  const [actual, setActual] = useState(semanas[0].id);
  useEffect(() => guardarSemanas(semanas), [semanas]);
  const [paginas, setPaginas] = useState(leerPaginas);
  const cambiarPaginas = (id, nivel, valor) => setPaginas(prev => { const nuevas = { ...prev, [id]: { ...prev[id], [nivel]: valor } }; guardarPaginas(nuevas); return nuevas; });

  const semana = semanas.find(s => s.id === actual) || semanas[0];
  const { plan } = semana;
  const editar = (fn) => setSemanas(prev => prev.map(s => (s.id === semana.id ? { ...s, ...fn(s) } : s)));
  const cambiar = (cambios) => editar(() => cambios);
  const cambiarPlan = (cambios) => editar(s => ({ plan: { ...s.plan, ...cambios } }));
  const cambiarEstacion = (n, cambios) => editar(s => ({ plan: { ...s.plan, estaciones: { ...s.plan.estaciones, [n]: { ...s.plan.estaciones[n], ...cambios } } } }));

  const { hoja, materiales, buscarDoc, cargando, aviso } = useHojaPlan(plan);
  const { estaciones, equipos } = hoja;
  const total = estaciones.length;
  const sesiones = sesionesDe(semana, total);
  const enDos = sesiones.length > 1;
  const lista = listaImpresion(semana, estaciones, paginas);

  const anadir = (nueva) => { setSemanas(prev => [nueva, ...prev]); setActual(nueva.id); window.scrollTo({ top: 0 }); };
  const borrar = () => {
    if (!window.confirm(`¿Borrar la semana «${nombreSemana(semana)}»?`)) return;
    const quedan = semanas.filter(s => s.id !== semana.id);
    const nuevas = quedan.length ? quedan : [semanaInicial(plan.equipos)];
    setSemanas(nuevas); setActual(nuevas[0].id);
  };
  const paraSustituto = (s) => {
    if (!window.confirm('Se preparará el plan para un sustituto con esta sesión. Si ya tenías uno escrito, se sustituirá, menos los textos de la hoja. ¿Continuar?')) return;
    try {
      const anterior = JSON.parse(localStorage.getItem(CLAVE_PLAN)) || {};
      localStorage.setItem(CLAVE_PLAN, JSON.stringify({ ...plan, fecha: s.fecha, desde: s.desde, hasta: s.hasta, textos: anterior.textos, material: anterior.material, ayuda: anterior.ayuda }));
    } catch { /* modo privado */ }
    navigate('/sustitucion');
  };

  return (
    <div className="space-y-8">
      <div>
        <Link to="/llevatelo" className="inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"><ArrowLeft className="w-4 h-4" /> Llévatelo a tu aula</Link>
        <h1 className="mt-6 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Planificador semanal</h1>
        <p className={`${texto} text-lg mt-3 max-w-3xl`}>Elige la tarea de cada estación, revisa las copias y descarga de una vez todo lo que hay que imprimir.</p>
      </div>

      <section className={`${panel} flex flex-col lg:flex-row lg:items-end gap-4`}>
        <label className="flex-1"><span className={rotulo}>Semana</span>
          <select value={semana.id} onChange={e => setActual(e.target.value)} className={campo}>{semanas.map(s => <option key={s.id} value={s.id}>{nombreSemana(s)}</option>)}</select>
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => anadir(semanaSiguiente(semana, false))} className={boton}><CalendarPlus aria-hidden="true" className="w-5 h-5" /> Semana nueva</button>
          <button type="button" onClick={() => anadir(semanaSiguiente(semana, true))} className={boton}><Copy aria-hidden="true" className="w-5 h-5" /> Duplicar esta</button>
          <button type="button" onClick={borrar} className={boton}><Trash2 aria-hidden="true" className="w-5 h-5" /> Borrar</button>
        </div>
      </section>

      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_25rem] xl:gap-8 xl:items-start space-y-8 xl:space-y-0">
        <div className="space-y-8 min-w-0">
          <section className={panel}>
            <h2 className={`${tituloPanel} !mb-5`}>La sesión</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <label><span className={rotulo}>Grupo</span><input type="text" maxLength={60} value={plan.grupo} placeholder="2.º A" onChange={e => cambiarPlan({ grupo: e.target.value })} className={campo} /></label>
              <label><span className={rotulo}>{enDos ? 'Primer día' : 'Día'}</span><input type="date" value={plan.fecha} onChange={e => cambiarPlan({ fecha: e.target.value })} className={campo} /></label>
              <label><span className={rotulo}>Alumnos</span><input type="number" inputMode="numeric" min={1} max={60} key={semana.id} defaultValue={semana.alumnos} onChange={e => e.target.value && cambiar({ alumnos: entero(e.target.value, 1, 60) })} className={campo} /></label>
            </div>
            <fieldset className="mt-6">
              <legend className={rotulo}>¿Cuándo pasan por todas las estaciones?</legend>
              <div className="flex flex-col sm:flex-row gap-x-6 gap-y-3 text-slate-800 dark:text-slate-200">
                {[[false, 'En una sesión'], [true, 'En dos sesiones']].map(([dos, t]) => (
                  <label key={t} className="flex items-center gap-2 font-bold"><input type="radio" name="sesiones" checked={enDos === dos} onChange={() => cambiar({ corte: dos ? Math.ceil(total / 2) : 0 })} className="w-5 h-5 accent-indigo-600" /> {t}</label>
                ))}
              </div>
              {enDos && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label><span className={rotulo}>Segundo día</span><input type="date" value={semana.fecha2} onChange={e => cambiar({ fecha2: e.target.value })} className={campo} /></label>
                  <label><span className={rotulo}>Reparto de los turnos</span>
                    <select value={sesiones[0].hasta} onChange={e => cambiar({ corte: Number(e.target.value) })} className={campo}>{Array.from({ length: total - 1 }, (_, i) => i + 1).map(c => <option key={c} value={c}>{c} el primer día y {total - c} el segundo</option>)}</select>
                  </label>
                </div>
              )}
            </fieldset>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Minutos etiqueta="Tiempo en cada estación" valor={plan.minutos} min={1} max={60} onChange={v => cambiarPlan({ minutos: v })} />
              <Minutos etiqueta="Tiempo para recoger" valor={plan.recogida} min={0} max={5} onChange={v => cambiarPlan({ recogida: v })} />
            </div>
            <fieldset className="mt-6">
              <legend className={rotulo}>Nombres de los equipos</legend>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {estaciones.map(({ nombre }, i) => <input key={nombre} type="text" maxLength={20} aria-label={`Nombre del equipo ${i + 1}`} value={plan.equipos[i]} placeholder={`Equipo ${i + 1}`} onChange={e => cambiarPlan({ equipos: plan.equipos.map((x, j) => (j === i ? e.target.value : x)) })} className={campo} />)}
              </div>
            </fieldset>
          </section>

          <section className={panel}>
            <h2 className={tituloPanel}>Las tareas</h2>
            <p className={`${texto} mb-6`}>Una de la web, hasta tres documentos de los que habéis subido a Materiales u otra que escribas tú.</p>
            <p role="status" className="empty:hidden mb-5 text-left font-bold text-amber-800 dark:text-amber-300">{aviso}</p>
            <ElegirTareas key={semana.id} semanaId={semana.id} plan={plan} cambiarEstacion={cambiarEstacion} materiales={materiales} buscarDoc={buscarDoc} cargando={cargando} />
          </section>

          <section className={panel}>
            <h2 className={tituloPanel}>Las copias</h2>
            <p className={`${texto} mb-6`}>De cada documento sale una copia completa. Escribe en qué páginas está la ficha de cada nivel y se añadirán las copias para los alumnos, a partes iguales. Cámbialas según tu clase y pon 0 en lo que ya tengas impreso.</p>
            <div className="space-y-5">
              {lista.map(e => (
                <div key={e.nombre}>
                  <h3 className="mb-2 text-left font-bold text-slate-900 dark:text-white">{e.nombre}{e.tarea && `: ${e.tarea}`}</h3>
                  {e.papeles.length === 0 && <p className={`${texto} text-sm`}>Sin documentos para imprimir.</p>}
                  <ul className="space-y-2">
                    {e.papeles.map(p => (
                      <li key={p.id} className={p.juego ? 'pl-6' : ''}><label className="flex items-center gap-3 text-left text-slate-700 dark:text-slate-300">
                        <input type="number" inputMode="numeric" min={0} max={MAX_COPIAS} onFocus={x => x.target.select()} aria-label={`Copias de ${p.titulo}, ${e.nombre}`} value={p.copias} onChange={x => cambiar({ copias: { ...semana.copias, [p.id]: entero(x.target.value, 0, MAX_COPIAS) } })} className={`${campo} !w-20 shrink-0`} />
                        <span className="min-w-0 [overflow-wrap:anywhere]">{p.titulo}{p.juego ? ` (${p.paginas.length === 1 ? 'página' : 'páginas'} ${p.paginas.join(', ')})` : p.paginas?.length > 1 && ' (copias de cada uno)'}</span>
                      </label>
                        {p.documento && tienePaginas(p.documento) && (
                          <fieldset className="mt-2 ml-6 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                            <legend className="sr-only">Páginas de cada nivel en {p.titulo}</legend>
                            <p className="mb-2 text-left text-sm text-slate-600 dark:text-slate-300">¿En qué páginas está cada ficha? <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-700 dark:text-indigo-300 underline">Abrir el documento</a></p>
                            <div className="grid grid-cols-3 gap-3">
                              {NIVELES.map(n => {
                                const valor = paginas[p.id]?.[n] || '', mal = numerosDePagina(valor) === null;
                                return <label key={n} className="text-left text-sm font-bold text-slate-700 dark:text-slate-300">{n}<input type="text" maxLength={30} value={valor} placeholder={{ Semilla: '4', Brote: '5', Árbol: '6-7' }[n]} aria-invalid={mal} onChange={x => cambiarPaginas(p.id, n, x.target.value)} className={`${campo} mt-1 !py-2 ${mal ? '!border-red-600 !ring-red-600' : ''}`} />{mal && <span className="block mt-1 text-xs text-red-700 dark:text-red-300">Escribe, por ejemplo, 4 o 6-7</span>}</label>;
                              })}
                            </div>
                          </fieldset>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <label className="block mt-6"><span className={rotulo}>Notas</span><textarea rows={3} maxLength={400} value={plan.notas} placeholder="Plastificar las cartas, pedir los dados…" onChange={e => cambiarPlan({ notas: e.target.value })} className={campo} /></label>
          </section>

          <section className={panel}>
            <h2 className={tituloPanel}>Descargar los materiales</h2>
            <p className={`${texto} mb-5`}>Un archivo ZIP con «Para imprimir.pdf», que lleva todo unido y ordenado por estaciones, y una carpeta con los originales de cada una.</p>
            <DescargarSemana key={semana.id} semana={semana} estaciones={estaciones} lista={lista} equipos={equipos} sesiones={sesiones} listo={!cargando} />
          </section>
        </div>

        <div className="xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)] flex flex-col gap-5">
          <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl border-2 border-indigo-600 text-indigo-700 dark:text-indigo-300 dark:border-indigo-400 bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-lg font-bold transition-colors"><Printer aria-hidden="true" className="w-6 h-6" /> Imprimir la hoja de la semana</button>
          <VistaPrevia hojas="una hoja" className="flex-1"><HojaSemana semana={semana} estaciones={estaciones} lista={lista} equipos={equipos} sesiones={sesiones} /></VistaPrevia>
        </div>
      </div>

      <section className={panel}>
        <h2 className={tituloPanel}>Para el día de la sesión</h2>
        <p className={`${texto} mb-5`}>El temporizador y el plan para un sustituto se abren con las tareas, los equipos y los turnos de esta semana.</p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          {sesiones.map(s => (
            <React.Fragment key={s.nombre}>
              <Link to={rutaTemporizador({ ...plan, equipos, desde: s.desde, hasta: s.hasta, estaciones: estaciones.map(e => e.nombre) })} className={boton}><Timer aria-hidden="true" className="w-5 h-5" /> Temporizador{enDos && `, ${s.nombre.toLowerCase()}`}</Link>
              <button type="button" onClick={() => paraSustituto(s)} className={boton}><ClipboardList aria-hidden="true" className="w-5 h-5" /> Plan para un sustituto{enDos && `, ${s.nombre.toLowerCase()}`}</button>
            </React.Fragment>
          ))}
        </div>
        <p className={`${texto} text-sm mt-5`}>Las semanas se guardan solo en este dispositivo.</p>
      </section>
    </div>
  );
}
