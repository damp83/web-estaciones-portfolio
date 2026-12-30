import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Backpack, House, Wrench } from 'lucide-react';
import TarjetasTareas from '../components/ui/TarjetasTareas';

const boton = 'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold transition-colors';
const secundario = `${boton} border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800`;

export default function NoEncontrada() {
  // Para que los buscadores no guarden direcciones que no existen
  useEffect(() => {
    const titulo = document.title;
    document.title = 'Página no encontrada · Estaciones de aprendizaje';
    const meta = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' });
    document.head.append(meta);
    return () => { meta.remove(); document.title = titulo; };
  }, []);

  return (
    <div className="space-y-14">
      <section className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white">Esta página no existe</h1>
        <p className="mt-4 text-lg text-center text-slate-600 dark:text-slate-400">Puede que el enlace esté mal escrito o que la página haya cambiado de sitio. Prueba por aquí:</p>
        <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap justify-center gap-3">
          <Link to="/" className={`${boton} bg-indigo-600 text-white hover:bg-indigo-700`}><House aria-hidden="true" className="w-5 h-5" /> Ir al inicio</Link>
          <Link to="/llevatelo" className={secundario}><Backpack aria-hidden="true" className="w-5 h-5" /> Llévatelo a tu aula</Link>
          <Link to="/herramientas" className={secundario}><Wrench aria-hidden="true" className="w-5 h-5" /> Herramientas</Link>
        </div>
      </section>
      <section aria-labelledby="titulo-tareas">
        <h2 id="titulo-tareas" className="text-2xl font-extrabold text-slate-900 dark:text-white mb-5">¿Buscabas una de estas tareas?</h2>
        <TarjetasTareas />
      </section>
    </div>
  );
}
