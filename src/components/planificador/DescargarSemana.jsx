import React, { useEffect, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { estacionDeEquipo } from '../../lib/sustitucion';
import { fechaLarga } from '../../lib/semanas';

const casilla = 'w-5 h-5 shrink-0 mt-0.5 accent-indigo-600';

// Descarga el ZIP de la semana y cuenta qué ha quedado fuera
export default function DescargarSemana({ semana, estaciones, lista, equipos, sesiones, listo }) {
  const [repetir, setRepetir] = useState(true);
  const [dobleCara, setDobleCara] = useState(false);
  const [estado, setEstado] = useState(null); // { avance } | { paginas, avisos } | { error }
  // Si se cambia algo, el resultado de la descarga anterior ya no vale
  useEffect(() => setEstado(e => (e?.avance ? e : null)), [semana, repetir, dobleCara]);
  const { plan } = semana;
  const nada = !lista.some(e => e.papeles.some(p => p.copias > 0));

  const descargar = async () => {
    setEstado({ avance: 'Preparando…' });
    try {
      const { prepararDescarga, MOTIVOS } = await import('../../lib/descargaSemana');
      const nombres = estaciones.map(e => e.nombre);
      const r = await prepararDescarga({
        titulo: ['Estaciones', plan.grupo.trim(), plan.fecha].filter(Boolean).join(' '),
        sesiones: sesiones.map(s => `${s.nombre}: ${fechaLarga(s.fecha) || 'sin fecha'}${sesiones.length > 1 ? `, turnos ${s.desde} a ${s.hasta}` : ''}`),
        turnos: equipos.map((e, g) => `${e}: ${nombres.map((_, t) => `${t + 1}. ${nombres[estacionDeEquipo(g, t + 1, nombres.length)]}`).join('   ')}`),
        lista, repetir, dobleCara,
        alAvanzar: (n, total) => setEstado({ avance: `Descargando los archivos: ${n} de ${total}` }),
      });
      const enlace = Object.assign(document.createElement('a'), { href: URL.createObjectURL(r.blob), download: r.nombre });
      document.body.append(enlace); enlace.click(); enlace.remove();
      setTimeout(() => URL.revokeObjectURL(enlace.href), 60000);
      setEstado({ paginas: r.paginas, avisos: r.avisos.map(a => ({ ...a, motivo: MOTIVOS[a.motivo] })) });
    } catch (e) {
      console.error('No se pudo preparar la descarga:', e);
      setEstado({ error: true });
    }
  };

  return (
    <div>
      <div className="space-y-3 mb-5 text-left text-slate-700 dark:text-slate-300">
        <label className="flex gap-3"><input type="checkbox" checked={repetir} onChange={e => setRepetir(e.target.checked)} className={casilla} /><span><strong>Repetir cada ficha según sus copias.</strong> Así imprimes el PDF una sola vez. Quítalo si vas a hacer fotocopias.</span></label>
        <label className="flex gap-3"><input type="checkbox" checked={dobleCara} onChange={e => setDobleCara(e.target.checked)} className={casilla} /><span><strong>Voy a imprimir a doble cara.</strong> Cada ficha empezará en una hoja nueva.</span></label>
      </div>
      <button type="button" onClick={descargar} disabled={!!estado?.avance || !listo || nada} className="inline-flex items-center justify-center gap-3 w-full sm:w-auto px-6 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-600 text-white text-lg font-bold shadow-lg transition-colors">
        {estado?.avance ? <Loader2 aria-hidden="true" className="w-6 h-6 animate-spin" /> : <Download aria-hidden="true" className="w-6 h-6" />} Descargar todo (ZIP)
      </button>
      <div role="status" className="mt-4 text-left text-slate-700 dark:text-slate-300">
        {!listo ? 'Cargando los documentos subidos…' : nada ? 'No hay nada que descargar: elige tareas de la web o documentos subidos.' : estado?.avance}
        {estado?.paginas && <p className="text-left font-bold text-emerald-800 dark:text-emerald-300">Descargado. «Para imprimir.pdf» tiene {estado.paginas} páginas.</p>}
        {estado?.error && <p className="text-left font-bold text-red-700 dark:text-red-300">No se ha podido preparar la descarga. Comprueba la conexión y vuelve a intentarlo.</p>}
        {estado?.avisos?.length > 0 && (
          <div className="mt-3 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200">
            <p className="text-left font-bold">Esto no está en «Para imprimir.pdf»:</p>
            <ul className="mt-2 space-y-1 list-disc pl-5">{estado.avisos.map(a => <li key={a.url + a.titulo}><a href={a.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">{a.titulo}</a> ({a.estacion}): {a.motivo}.</li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}
