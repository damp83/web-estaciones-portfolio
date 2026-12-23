import React from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/Reveal';
import { Backpack, Download, Clock, Timer, Lightbulb, Printer, Mail, Check } from 'lucide-react';
import CompartirFamilias from '../components/ui/CompartirFamilias';
import { getEstacion } from '../lib/estaciones';
import { PASOS, HORARIOS, EJEMPLOS, EXPLICACION_NIVELES, CONSEJOS, PLANTILLAS, PDF_GUIA, PDF_PLANTILLAS, PDF_TARJETAS_NIVELES, ZIP_EJEMPLOS, AUTORIA } from '../lib/guiaAula';
import { CORREO_CONTACTO, URL_LICENCIA } from '../lib/sitio';

const panel = 'bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800';
const tituloSeccion = 'text-2xl font-extrabold text-slate-900 dark:text-white mb-6 flex items-center gap-3';

export default function Llevatelo() {
  return (
    <div className="space-y-12">
      <section className="bg-indigo-900 text-white p-8 sm:p-12 rounded-3xl relative overflow-hidden">
        <Backpack className="absolute -right-8 -bottom-10 w-64 h-64 opacity-10" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <h1 className="text-3xl sm:text-5xl font-black mb-4">Llévatelo a tu aula</h1>
          <p className="text-lg text-indigo-100 leading-relaxed text-left">Todo lo que necesitas para montar las estaciones en tu clase de Infantil o primer ciclo de Primaria: los pasos, una tarea real de cada estación con sus fichas y plantillas listas para imprimir.</p>
          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <a href={PDF_GUIA} download className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold bg-white text-indigo-800 hover:bg-indigo-50 transition-colors"><Download className="w-5 h-5" /> Descargar la guía (PDF)</a>
            <a href={PDF_PLANTILLAS} download className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold border-2 border-indigo-300 text-white hover:bg-indigo-800 transition-colors"><Printer className="w-5 h-5" /> Descargar las plantillas (PDF)</a>
          </div>
        </div>
      </section>

      <section>
        <h2 className={tituloSeccion}>Seis pasos para empezar</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className={`${panel} p-6`}>
              <span aria-hidden="true" className="block text-3xl font-black font-heading text-indigo-600 dark:text-indigo-400 mb-2">{i + 1}</span>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2">{p.titulo}</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed text-left">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <Reveal>
        <section>
          <h2 className={tituloSeccion}><Clock className="w-6 h-6 text-indigo-500" /> Cuánto dura</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {HORARIOS.map(h => (
              <div key={h.titulo} className={`${panel} p-6`}>
                <h3 className="font-bold text-slate-800 dark:text-white">{h.titulo}</h3>
                <p className="text-2xl font-black font-heading text-indigo-600 dark:text-indigo-400 my-2">{h.total}</p>
                <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">{h.partes.map(x => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
          <p className="mt-5 text-left"><Link to="/temporizador" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"><Timer className="w-5 h-5" /> Proyectar el temporizador de rotaciones</Link></p>
        </section>
      </Reveal>

      <Reveal>
        <section>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Tres niveles: Semilla, Brote y Árbol</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6 text-left max-w-3xl">Todos hacen la misma tarea, cada uno en el nivel que necesita. Cada alumno coge la ficha con tantos círculos como gomets tiene en la tarjeta de su equipo. El nivel no es fijo: cambia según la estación y el momento del curso.</p>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {EXPLICACION_NIVELES.map(n => (
              <div key={n.nivel} className={`${panel} p-6`}>
                <dt className="font-bold text-lg text-slate-800 dark:text-white"><span aria-hidden="true" className="text-emerald-600 dark:text-emerald-400 mr-2">{n.circulos}</span>{n.nivel}</dt>
                <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">{n.texto}</dd>
              </div>
            ))}
          </dl>
          <a href={PDF_TARJETAS_NIVELES} download className="mt-5 inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"><Download className="w-5 h-5" /> Tarjetas de niveles para los equipos (PDF)</a>
        </section>
      </Reveal>

      <section aria-labelledby="titulo-ejemplos">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 id="titulo-ejemplos" className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Una tarea real de cada estación</h2>
            <p className="text-slate-600 dark:text-slate-400 text-left">Las usamos en 2.º de Primaria. Cada una dura 10 minutos y trae todo para imprimir.</p>
          </div>
          <a href={ZIP_EJEMPLOS} download className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"><Download className="w-5 h-5" /> Descargar todo (ZIP)</a>
        </div>
        <div className="space-y-5">
          {EJEMPLOS.map(e => {
            const { icono: Icono, fondo, texto } = getEstacion(e.estacion);
            return (
              <Reveal key={e.tarea}>
                <article className={`${panel} p-5 sm:p-6 flex flex-col md:flex-row gap-6`}>
                  <img src={e.mini} alt={`Muestra del material «${e.tarea}»`} loading="lazy" className="w-full md:w-52 h-56 md:h-auto md:max-h-72 object-contain self-start rounded-xl bg-white border border-slate-200 dark:border-slate-700" />
                  <div className="flex-1 min-w-0">
                    <p className="flex items-center gap-2 text-sm font-bold text-left text-slate-600 dark:text-slate-300"><span className={`p-1.5 rounded-lg border ${fondo}`}><Icono className={`w-4 h-4 ${texto}`} /></span>{e.estacion}</p>
                    <h3 className="mt-2 text-xl font-extrabold text-slate-800 dark:text-white">{e.tarea}</h3>
                    <p className="mt-2 text-slate-600 dark:text-slate-400 text-left">{e.resumen}</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 text-left"><strong className="text-slate-800 dark:text-slate-200">Material:</strong> {e.material}</p>
                    <dl className={`mt-4 grid grid-cols-1 gap-3 text-sm ${e.niveles.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                      {e.niveles.map(([nivel, tarea]) => (
                        <div key={nivel} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                          <dt className="font-bold text-slate-800 dark:text-slate-200">{nivel}</dt>
                          <dd className="mt-0.5 text-slate-600 dark:text-slate-400">{tarea}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                      {e.archivos.map(([nombre, url]) => (
                        <a key={url} href={url} download aria-label={`${nombre} (PDF): ${e.tarea}`} className="inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"><Download className="w-4 h-4" /> {nombre} (PDF)</a>
                      ))}
                    </div>
                    {e.credito && <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 text-left">{e.credito}</p>}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-6 text-sm text-slate-600 dark:text-slate-400 text-left max-w-3xl">{AUTORIA} <a href={URL_LICENCIA} target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-600 dark:text-indigo-400 underline">Ver la licencia</a></p>
        <Link to="/materiales" className="inline-block mt-4 font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Ver más materiales de nuestra aula</Link>
      </section>

      <Reveal>
        <CompartirFamilias />
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Reveal>
          <section className={`${panel} p-6 sm:p-8`}>
            <h2 className={tituloSeccion}><Lightbulb className="w-6 h-6 text-amber-500" /> Si algo no sale a la primera</h2>
            <dl className="space-y-4">
              {CONSEJOS.map(c => (
                <div key={c.problema}>
                  <dt className="font-bold text-slate-800 dark:text-white">{c.problema}</dt>
                  <dd className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{c.idea}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Reveal>
        <Reveal>
          <section className={`${panel} p-6 sm:p-8`}>
            <h2 className={tituloSeccion}><Printer className="w-6 h-6 text-emerald-500" /> Qué hay en las plantillas</h2>
            <ul className="space-y-3 text-slate-700 dark:text-slate-300">
              {PLANTILLAS.map(x => <li key={x} className="flex items-start gap-3"><Check className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />{x}</li>)}
            </ul>
            <a href={PDF_PLANTILLAS} download className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"><Download className="w-5 h-5" /> Descargar las plantillas</a>
            {CORREO_CONTACTO && (
              <p className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-left">
                ¿Quieres preguntarnos algo o contarnos cómo te ha ido? <a href={`mailto:${CORREO_CONTACTO}`} className="inline-flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"><Mail className="w-4 h-4" /> {CORREO_CONTACTO}</a>
              </p>
            )}
          </section>
        </Reveal>
      </div>
    </div>
  );
}
