import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Backpack, Clock, Download, GraduationCap, Lightbulb, Package, Target, Timer, Users, Volume2 } from 'lucide-react';
import NoEncontrada from './NoEncontrada';
import BotonesCompartir from '../components/ui/BotonesCompartir';
import TarjetasTareas from '../components/ui/TarjetasTareas';
import { getEstacion } from '../lib/estaciones';
import { AUTORIA } from '../lib/guiaAula';
import { URL_LICENCIA } from '../lib/sitio';
import { TAREAS, imagenMuestra, rutaPictos, rutaTarea } from '../lib/tareas';

const panel = 'bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8';
const titulo = 'text-2xl font-extrabold text-slate-900 dark:text-white mb-5 flex items-center gap-3';
const enlace = 'inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 hover:underline';
const Lista = ({ puntos }) => <ul className="space-y-2 list-disc pl-5 text-slate-700 dark:text-slate-300 marker:text-indigo-400">{puntos.map(p => <li key={p}>{p}</li>)}</ul>;

export default function Tarea() {
  const { slug } = useParams();
  const t = TAREAS.find(x => x.slug === slug);
  if (!t) return <NoEncontrada />;
  const { icono: Icono, fondo, texto } = getEstacion(t.estacion);

  const conFichas = t.niveles.some(([nivel]) => nivel === 'Árbol');

  return (
    <div className="space-y-8">
      <Link to="/llevatelo" className={enlace}><ArrowLeft className="w-4 h-4" /> Llévatelo a tu aula</Link>

      <section className={panel}>
        <p className="flex items-center gap-2 font-bold text-left text-slate-600 dark:text-slate-300"><span className={`p-2 rounded-xl border ${fondo}`}><Icono aria-hidden="true" className={`w-5 h-5 ${texto}`} /></span>{t.estacion}</p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-black text-slate-900 dark:text-white">{t.tarea}</h1>
        <p className="mt-4 text-lg text-left text-slate-600 dark:text-slate-400 max-w-3xl">{t.resumen}</p>
        {t.nota && <p className="mt-3 text-left font-bold text-slate-700 dark:text-slate-300 max-w-3xl">{t.nota}</p>}
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-bold text-slate-700 dark:text-slate-300">
          <li className="flex items-center gap-2"><GraduationCap aria-hidden="true" className="w-5 h-5 text-indigo-500" /> 2.º de Primaria</li>
          <li className="flex items-center gap-2"><Clock aria-hidden="true" className="w-5 h-5 text-indigo-500" /> 10 minutos</li>
          <li className="flex items-center gap-2"><Users aria-hidden="true" className="w-5 h-5 text-indigo-500" /> Equipos de 4 o 5</li>
        </ul>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mt-7">
          {t.archivos.map(([nombre, url]) => (
            <a key={url} href={url} download className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"><Download className="w-5 h-5 shrink-0" /> {nombre} (PDF)</a>
          ))}
          <BotonesCompartir ruta={rutaTarea(t)} mensaje={`«${t.tarea}», una tarea de ${t.estacion} con fichas gratis para imprimir.`} />
        </div>
      </section>

      <Link to={rutaPictos(t)} className="group flex items-center gap-5 p-6 sm:p-8 rounded-3xl bg-indigo-900 text-white hover:bg-indigo-800 transition-colors">
        <Volume2 aria-hidden="true" className="w-10 h-10 shrink-0 text-amber-300" />
        <span className="flex-1">
          <span className="block text-xl sm:text-2xl font-extrabold font-heading">Instrucciones con pictogramas y sonido</span>
          <span className="block mt-1 text-indigo-100">Para quien aún no lee: en una tableta, en la pizarra o impresas.</span>
        </span>
      </Link>

      <section aria-labelledby="titulo-muestras">
        <h2 id="titulo-muestras" className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">Así son las fichas</h2>
        <p className="text-left text-slate-600 dark:text-slate-400 mb-5">Toca una para verla en grande.</p>
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {t.muestras.map(([, , nombre], i) => (
            <li key={nombre}>
              <a href={imagenMuestra(t, i)} target="_blank" rel="noopener noreferrer" className="group block">
                <img src={imagenMuestra(t, i)} alt="" loading="lazy" className="w-full aspect-[210/297] object-contain rounded-xl bg-white border border-slate-200 dark:border-slate-700 shadow-sm group-hover:shadow-lg transition-shadow" />
                <span className="mt-2 block text-sm font-bold text-center text-slate-700 dark:text-slate-300 group-hover:underline">{nombre}<span className="sr-only"> (se abre en otra pestaña)</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className={panel}>
          <h2 className={titulo}><Clock aria-hidden="true" className="w-6 h-6 text-indigo-500" /> Los 10 minutos</h2>
          <dl className="space-y-3">
            {t.tiempos.map(([minutos, accion]) => (
              <div key={minutos} className="flex gap-4">
                <dt className="shrink-0 w-14 font-extrabold text-indigo-600 dark:text-indigo-400">{minutos}<span className="sr-only"> minutos</span></dt>
                <dd className="text-slate-700 dark:text-slate-300">{accion}</dd>
              </div>
            ))}
          </dl>
          <Link to="/temporizador" className={`${enlace} mt-6`}><Timer className="w-5 h-5" /> Proyectar el temporizador</Link>
        </section>

        <section className={panel}>
          <h2 className={titulo}><Backpack aria-hidden="true" className="w-6 h-6 text-emerald-500" /> {t.niveles.length === 3 ? 'Tres niveles' : 'Dos niveles'}</h2>
          <dl className="space-y-3">
            {t.niveles.map(([nivel, tarea]) => (
              <div key={nivel} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                <dt className="font-bold text-slate-800 dark:text-white">{nivel}</dt>
                <dd className="mt-0.5 text-slate-600 dark:text-slate-400">{tarea}</dd>
              </div>
            ))}
          </dl>
          {conFichas && <p className="mt-4 text-left text-slate-600 dark:text-slate-400">Cada alumno coge la ficha de su nivel. Si le sobra tiempo, puede hacer la del nivel superior: deja en la bandeja fichas de más de {t.niveles.slice(1).map(([nivel]) => nivel).join(' y ')}.</p>}
        </section>

        <section className={panel}>
          <h2 className={titulo}><Target aria-hidden="true" className="w-6 h-6 text-rose-500" /> Qué se trabaja</h2>
          <Lista puntos={t.trabaja} />
        </section>

        <section className={panel}>
          <h2 className={titulo}><Package aria-hidden="true" className="w-6 h-6 text-amber-500" /> Qué preparar</h2>
          <p className="text-left text-slate-700 dark:text-slate-300">{t.material}</p>
          <h3 className="mt-6 mb-3 font-extrabold text-slate-800 dark:text-white flex items-center gap-2"><Lightbulb aria-hidden="true" className="w-5 h-5 text-amber-500" /> Consejos</h3>
          <Lista puntos={t.consejos} />
        </section>
      </div>

      <p className="text-sm text-left text-slate-600 dark:text-slate-400 max-w-3xl">{t.credito && `${t.credito} `}{AUTORIA} <a href={URL_LICENCIA} target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-600 dark:text-indigo-400 underline">Ver la licencia</a></p>

      <section aria-labelledby="titulo-otras">
        <h2 id="titulo-otras" className="text-2xl font-extrabold text-slate-900 dark:text-white mb-5">Una tarea para las otras estaciones</h2>
        <TarjetasTareas excepto={t.slug} />
      </section>
    </div>
  );
}
