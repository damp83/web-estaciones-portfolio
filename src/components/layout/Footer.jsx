import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, ShieldCheck } from 'lucide-react';
import { useEnlaces } from '../../hooks/useEnlaces';
import { CREADOR_WEB, INICIADORES } from '../../lib/equipo';
import { CORREO_CONTACTO, URL_LICENCIA } from '../../lib/sitio';

const ENLACES = [
  { to: '/metodologia', label: 'Método' },
  { to: '/llevatelo', label: 'Llévatelo a tu aula' },
  { to: '/materiales', label: 'Materiales' },
  { to: '/herramientas', label: 'Herramientas' },
  { to: '/planificador', label: 'Planificador semanal' },
  { to: '/temporizador', label: 'Temporizador' },
  { to: '/galeria', label: 'Galería' },
  { to: '/trayectoria', label: 'Quiénes somos' },
  { to: '/privacidad', label: 'Privacidad' },
];

export default function Footer() {
  const enlaces = useEnlaces(ENLACES);
  return (
    <footer className="bg-slate-200/50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 mt-12 py-10 relative z-40 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-5 text-sm text-slate-600 dark:text-slate-400 text-center">
        <nav aria-label="Enlaces rápidos" className="flex flex-wrap justify-center gap-x-6 gap-y-2 font-bold">
          {enlaces.map(({ to, label }) => (
            <Link key={to} to={to} className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">{label}</Link>
          ))}
        </nav>
        <a href={`mailto:${CORREO_CONTACTO}`} className="inline-flex items-center gap-2 font-bold text-indigo-700 dark:text-indigo-400 hover:underline"><Mail className="w-4 h-4" /> {CORREO_CONTACTO}</a>
        <p className="text-center flex items-start sm:items-center gap-2 max-w-2xl text-xs sm:text-sm">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0 text-emerald-600 dark:text-emerald-400" />
          <span>Por respeto a la privacidad del alumnado, no descargues ni compartas las fotos del aula.</span>
        </p>
        <div className="space-y-1">
          <p className="text-center font-bold text-slate-700 dark:text-slate-300 text-base">CEIP La Arboleda (Murcia)</p>
          <p className="text-center">Proyecto iniciado por {INICIADORES}. Web creada por {CREADOR_WEB}.</p>
          <p className="text-center">La guía, las plantillas y las tareas de «Llévatelo a tu aula» son de {CREADOR_WEB} y se pueden usar y adaptar con <a href={URL_LICENCIA} target="_blank" rel="noopener noreferrer" className="underline hover:text-indigo-600 dark:hover:text-indigo-400">licencia CC BY-NC-SA 4.0</a>.</p>
        </div>
      </div>
    </footer>
  );
}
