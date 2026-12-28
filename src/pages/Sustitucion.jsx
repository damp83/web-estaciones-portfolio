import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, FileText, Plus, Printer, RotateCcw, Timer, Trash2, X } from 'lucide-react';
import Minutos from '../components/ui/Minutos';
import Plegable from '../components/ui/Plegable';
import BotonesCompartir from '../components/ui/BotonesCompartir';
import VistaPrevia from '../components/sustitucion/VistaPrevia';
import PlanRecibido from '../components/sustitucion/PlanRecibido';
import BuscadorDocumentos from '../components/sustitucion/BuscadorDocumentos';
import { NOMBRES_ESTACIONES, getEstacion } from '../lib/estaciones';
import { TEXTOS } from '../lib/sustitucion';
import { DOC, MAX_DOCS, MAX_TEXTO, NO_HOY, OTRA, enlaceAPlan, esEnlacePlan, planAEnlace, planInicial, tareasDe, validarPlan } from '../lib/planSustitucion';
import { rutaTemporizador } from '../lib/enlaceTemporizador';
import { useHojaPlan } from '../hooks/useHojaPlan';

const CLAVE = 'sustitucion:v1';
const BUSCAR = 'buscar';

// Si ya se han escrito los nombres de los equipos en el temporizador, se aprovechan
const inicial = () => {
  let equipos = null;
  try { equipos = JSON.parse(localStorage.getItem('temporizador:v1'))?.equipos; } catch { /* sin ajustes guardados */ }
  return planInicial(equipos);
};
const leer = () => {
  let guardado = null;
  try { guardado = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* nada guardado */ }
  return validarPlan(guardado, inicial());
};
const guardar = (plan) => { try { localStorage.setItem(CLAVE, JSON.stringify(plan)); } catch { /* modo privado */ } };

const panel = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm p-6 sm:p-8';
const campo = 'w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none';
const rotulo = 'block text-left text-sm font-bold text-slate-700 dark:text-slate-300 mb-2';
const tituloPanel = 'text-2xl font-extrabold text-slate-900 dark:text-white mb-5';

const CAMPOS_TEXTO = [
  ['minuto', 'En un minuto', 'La primera frase, con el número de zonas, la pone la web.'],
  ['antes', 'Antes de que entren', 'Cada línea sale con una casilla para marcar.'],
  ['falla', 'Si algo no va bien', 'Lo que va antes de los dos puntos sale en negrita.'],
];

// Quien abre un enlace enviado ve el plan recibido; sin enlace, el formulario
export default function Sustitucion() {
  const { hash } = useLocation();
  const recibido = esEnlacePlan(hash) ? enlaceAPlan(hash) : null;
  if (recibido) return <PlanRecibido key={hash} plan={recibido} onCopiar={guardar} />;
  if (esEnlacePlan(hash)) return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">El enlace del plan está incompleto</h1>
      <p className="text-lg text-left text-slate-600 dark:text-slate-400">Puede que se haya cortado al enviarlo. Pide que te lo manden otra vez o que te envíen el PDF.</p>
      <Link to="/sustitucion" className="inline-block font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Preparar un plan nuevo</Link>
    </div>
  );
  return <Formulario />;
}

function Formulario() {
  const [plan, setPlan] = useState(leer);
  const cambiar = (cambios) => setPlan(prev => ({ ...prev, ...cambios }));
  const cambiarEstacion = (n, cambios) => setPlan(prev => ({ ...prev, estaciones: { ...prev.estaciones, [n]: { ...prev.estaciones[n], ...cambios } } }));
  useEffect(() => guardar(plan), [plan]);
  const { hoja, materiales, buscarDoc, cargando, aviso } = useHojaPlan(plan);
  const { estaciones: deHoy, equipos, desde, hasta } = hoja;
  const total = deHoy.length;

  // Documentos de una estación: el primero va en «eleccion» y los demás en «mas»
  const [buscador, setBuscador] = useState(null);
  const [curso, setCurso] = useState('');
  const docsDe = (n) => (plan.estaciones[n].eleccion.startsWith(DOC) ? [plan.estaciones[n].eleccion, ...plan.estaciones[n].mas] : []);
  const ponerDocs = (n, [primero, ...mas]) => cambiarEstacion(n, { eleccion: primero || OTRA, mas });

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

      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_25rem] xl:gap-8 xl:items-start space-y-8 xl:space-y-0">
      <div className="space-y-8 min-w-0">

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
        <p className="mb-6 text-left text-slate-600 dark:text-slate-400">Elige una tarea de la web, busca un documento de los que habéis subido a Materiales o escribe otra. Los documentos salen en el plan con su título y un código QR para abrirlos.</p>
        <p role="status" className="empty:hidden mb-5 text-left font-bold text-amber-800 dark:text-amber-300">{aviso}</p>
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
        <p className="mt-6 text-left text-sm text-slate-600 dark:text-slate-400">Deja los documentos impresos en su bandeja: el código QR es por si falta alguno.</p>
      </section>

      <section className={panel}>
        <h2 className={tituloPanel}>Tiempos y equipos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {deHoy.map(({ nombre }, i) => <input key={nombre} type="text" maxLength={20} aria-label={`Nombre del equipo ${i + 1}`} value={plan.equipos[i]} placeholder={`Equipo ${i + 1}`} onChange={e => cambiar({ equipos: plan.equipos.map((x, j) => (j === i ? e.target.value : x)) })} className={campo} />)}
          </div>
        </fieldset>
        <label className="block mt-6">
          <span className={rotulo}>Algo más que deba saber</span>
          <textarea rows={3} maxLength={400} value={plan.notas} placeholder="La señal para pedir silencio, el recreo, quién viene a ayudar…" onChange={e => cambiar({ notas: e.target.value })} className={campo} />
        </label>
        <p className="mt-3 text-left text-sm text-slate-600 dark:text-slate-400">La hoja puede quedar a la vista: no escribas datos de salud ni informes del alumnado. Dáselos en persona o por el canal del centro.</p>
      </section>

      <Plegable titulo="Cambiar los textos de la hoja" resumen={<span className="text-slate-600 dark:text-slate-400">Explica el método y los imprevistos con tus palabras.</span>} claseTitulo="text-slate-900 dark:text-white" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
        <p className="mb-5 text-left text-slate-600 dark:text-slate-400">Escribe una frase en cada línea. Si borras un apartado entero, no sale en la hoja.</p>
        <div className="space-y-6">
          {CAMPOS_TEXTO.map(([k, titulo, ayuda]) => (
            <div key={k}>
              <label htmlFor={`texto-${k}`} className={rotulo}>{titulo}</label>
              <textarea id={`texto-${k}`} aria-describedby={`ayuda-${k}`} rows={6} maxLength={MAX_TEXTO} value={plan.textos[k] ?? TEXTOS[k]} onChange={e => cambiar({ textos: { ...plan.textos, [k]: e.target.value === TEXTOS[k] ? null : e.target.value } })} className={campo} />
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mt-1">
                <p id={`ayuda-${k}`} className="text-left text-sm text-slate-600 dark:text-slate-400">{ayuda}</p>
                {plan.textos[k] !== null && <button type="button" aria-label={`Volver al texto original de «${titulo}»`} onClick={() => cambiar({ textos: { ...plan.textos, [k]: null } })} className="inline-flex items-center gap-2 py-1 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline"><RotateCcw aria-hidden="true" className="w-4 h-4" /> Volver al texto original</button>}
              </div>
            </div>
          ))}
        </div>
      </Plegable>
      </div>

      <div className="xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)] flex flex-col gap-5">
        <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold shadow-lg transition-colors"><Printer aria-hidden="true" className="w-6 h-6" /> Imprimir o guardar en PDF</button>
        <VistaPrevia hoja={hoja} className="flex-1" />
      </div>
      </div>

      <section className={panel}>
        <h2 className={`${tituloPanel} !mb-2`}>Enviar el plan</h2>
        <p className="mb-5 max-w-3xl text-left text-slate-600 dark:text-slate-400">Quien abra el enlace verá las dos hojas, podrá imprimirlas y tendrá el temporizador preparado.</p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          <BotonesCompartir ruta={planAEnlace(plan)} asunto={`Plan de estaciones${plan.grupo.trim() && ` de ${plan.grupo.trim()}`}`} mensaje="Aquí tienes el plan para la sesión de estaciones. Puedes imprimirlo y abrir el temporizador ya preparado:" />
        </div>
        <p className="mt-5 max-w-3xl text-left text-sm text-slate-600 dark:text-slate-400">Cualquiera que tenga el enlace verá todo lo que has escrito, y no se puede anular. Si cambias algo después, envíalo otra vez.</p>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Link to={rutaTemporizador({ ...plan, equipos, desde, hasta, estaciones: deHoy.map(e => e.nombre) })} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"><Timer aria-hidden="true" className="w-5 h-5" /> Ver el temporizador preparado</Link>
        <button type="button" onClick={borrar} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"><Trash2 aria-hidden="true" className="w-5 h-5" /> Borrar todo</button>
        <p className="text-left text-sm text-slate-600 dark:text-slate-400">Se guarda solo en este dispositivo.</p>
      </div>

      {buscador && <BuscadorDocumentos materiales={materiales} estacion={buscador} elegidos={docsDe(buscador).map(id => id.slice(DOC.length))} curso={curso} setCurso={setCurso} cargando={cargando}
        onElegir={id => ponerDocs(buscador, [...docsDe(buscador), DOC + id])} onCerrar={() => setBuscador(null)} />}
    </div>
  );
}
