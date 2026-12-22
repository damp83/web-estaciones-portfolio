import React from 'react';
import EnlaceLlevatelo from '../components/ui/EnlaceLlevatelo';
import { Reveal } from '../components/Reveal';
import { Users, Heart, Puzzle, ArrowRight, Sparkles, CalendarDays, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNavigate, Link } from 'react-router-dom';
import { ESTACIONES } from '../lib/estaciones';
import { getOptimizedUrl } from '../lib/appwrite';

const hoyLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const fechaCorta = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d));
};

export default function Inicio() {
  const { isAdmin, user } = useAuth();
  const { eventos, fotos } = useData();
  const navigate = useNavigate();
  const hoy = hoyLocal();
  const proximos = eventos.filter(e => e.fecha && e.fecha >= hoy).slice(0, 3);
  const ultimasFotos = fotos.slice(0, 4);

  return (
    <div className="space-y-16 lg:space-y-24 mb-16">
      <Reveal>
        <div className="relative pt-8 lg:pt-16 pb-12 lg:pb-20">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/20 dark:bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen animate-blob"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center relative z-10">
            {/* Texto Hero */}
            <div className="space-y-8 flex flex-col justify-center text-center lg:text-left order-2 lg:order-1 px-4 lg:px-0">
              {isAdmin ? (
                <div className="inline-flex py-1.5 px-4 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-bold tracking-widest uppercase border border-emerald-500/20 shadow-sm items-center w-fit gap-2 mx-auto lg:mx-0 backdrop-blur-md">
                  <span className="relative flex h-2 w-2 shadow-[0_0_8px_#10b981]"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span></span>
                  Modo docente{user?.name ? ` · ${user.name}` : ''}
                </div>
              ) : null}
              
              <h1 className="text-5xl sm:text-6xl xl:text-7xl font-black text-slate-800 dark:text-white leading-[1.1] tracking-tight">
                Aprender a través <br className="hidden sm:block"/>de{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-500 dark:from-indigo-400 dark:to-purple-400 relative inline-block group">
                  Estaciones
                  <span className="absolute -bottom-2 left-0 w-full h-2 bg-amber-400/80 rounded-full animate-grow-x"></span>
                </span>
              </h1>
              
              <p className="text-center lg:text-left text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed mx-auto lg:mx-0 font-medium">
                Bienvenidos al cuaderno de bitácora de mi aula. Un espacio donde transformamos el aprendizaje para que ningún niño se quede atrás y cada uno encuentre su camino al éxito en Educación Infantil y en el Primer Ciclo de Primaria.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 mx-auto lg:mx-0">
                <button onClick={() => navigate('/metodologia')} className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 flex items-center justify-center gap-3 group transform hover:-translate-y-1 text-lg">
                  <Sparkles className="w-5 h-5 text-indigo-200 group-hover:animate-pulse" /> Descubrir Proyecto
                </button>
                <button onClick={() => window.scrollTo({ top: document.getElementById('pilares').offsetTop - 100, behavior: 'smooth' })} className="w-full sm:w-auto bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-4 px-8 rounded-2xl transition-all border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center gap-2 group hover:-translate-y-1 text-lg backdrop-blur-md">
                  Ver pilares <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* Imagen Hero 3D Generada */}
            <div className="relative order-1 lg:order-2 flex justify-center perspective-1000">
               <div className="animate-hero-float relative w-full max-w-lg lg:max-w-xl xl:max-w-2xl px-4">
                 {/* Decorative elements behind image */}
                 <div className="absolute inset-0 bg-gradient-to-tr from-amber-400/20 to-purple-500/20 rounded-full blur-[80px] -z-10"></div>
                 <img src="/hero_3d.png" alt="Educación Dinámica 3D" className="w-full h-auto object-contain drop-shadow-2xl relative z-10 [filter:drop-shadow(0_30px_30px_rgba(0,0,0,0.15))]" />
               </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Pilares Section with Glassmorphism */}
      <Reveal delay={0.2}>
        <div id="pilares" className="pt-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-black text-slate-800 dark:text-white mb-4">La Base de Nuestra Aula</h3>
            <p className="text-center text-slate-500 text-lg font-medium mx-auto max-w-2xl">Tres pilares fundamentales sobre los que construimos la experiencia de aprendizaje diaria.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-20">
            <div className="glass-panel p-8 rounded-3xl flex flex-col items-center text-center gap-4 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/10 hover:border-blue-500/30 group">
              <div className="p-4 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40 text-blue-600 dark:text-blue-400 rounded-2xl shadow-inner group-hover:scale-110 transition-transform duration-300">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-slate-800 dark:text-white text-xl">Inclusión Real</h3>
              <p className="text-center text-slate-600 dark:text-slate-400">Materiales multinivel totalmente adaptados al Diseño Universal para el Aprendizaje (DUA) para acoger toda la diversidad.</p>
            </div>
            
            <div className="glass-panel p-8 rounded-3xl flex flex-col items-center text-center gap-4 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/10 hover:border-emerald-500/30 group">
              <div className="p-4 bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/40 dark:to-teal-900/40 text-emerald-600 dark:text-emerald-400 rounded-2xl shadow-inner group-hover:scale-110 transition-transform duration-300">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-slate-800 dark:text-white text-xl">Autonomía Total</h3>
              <p className="text-center text-slate-600 dark:text-slate-400">El alumnado es el protagonista absoluto, fomentando la responsabilidad, la gestión del tiempo y la ayuda entre iguales.</p>
            </div>
            
            <div className="glass-panel p-8 rounded-3xl flex flex-col items-center text-center gap-4 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-amber-500/10 hover:border-amber-500/30 group">
              <div className="p-4 bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/40 dark:to-orange-900/40 text-amber-600 dark:text-amber-400 rounded-2xl shadow-inner group-hover:scale-110 transition-transform duration-300">
                <Puzzle className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-slate-800 dark:text-white text-xl">Naturaleza Manipulativa</h3>
              <p className="text-center text-slate-600 dark:text-slate-400">Aprender tocando y experimentando de forma práctica, respetando una etapa evolutiva tan crucial como la de Infantil y el primer ciclo de Primaria.</p>
            </div>
          </div>
        </div>
      </Reveal>

      {/* SEO Content Section: Nuestra Misión en el CEIP La Arboleda */}
      {/* Las 5 estaciones: cada tarjeta abre sus materiales */}
      <Reveal delay={0.2}>
        <section aria-labelledby="titulo-estaciones">
          <div className="text-center mb-10">
            <h3 id="titulo-estaciones" className="text-3xl font-black text-slate-800 dark:text-white mb-4">Las 5 Estaciones</h3>
            <p className="text-center text-slate-500 dark:text-slate-400 text-lg font-medium mx-auto max-w-2xl">Cada grupo rota por todas ellas. Toca una para ver sus materiales.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {ESTACIONES.map(est => {
              const Icono = est.icono;
              return (
                <Link key={est.nombre} to={`/materiales?estacion=${encodeURIComponent(est.nombre)}`}
                  className={`group flex flex-col items-center text-center gap-3 p-5 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${est.tarjeta} last:col-span-2 md:last:col-span-1`}>
                  <span className={`p-4 rounded-2xl border ${est.fondo} group-hover:scale-110 transition-transform`}><Icono className={`w-7 h-7 ${est.texto}`} /></span>
                  <span className="font-extrabold text-slate-800 dark:text-white leading-tight">{est.nombre}</span>
                  <span className="text-sm text-slate-500 dark:text-slate-400 leading-snug">{est.resumen}</span>
                </Link>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* Novedades: solo aparece si hay próximos eventos o fotos */}
      {(proximos.length > 0 || ultimasFotos.length > 0) && (
        <Reveal delay={0.2}>
          <section aria-labelledby="titulo-novedades">
            <h3 id="titulo-novedades" className="text-3xl font-black text-slate-800 dark:text-white mb-8 text-center">Novedades del Aula</h3>
            <div className={`grid grid-cols-1 gap-6 ${proximos.length > 0 && ultimasFotos.length > 0 ? 'lg:grid-cols-2' : 'max-w-3xl mx-auto'}`}>
              {proximos.length > 0 && (
                <div className="glass-panel p-6 rounded-3xl">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="flex items-center gap-2 font-extrabold text-lg text-slate-800 dark:text-white"><CalendarDays className="w-5 h-5 text-indigo-500" /> Próximos eventos</h4>
                    <Link to="/calendario" className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Ver calendario</Link>
                  </div>
                  <ul className="space-y-3">
                    {proximos.map(ev => (
                      <li key={ev.$id} className="flex items-center gap-3 p-3 rounded-2xl bg-white/70 dark:bg-slate-800/50">
                        <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400 w-24">{ev.fecha === hoy ? 'Hoy' : fechaCorta(ev.fecha)}</span>
                        <span className="min-w-0">
                          <span className="block font-bold text-slate-800 dark:text-white truncate">{ev.titulo}</span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400">{ev.tipo}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {ultimasFotos.length > 0 && (
                <div className="glass-panel p-6 rounded-3xl">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="flex items-center gap-2 font-extrabold text-lg text-slate-800 dark:text-white"><Camera className="w-5 h-5 text-indigo-500" /> Últimas fotos</h4>
                    <Link to="/galeria" className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Ver galería</Link>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-3">
                    {ultimasFotos.map(foto => (
                      <Link key={foto.$id} to="/galeria" className="block aspect-square rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800">
                        <img loading="lazy" src={getOptimizedUrl(foto.imagenUrl, 300)} onError={(e) => { if (e.currentTarget.src !== foto.imagenUrl) e.currentTarget.src = foto.imagenUrl; }} alt={foto.titulo || 'Foto del aula'} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </Reveal>
      )}

      <Reveal delay={0.2}>
        <EnlaceLlevatelo />
      </Reveal>

      <Reveal delay={0.3}>
        <section className="pt-16 lg:pt-24 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div className="space-y-6">
              <h2 className="text-3xl sm:text-4xl font-black text-slate-800 dark:text-white">Nuestro Compromiso Educativo</h2>
              <div className="h-1.5 w-20 bg-indigo-600 rounded-full"></div>
              <p className="text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                En el <strong className="text-indigo-600 dark:text-indigo-400">CEIP La Arboleda</strong>, entendemos que cada niño y niña es único, con ritmos de aprendizaje y curiosidades propias. Por eso, nace <strong className="text-indigo-600 dark:text-indigo-400">Mi Aula Dinámica</strong>, una iniciativa diseñada específicamente para <strong className="text-indigo-600 dark:text-indigo-400">Educación Infantil y el Primer Ciclo de Primaria</strong> que busca romper con la educación tradicional y lineal. El centro participa, además, en el programa <strong className="text-indigo-600 dark:text-indigo-400">Centros de Promoción del Talento</strong> de la Consejería de Educación de la Región de Murcia. 
              </p>
              <p className="text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Nuestra metodología se sustenta en el aprendizaje por estaciones, una forma de organizar el aula que permite el trabajo simultáneo en diferentes áreas del conocimiento mediante materiales manipulativos, experimentación directa y retos adaptados.
              </p>
            </div>
            
            <div className="glass-panel p-8 sm:p-10 rounded-[2.5rem] space-y-6 relative overflow-hidden">
               <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl"></div>
               <h3 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
                 <Sparkles className="w-6 h-6 text-indigo-500" /> Filosofía del Proyecto
               </h3>
               <p className="text-slate-600 dark:text-slate-400 leading-relaxed italic">
                 "El corazón de este proyecto es la inclusión real. Aplicamos los principios del Diseño Universal para el Aprendizaje (DUA) para asegurar que todos los materiales sean accesibles y motivadores, sin importar el punto de partida de cada alumno."
               </p>
               <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  En <strong className="text-indigo-600 dark:text-indigo-400">Mi Aula Dinámica</strong>, fomentamos la autonomía y el liderazgo compartido, convirtiendo al alumnado en el gestor de su propio proceso educativo. El centro se convierte así en un entorno de exploración donde el error es parte del aprendizaje y la curiosidad el motor principal del día a día.
               </p>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
