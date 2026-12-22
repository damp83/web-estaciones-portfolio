import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const ENLACES = [
  ['/metodologia', 'Método'],
  ['/llevatelo', 'Llévatelo a tu aula'],
  ['/materiales', 'Materiales'],
  ['/calendario', 'Calendario'],
  ['/familias', 'Familias'],
  ['/galeria', 'Galería'],
];

export default function Footer() {
  return (
    <footer className="bg-slate-200/50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 mt-12 py-10 relative z-40 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-5 text-sm text-slate-600 dark:text-slate-400 text-center">
        <nav aria-label="Enlaces rápidos" className="flex flex-wrap justify-center gap-x-6 gap-y-2 font-bold">
          {ENLACES.map(([to, texto]) => (
            <Link key={to} to={to} className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">{texto}</Link>
          ))}
        </nav>
        <p className="text-center flex items-start sm:items-center gap-2 max-w-2xl text-xs sm:text-sm">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0 text-emerald-600 dark:text-emerald-400" />
          <span>Por respeto a la privacidad del alumnado, no descargues ni compartas las fotos del aula fuera de esta web.</span>
        </p>
        <div className="space-y-1">
          <p className="text-center font-bold text-slate-700 dark:text-slate-300 text-base">CEIP La Arboleda (Murcia)</p>
          <p className="text-center">&copy; {new Date().getFullYear()} Web creada por Diego Alberto Moya Puerta. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
