import React from 'react';
import { Reveal } from '../components/Reveal';
import { Users, Heart, Puzzle, Camera, Backpack, ArrowRight, Download, Printer, Timer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Link } from 'react-router-dom';
import TarjetasTareas from '../components/ui/TarjetasTareas';
import { PDF_GUIA, PDF_PLANTILLAS } from '../lib/guiaAula';
import { getOptimizedUrl } from '../lib/appwrite';

const LEMA = 'Semilla, Brote y Árbol: cada uno a su ritmo';
const IDEAS = [
  { icono: Users, color: 'text-blue-500', titulo: 'Para todos', texto: 'La misma tarea en tres niveles, para que cada niño y niña empiece desde donde está.' },
  { icono: Heart, color: 'text-emerald-500', titulo: 'Con autonomía', texto: 'Los equipos leen la tarjeta, reparten los papeles, se corrigen y recogen.' },
  { icono: Puzzle, color: 'text-amber-500', titulo: 'Tocando', texto: 'Primero el material; después, el papel y los números.' },
];
const descarga = 'inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 hover:underline';

export default function Inicio() {
  const { isAdmin, user } = useAuth();
  const { fotos } = useData();
  const ultimasFotos = fotos.slice(0, 4);

  return (
    <div className="space-y-14 lg:space-y-20 mb-16">
      <Reveal>
        <div className="relative pt-4 lg:pt-10 pb-4 lg:pb-8">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/20 dark:bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen animate-blob"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center relative z-10">
            {/* Texto Hero */}
            <div className="space-y-8 flex flex-col justify-center text-center lg:text-left px-4 lg:px-0">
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

              <p className="text-center lg:text-left text-xl sm:text-2xl font-extrabold text-indigo-700 dark:text-indigo-300 [text-wrap:balance]">{LEMA}</p>
              
              <p className="text-center lg:text-left text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed mx-auto lg:mx-0 font-medium">
                Una guía, fichas en tres niveles y plantillas para trabajar por estaciones en Infantil y primer ciclo de Primaria. Las hacemos en el CEIP La Arboleda (Murcia) y puedes descargarlas gratis.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 mx-auto lg:mx-0 w-full sm:w-auto">
                <Link to="/llevatelo" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 flex items-center justify-center gap-3 hover:-translate-y-1 text-lg">
                  <Backpack className="w-5 h-5" /> Llévatelo a tu aula
                </Link>
                <Link to="/metodologia" className="w-full sm:w-auto bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-4 px-6 rounded-2xl transition-all border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center gap-2 group hover:-translate-y-1 text-lg backdrop-blur-md">
                  Conocer el método <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Imagen Hero 3D Generada */}
            <div className="relative flex justify-center perspective-1000">
               <div className="animate-hero-float relative w-full max-w-[17rem] sm:max-w-md lg:max-w-xl xl:max-w-2xl px-4">
                 {/* Decorative elements behind image */}
                 <div className="absolute inset-0 bg-gradient-to-tr from-amber-400/20 to-purple-500/20 rounded-full blur-[80px] -z-10"></div>
                 <img src="/portada-900.webp" srcSet="/portada-480.webp 480w, /portada-900.webp 900w" sizes="(min-width: 1024px) 560px, 90vw" width="900" height="900" fetchpriority="high" alt="Un robot sonriente rodeado de libros, letras y piezas de construcción" className="w-full h-auto object-contain drop-shadow-2xl relative z-10 [filter:drop-shadow(0_30px_30px_rgba(0,0,0,0.15))]" />
               </div>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal>
        <section aria-labelledby="titulo-tareas">
          <div className="text-center mb-8">
            <h2 id="titulo-tareas" className="text-3xl font-black text-slate-800 dark:text-white mb-3">Una tarea lista para cada estación</h2>
            <p className="text-center text-slate-600 dark:text-slate-400 text-lg font-medium mx-auto max-w-2xl">Tareas reales de 2.º de Primaria, de 10 minutos, con sus fichas para imprimir.</p>
          </div>
          <TarjetasTareas />
          <p className="mt-6 text-center"><Link to="/materiales" className="inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Ver más materiales de nuestra aula <ArrowRight className="w-4 h-4" /></Link></p>
        </section>
      </Reveal>

      <Reveal>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-indigo-900 text-white p-7 sm:p-10 rounded-3xl flex flex-col items-start">
            <h2 className="text-2xl sm:text-3xl font-black flex items-center gap-3"><Timer aria-hidden="true" className="w-8 h-8 text-amber-300" /> Temporizador para la pizarra</h2>
            <p className="mt-3 mb-6 text-lg text-left text-indigo-100">Marca los turnos, avisa para recoger y dice a qué estación va cada equipo.</p>
            <Link to="/temporizador" className="mt-auto inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-bold bg-white text-indigo-800 hover:bg-indigo-50 transition-colors">Abrir el temporizador <ArrowRight className="w-5 h-5" /></Link>
          </section>
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-7 sm:p-10 rounded-3xl flex flex-col items-start">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3"><Printer aria-hidden="true" className="w-8 h-8 text-emerald-500" /> Guía y plantillas</h2>
            <p className="mt-3 mb-6 text-lg text-left text-slate-600 dark:text-slate-400">Seis pasos para empezar, carteles de cada estación, cuadro de rotaciones y hoja de observación.</p>
            <div className="mt-auto flex flex-wrap gap-x-6 gap-y-3">
              <a href={PDF_GUIA} download className={descarga}><Download className="w-5 h-5" /> Guía (PDF)</a>
              <a href={PDF_PLANTILLAS} download className={descarga}><Download className="w-5 h-5" /> Plantillas (PDF)</a>
            </div>
          </section>
        </div>
      </Reveal>

      {/* Novedades: solo aparece si hay fotos */}
      {ultimasFotos.length > 0 && (
        <Reveal delay={0.2}>
          <section aria-labelledby="titulo-novedades">
            <h2 id="titulo-novedades" className="text-3xl font-black text-slate-800 dark:text-white mb-8 text-center">Novedades del Aula</h2>
            <div className="max-w-3xl mx-auto">
              <div className="glass-panel p-6 rounded-3xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="flex items-center gap-2 font-extrabold text-lg text-slate-800 dark:text-white"><Camera className="w-5 h-5 text-indigo-500" /> Últimas fotos</h3>
                  <Link to="/galeria" className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Ver galería</Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {ultimasFotos.map(foto => (
                    <Link key={foto.$id} to="/galeria" className="block aspect-square rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <img loading="lazy" src={getOptimizedUrl(foto.imagenUrl, 300)} onError={(e) => { if (e.currentTarget.src !== foto.imagenUrl) e.currentTarget.src = foto.imagenUrl; }} alt={foto.titulo || 'Foto del aula'} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </Reveal>
      )}

      <Reveal>
        <section aria-labelledby="titulo-ideas" className="pt-12 border-t border-slate-200 dark:border-slate-800">
          <h2 id="titulo-ideas" className="text-3xl font-black text-slate-800 dark:text-white mb-8">En qué se basa</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {IDEAS.map(({ icono: Icono, color, titulo, texto }) => (
              <div key={titulo}>
                <h3 className="font-extrabold text-xl text-slate-800 dark:text-white flex items-center gap-3"><Icono aria-hidden="true" className={`w-6 h-6 ${color}`} /> {titulo}</h3>
                <p className="mt-2 text-left text-slate-600 dark:text-slate-400">{texto}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-left text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
            Es un proyecto del <strong className="text-slate-800 dark:text-slate-200">CEIP La Arboleda</strong> (Murcia) para Infantil y primer ciclo de Primaria. El centro participa en el programa <strong className="text-slate-800 dark:text-slate-200">Centros de Promoción del Talento</strong> de la Consejería de Educación de la Región de Murcia.{' '}
            <Link to="/metodologia" className="font-bold text-indigo-600 dark:text-indigo-400 underline">Cómo trabajamos</Link> · <Link to="/trayectoria" className="font-bold text-indigo-600 dark:text-indigo-400 underline">Quiénes somos</Link>
          </p>
        </section>
      </Reveal>
    </div>
  );
}
