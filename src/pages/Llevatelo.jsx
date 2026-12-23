import React from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/Reveal';
import { Backpack, Download, Clock, Lightbulb, Printer, Mail, Check } from 'lucide-react';
import CompartirFamilias from '../components/ui/CompartirFamilias';
import { getEstacion } from '../lib/estaciones';
import { PASOS, HORARIOS, EJEMPLOS, NIVELES, CONSEJOS, PLANTILLAS, PDF_GUIA, PDF_PLANTILLAS, CORREO_CONTACTO } from '../lib/guiaAula';

const panel = 'bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800';
const tituloSeccion = 'text-2xl font-extrabold text-slate-900 dark:text-white mb-6 flex items-center gap-3';

export default function Llevatelo() {
  return (
    <div className="space-y-12">
      <section className="bg-indigo-900 text-white p-8 sm:p-12 rounded-3xl relative overflow-hidden">
        <Backpack className="absolute -right-8 -bottom-10 w-64 h-64 opacity-10" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <h2 className="text-3xl sm:text-5xl font-black mb-4">Llévatelo a tu aula</h2>
          <p className="text-lg text-indigo-100 leading-relaxed text-left">Todo lo que necesitas para montar las estaciones en tu clase de Infantil o primer ciclo de Primaria: los pasos, un ejemplo de cada estación y plantillas listas para imprimir.</p>
          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <a href={PDF_GUIA} download className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold bg-white text-indigo-800 hover:bg-indigo-50 transition-colors"><Download className="w-5 h-5" /> Descargar la guía (PDF)</a>
            <a href={PDF_PLANTILLAS} download className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold border-2 border-indigo-300 text-white hover:bg-indigo-800 transition-colors"><Printer className="w-5 h-5" /> Descargar las plantillas (PDF)</a>
          </div>
        </div>
      </section>

      <section>
        <h3 className={tituloSeccion}>Seis pasos para empezar</h3>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className={`${panel} p-6`}>
              <span aria-hidden="true" className="block text-3xl font-black font-heading text-indigo-600 dark:text-indigo-400 mb-2">{i + 1}</span>
              <h4 className="font-bold text-lg text-slate-800 dark:text-white mb-2">{p.titulo}</h4>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed text-left">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <Reveal>
        <section>
          <h3 className={tituloSeccion}><Clock className="w-6 h-6 text-indigo-500" /> Cuánto dura</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {HORARIOS.map(h => (
              <div key={h.titulo} className={`${panel} p-6`}>
                <h4 className="font-bold text-slate-800 dark:text-white">{h.titulo}</h4>
                <p className="text-2xl font-black font-heading text-indigo-600 dark:text-indigo-400 my-2">{h.total}</p>
                <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">{h.partes.map(x => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <section>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Un ejemplo para cada estación</h3>
        <p className="text-slate-600 dark:text-slate-400 mb-6 text-left">Son ideas orientativas: cambia el tema, el material o los niveles según tu grupo.</p>
        <div className="space-y-4">
          {EJEMPLOS.map(e => {
            const { icono: Icono, fondo, texto, nombre } = getEstacion(e.estacion);
            return (
              <Reveal key={nombre}>
                <article className={`${panel} p-6 grid grid-cols-1 lg:grid-cols-3 gap-5`}>
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`p-2.5 rounded-xl border ${fondo}`}><Icono className={`w-5 h-5 ${texto}`} /></span>
                      <h4 className="font-extrabold text-lg text-slate-800 dark:text-white leading-tight">{nombre}<span className="block text-sm font-semibold text-slate-600 dark:text-slate-400">{e.tarea}</span></h4>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 text-left"><strong className="text-slate-800 dark:text-slate-200">Material:</strong> {e.material}</p>
                  </div>
                  <dl className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    {e.niveles.map((n, i) => (
                      <div key={NIVELES[i]} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                        <dt className="font-bold text-slate-800 dark:text-slate-200 mb-1">{NIVELES[i]}</dt>
                        <dd className="text-slate-600 dark:text-slate-400">{n}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              </Reveal>
            );
          })}
        </div>
        <Link to="/materiales" className="inline-block mt-5 font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Ver los materiales de nuestra aula</Link>
      </section>

      <Reveal>
        <CompartirFamilias />
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Reveal>
          <section className={`${panel} p-6 sm:p-8`}>
            <h3 className={tituloSeccion}><Lightbulb className="w-6 h-6 text-amber-500" /> Si algo no sale a la primera</h3>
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
            <h3 className={tituloSeccion}><Printer className="w-6 h-6 text-emerald-500" /> Qué hay en las plantillas</h3>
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
