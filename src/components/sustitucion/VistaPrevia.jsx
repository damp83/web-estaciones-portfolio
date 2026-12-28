import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ZoomIn, ZoomOut } from 'lucide-react';
import HojaPlan from './HojaPlan';

const MM = 96 / 25.4, ANCHO_A4 = 210 * MM, ALTO_A4 = 297 * MM;

// Las hojas tal como se van a imprimir, reducidas al ancho disponible. Incluye también la copia que sale al imprimir
export default function VistaPrevia({ hoja, className = '' }) {
  const marco = useRef(null), papel = useRef(null);
  const [medida, setMedida] = useState({ ancho: 0, alto: 0, largas: false });
  const [ampliada, setAmpliada] = useState(false);
  useEffect(() => {
    const medir = () => marco.current && papel.current && setMedida({ // al salir de la página ya no existen
      ancho: marco.current.clientWidth, alto: papel.current.offsetHeight,
      largas: [...papel.current.querySelectorAll('.hoja')].some(h => h.offsetHeight > ALTO_A4 + 2),
    });
    const obs = new ResizeObserver(medir);
    obs.observe(marco.current); obs.observe(papel.current);
    return () => obs.disconnect();
  }, []);

  // Al imprimir desde esta página sale solo el plan
  useEffect(() => {
    document.body.classList.add('imprimir-aparte');
    return () => document.body.classList.remove('imprimir-aparte');
  }, []);

  const ajustada = Math.min(1, medida.ancho / ANCHO_A4);
  const escala = ampliada ? 1 : ajustada;
  return (
    <div className={`flex flex-col min-h-0 ${className}`}>
      <div className="flex items-center justify-between gap-3 mb-3 min-h-10">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Así saldrá</h2>
        {ajustada < 0.95 && <button type="button" onClick={() => setAmpliada(!ampliada)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">{ampliada ? <ZoomOut aria-hidden="true" className="w-5 h-5" /> : <ZoomIn aria-hidden="true" className="w-5 h-5" />} {ampliada ? 'Ver entera' : 'Ampliar'}</button>}
      </div>
      <p role="status" className="empty:hidden mb-3 text-left text-sm font-bold text-amber-800 dark:text-amber-300">{medida.largas && 'Hay mucho texto: ocupará más de dos hojas.'}</p>
      <div ref={marco} role="region" aria-label="Vista previa del plan" tabIndex={0} className="vista-previa flex-1 min-h-0 overflow-auto overscroll-x-contain rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
        <div style={{ width: ANCHO_A4 * escala, height: medida.alto * escala, overflow: 'hidden' }}>
          <div ref={papel} style={{ width: ANCHO_A4, transform: `scale(${escala})`, transformOrigin: '0 0' }}><HojaPlan {...hoja} /></div>
        </div>
      </div>
      {createPortal(<div className="solo-imprimir"><HojaPlan {...hoja} /></div>, document.body)}
    </div>
  );
}
