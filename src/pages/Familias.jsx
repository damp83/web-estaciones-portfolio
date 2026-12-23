import React from 'react';
import { Clock } from 'lucide-react';
import { getEstacion } from '../lib/estaciones';
import { ACTIVIDADES_CASA, CONSEJOS_CASA } from '../lib/enCasa';

const panel = 'bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800';

// Página para enviar a las familias: no está en el menú, se comparte desde «Llévatelo a tu aula»
export default function Familias() {
  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Las estaciones en casa</h2>
        <p className="text-left text-slate-600 dark:text-slate-400 mt-2 text-lg">Qué hacemos en clase y cómo podéis seguir jugando en familia.</p>
      </div>

      <section className={`${panel} p-6 sm:p-8`}>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-4">¿Qué son las estaciones?</h3>
        <div className="max-w-3xl space-y-3 text-slate-600 dark:text-slate-400 leading-relaxed">
          <p className="text-left">Son cinco rincones del aula, cada uno con una tarea distinta. La clase se divide en grupos pequeños y cada grupo pasa unos 10 minutos en cada rincón, hasta completar los cinco.</p>
          <p className="text-left">Así cada niño y cada niña trabaja a su ritmo, aprende a organizarse y ayuda a sus compañeros. Mientras tanto, el docente puede sentarse con un grupo pequeño y ver qué necesita cada uno.</p>
        </div>
        <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ACTIVIDADES_CASA.map(({ estacion, enClase }) => {
            const { icono: Icono, texto } = getEstacion(estacion);
            return (
              <li key={estacion} className="flex lg:flex-col items-start gap-3">
                <Icono className={`w-6 h-6 shrink-0 ${texto}`} />
                <span className="text-sm text-slate-600 dark:text-slate-400"><strong className="block text-slate-800 dark:text-slate-200">{estacion}</strong>{enClase}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Una actividad para cada estación</h3>
        <p className="text-left text-slate-600 dark:text-slate-400 mb-6">Con cosas que ya tenéis en casa. No son deberes: elegid la que os apetezca.</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {ACTIVIDADES_CASA.map(act => {
            const { icono: Icono, fondo, texto } = getEstacion(act.estacion);
            return (
              <article key={act.estacion} className={`${panel} p-6 sm:p-8 lg:last:col-span-2`}>
                <div className="flex items-start gap-4">
                  <span className={`p-3 rounded-2xl border ${fondo}`}><Icono className={`w-6 h-6 ${texto}`} /></span>
                  <div className="flex-1">
                    <h4 className="text-xl font-extrabold text-slate-800 dark:text-white leading-tight">{act.titulo}</h4>
                    <p className="text-left text-sm font-semibold text-slate-600 dark:text-slate-400 mt-1">{act.estacion}</p>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap"><Clock className="w-4 h-4" /> {act.tiempo}</span>
                </div>
                <dl className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <div><dt className="inline font-bold text-slate-800 dark:text-slate-200">Para qué sirve: </dt><dd className="inline">{act.paraQue}</dd></div>
                  <div><dt className="inline font-bold text-slate-800 dark:text-slate-200">Qué necesitáis: </dt><dd className="inline">{act.necesitas}</dd></div>
                </dl>
                <ol className="mt-4 space-y-2 list-decimal pl-5 text-slate-700 dark:text-slate-300 marker:font-bold">
                  {act.pasos.map(p => <li key={p}>{p}</li>)}
                </ol>
                <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {[['En Infantil', act.pequenos], ['En 1.º y 2.º de Primaria', act.mayores]].map(([etapa, idea]) => (
                    <div key={etapa} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                      <dt className="font-bold text-slate-800 dark:text-slate-200">{etapa}</dt>
                      <dd className="mt-1 text-slate-600 dark:text-slate-400">{idea}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-6">Cuatro ideas que siempre ayudan</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CONSEJOS_CASA.map(c => (
            <div key={c.titulo} className={`${panel} p-6`}>
              <dt className="font-bold text-slate-800 dark:text-white">{c.titulo}</dt>
              <dd className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{c.texto}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
