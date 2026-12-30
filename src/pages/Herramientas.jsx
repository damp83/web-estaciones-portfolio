import React from 'react';
import TarjetasHerramientas from '../components/ui/TarjetasHerramientas';

export default function Herramientas() {
  return (
    <div>
      <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">Herramientas</h1>
      <p className="mt-3 mb-8 text-left text-lg text-slate-600 dark:text-slate-400 max-w-2xl">Para preparar las estaciones y llevarlas en clase. No hace falta registrarse: lo que escribes se guarda en este dispositivo.</p>
      <TarjetasHerramientas nivel="h2" />
    </div>
  );
}
