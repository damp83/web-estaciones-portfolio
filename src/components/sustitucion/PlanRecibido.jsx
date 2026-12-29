import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Pencil, Printer, Timer } from 'lucide-react';
import { useHojaPlan } from '../../hooks/useHojaPlan';
import { rutaTemporizador } from '../../lib/enlaceTemporizador';
import VistaPrevia from './VistaPrevia';
import HojaPlan from './HojaPlan';

const secundario = 'inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors';

// Lo que ve quien abre el enlace de un plan. No toca el plan que tenga guardado en su dispositivo salvo que lo pida
export default function PlanRecibido({ plan, onCopiar }) {
  const navigate = useNavigate();
  const { hoja, aviso } = useHojaPlan(plan);
  const copiar = () => {
    if (!window.confirm('Se copiará en este dispositivo para que puedas cambiarlo. Si ya tenías un plan escrito aquí, se sustituirá. ¿Continuar?')) return;
    onCopiar(plan);
    navigate('/sustitucion', { replace: true });
  };
  return (
    <div className="space-y-8 max-w-4xl w-full mx-auto">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Te han dejado un plan de estaciones</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 mt-3 text-left">Imprime las dos hojas y abre el temporizador en la pizarra. Con eso puedes dar la sesión.</p>
      </div>
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4">
        <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg transition-colors"><Printer aria-hidden="true" className="w-6 h-6" /> Imprimir o guardar en PDF</button>
        <Link to={rutaTemporizador({ ...plan, ...hoja, estaciones: hoja.estaciones.map(e => e.nombre) })} className={secundario}><Timer aria-hidden="true" className="w-6 h-6" /> Abrir el temporizador preparado</Link>
        <button type="button" onClick={copiar} className={secundario}><Pencil aria-hidden="true" className="w-5 h-5" /> Hacer una copia y cambiarla</button>
      </div>
      <p role="status" className="empty:hidden text-left font-bold text-amber-800 dark:text-amber-300">{aviso}</p>
      <VistaPrevia><HojaPlan {...hoja} /></VistaPrevia>
    </div>
  );
}
