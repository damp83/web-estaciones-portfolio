import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, Square, Volume2 } from 'lucide-react';
import NoEncontrada from './NoEncontrada';
import { useVoz } from '../hooks/useVoz';
import { CREDITO_ARASAAC, PASOS_PICTO, imagenPicto, pdfPictos } from '../lib/pictogramas';
import { TAREAS, rutaTarea } from '../lib/tareas';

const boton = 'inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl text-lg font-bold transition-colors';

function Pasos({ tarea }) {
  const pasos = PASOS_PICTO[tarea.slug];
  const voz = useVoz(pasos.map(p => p.texto));

  return (
    <div className="space-y-8">
      <Link to={rutaTarea(tarea)} className="inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"><ArrowLeft className="w-4 h-4" /> Volver a la tarea</Link>
      <div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white">{tarea.tarea}</h1>
        <p className="mt-3 text-lg text-left text-slate-600 dark:text-slate-400">Toca un dibujo para escuchar qué hay que hacer.</p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          {voz.leyendo === null
            ? <button type="button" onClick={voz.leerTodas} className={`${boton} bg-indigo-600 text-white hover:bg-indigo-700`}><Volume2 aria-hidden="true" className="w-6 h-6" /> Escuchar todo</button>
            : <button type="button" onClick={voz.parar} className={`${boton} bg-slate-800 text-white hover:bg-slate-700`}><Square aria-hidden="true" className="w-6 h-6" /> Parar</button>}
          <a href={pdfPictos(tarea.slug)} download className={`${boton} border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800`}><Printer aria-hidden="true" className="w-6 h-6" /> Imprimir (PDF)</a>
        </div>
        <p role="status" className="mt-3 text-left font-bold text-amber-800 dark:text-amber-300">{voz.fallo && 'Este dispositivo no puede leer en voz alta. Prueba con otro navegador o lee tú las frases.'}</p>
      </div>

      <ol className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {pasos.map(({ picto, texto }, i) => (
          <li key={picto}>
            <button type="button" onClick={() => voz.leerUna(i)}
              className={`relative w-full h-full p-3 sm:p-5 flex flex-col items-center gap-3 rounded-3xl bg-white text-slate-900 border-4 transition-colors ${voz.leyendo === i ? 'border-amber-400' : 'border-indigo-200 hover:border-indigo-400'}`}>
              <span className="self-start sm:absolute sm:top-3 sm:left-3 w-9 h-9 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-indigo-600 text-white text-xl sm:text-2xl font-black">{i + 1}</span>
              <img src={imagenPicto(picto)} alt="" width="500" height="500" className="w-full max-w-[16rem] aspect-square object-contain" />
              <span className="text-lg sm:text-2xl font-bold leading-snug text-center">{texto}</span>
              <Volume2 aria-hidden="true" className="mt-auto w-7 h-7 text-indigo-600" />
            </button>
          </li>
        ))}
      </ol>
      <p className="text-sm text-left text-slate-600 dark:text-slate-400">{CREDITO_ARASAAC}</p>
    </div>
  );
}

export default function TareaPictogramas() {
  const { slug } = useParams();
  const tarea = TAREAS.find(t => t.slug === slug);
  return tarea && PASOS_PICTO[slug] ? <Pasos key={slug} tarea={tarea} /> : <NoEncontrada />;
}
