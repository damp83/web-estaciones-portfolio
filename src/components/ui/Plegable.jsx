import React from 'react';
import { ChevronDown } from 'lucide-react';

// Apartado que se abre al tocar el título. Usa <details>: funciona con teclado y lectores de pantalla
export default function Plegable({ titulo, resumen, icono, className = '', claseTitulo = '', children }) {
  return (
    <details className={`group rounded-3xl shadow-sm ${className}`}>
      <summary className="flex items-center gap-4 p-6 sm:p-8 rounded-3xl cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        {icono}
        <div className="flex-1 min-w-0">
          <h2 className={`text-xl sm:text-2xl font-extrabold ${claseTitulo}`}>{titulo}</h2>
          <span className="block mt-1 text-left">{resumen}</span>
        </div>
        <ChevronDown aria-hidden="true" className="w-7 h-7 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-6 sm:px-8 pb-8">{children}</div>
    </details>
  );
}
