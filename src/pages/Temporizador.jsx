import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Play, Timer, Trash2, Volume2, VolumeX } from 'lucide-react';
import { NOMBRES_ESTACIONES, getEstacion } from '../lib/estaciones';
import { crearSesion, crearTiempoSuelto, duracionTotal, formatoTiempo } from '../lib/rotaciones';
import { callar, prepararSonido, sonar } from '../lib/sonidos';
import { leerEnlaceTemporizador } from '../lib/enlaceTemporizador';
import { useTemporizador } from '../hooks/useTemporizador';
import Minutos from '../components/ui/Minutos';
import PantallaClase from '../components/temporizador/PantallaClase';

const CLAVE = 'temporizador:v1';
const INICIAL = { estaciones: NOMBRES_ESTACIONES, minutos: 10, recogida: 1, equipos: NOMBRES_ESTACIONES.map((_, i) => `Equipo ${i + 1}`), suelto: 10, sonido: true };
const entre = (v, min, max, defecto) => (Number.isInteger(v) && v >= min && v <= max ? v : defecto);

// Los ajustes se guardan solo en este navegador
const leerAjustes = () => {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE)) || {};
    const estaciones = NOMBRES_ESTACIONES.filter(n => g.estaciones?.includes?.(n));
    return {
      estaciones: estaciones.length >= 2 ? estaciones : INICIAL.estaciones,
      minutos: entre(g.minutos, 1, 60, 10), recogida: entre(g.recogida, 0, 5, 1), suelto: entre(g.suelto, 1, 60, 10),
      equipos: INICIAL.equipos.map((e, i) => (typeof g.equipos?.[i] === 'string' ? g.equipos[i].slice(0, 20) : e)),
      sonido: g.sonido !== false,
    };
  } catch { return INICIAL; }
};

const panel = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm p-6 sm:p-8';
const campo = 'w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none';
const botonPrincipal = 'inline-flex items-center justify-center gap-3 w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold shadow-lg transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300';

const botonSonido = 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors';

// Con un enlace preparado (el del plan para un sustituto) se abre con esos ajustes. Al cambiar de enlace se empieza de nuevo
export default function Temporizador() {
  const { hash } = useLocation();
  return <Ajustes key={hash} enlace={leerEnlaceTemporizador(hash)} enlaceRoto={/^#\d/.test(hash) && !leerEnlaceTemporizador(hash)} />;
}

function Ajustes({ enlace, enlaceRoto }) {
  const [ajustes, setAjustes] = useState(() => {
    if (!enlace) return leerAjustes();
    const { estaciones, minutos, recogida, equipos } = enlace;
    return { ...leerAjustes(), estaciones, minutos, recogida, equipos };
  });
  const { estaciones, minutos, recogida, equipos, suelto, sonido } = ajustes;
  const cambiar = (cambios) => setAjustes(prev => ({ ...prev, ...cambios }));
  // Los ajustes de un enlace no sustituyen a los que ya tuviera guardados este dispositivo
  useEffect(() => { if (!enlace) try { localStorage.setItem(CLAVE, JSON.stringify(ajustes)); } catch { /* modo privado */ } }, [ajustes]);

  const total = estaciones.length;
  // Turnos de hoy: permite repartir la sesión en dos días
  const [rango, setRango] = useState(enlace ? [enlace.desde, enlace.hasta] : [1, NOMBRES_ESTACIONES.length]);
  const hasta = Math.min(rango[1], total), desde = Math.min(rango[0], hasta);
  const alternarEstacion = (nombre) => {
    const nuevas = NOMBRES_ESTACIONES.filter(n => (n === nombre ? !estaciones.includes(n) : estaciones.includes(n)));
    cambiar({ estaciones: nuevas });
    setRango([1, nuevas.length]);
  };

  const reloj = useTemporizador(sonido);
  const [abierta, setAbierta] = useState(false);
  const fases = crearSesion({ desde, hasta, minutos, recogida });
  // La sesión en marcha conserva las estaciones con las que empezó
  const [enMarcha, setEnMarcha] = useState(null);
  const empezar = (lista) => { setEnMarcha({ estaciones, equipos: equipos.map((e, i) => e.trim() || `Equipo ${i + 1}`) }); reloj.empezar(lista); setAbierta(true); };
  const salir = () => { if (reloj.estado === 'terminado') reloj.terminar(); else reloj.pausar(); setAbierta(false); };
  const faseActual = reloj.fases[reloj.indice];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3"><Timer aria-hidden="true" className="w-8 h-8 text-indigo-600 dark:text-indigo-400" /> Temporizador</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2 text-left max-w-3xl">Proyéctalo en la pizarra: marca los turnos, avisa para recoger y muestra a qué estación va cada equipo.</p>
      </div>

      {enlace && reloj.estado !== 'pausado' && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800">
          <div className="flex-1 text-left text-emerald-900 dark:text-emerald-100">
            <p className="text-left font-bold text-lg">El temporizador ya está preparado</p>
            <p className="text-left">{total} estaciones, {minutos} min en cada una, {desde === hasta ? `turno ${desde}` : `turnos del ${desde} al ${hasta}`}. Prueba antes el sonido, al final de la página. <Link to="/temporizador" className="underline font-bold">Usar otros ajustes</Link></p>
          </div>
          <button type="button" onClick={() => empezar(fases)} className={botonPrincipal}><Play className="w-6 h-6" /> Empezar la sesión</button>
        </div>
      )}
      {enlaceRoto && <p className="p-5 rounded-2xl text-left font-bold bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200">La dirección no está completa. Revísala o elige los ajustes a mano.</p>}

      {reloj.estado === 'pausado' && !abierta && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-2xl bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-800">
          <p className="flex-1 text-left font-bold text-amber-900 dark:text-amber-200">Tienes una sesión en pausa{faseActual.turno ? `: turno ${faseActual.turno}` : ''}, quedan {formatoTiempo(Math.ceil(reloj.restante / 1000))}.</p>
          <button type="button" onClick={() => { reloj.seguir(); setAbierta(true); }} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"><Play className="w-5 h-5" /> Continuar sesión</button>
          <button type="button" onClick={reloj.terminar} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50"><Trash2 className="w-5 h-5" /> Descartar</button>
        </div>
      )}

      <section className={panel}>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">Sesión de estaciones</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-6 text-left">Los turnos se encadenan solos. Solo tienes que empezar.</p>

        <fieldset className="mb-6">
          <legend className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Estaciones de hoy</legend>
          <div className="flex flex-wrap gap-2">
            {NOMBRES_ESTACIONES.map(nombre => {
              const { icono: Icono, texto } = getEstacion(nombre);
              const puesta = estaciones.includes(nombre);
              return (
                <button key={nombre} type="button" aria-pressed={puesta} disabled={puesta && total <= 2} onClick={() => alternarEstacion(nombre)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border-2 transition-colors ${puesta ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950 text-slate-800 dark:text-white' : 'border-dashed border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400'}`}>
                  <Icono aria-hidden="true" className={`w-5 h-5 ${puesta ? texto : ''}`} /> {nombre}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <Minutos etiqueta="Tiempo en cada estación" valor={minutos} min={1} max={60} onChange={v => cambiar({ minutos: v })} />
          <Minutos etiqueta="Tiempo para recoger" valor={recogida} min={0} max={5} onChange={v => cambiar({ recogida: v })} />
          <div role="group" aria-label="Turnos de hoy">
            <p className="text-left text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Turnos de hoy</p>
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              del <select aria-label="Primer turno" value={desde} onChange={e => { const d = Number(e.target.value); setRango([d, Math.max(d, hasta)]); }} className={`${campo} !w-20`}>{estaciones.map((_, i) => <option key={i}>{i + 1}</option>)}</select>
              al <select aria-label="Último turno" value={hasta} onChange={e => { const h = Number(e.target.value); setRango([Math.min(desde, h), h]); }} className={`${campo} !w-20`}>{estaciones.map((_, i) => <option key={i}>{i + 1}</option>)}</select>
            </div>
            <p className="mt-2 text-left text-xs text-slate-600 dark:text-slate-400">¿En dos días? Hoy del 1 al 3 y el próximo del 4 al 5.</p>
          </div>
        </div>

        <fieldset className="mb-8">
          <legend className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Nombres de los equipos</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {estaciones.map((_, i) => (
              <input key={i} type="text" maxLength={20} aria-label={`Nombre del equipo ${i + 1}`} value={equipos[i]} placeholder={`Equipo ${i + 1}`} onChange={e => cambiar({ equipos: equipos.map((x, j) => (j === i ? e.target.value : x)) })} className={campo} />
            ))}
          </div>
          <p className="mt-2 text-left text-xs text-slate-600 dark:text-slate-400">{enlace ? 'Vienen del enlace. No cambian los que tuvieras guardados.' : 'Se guardan solo en este dispositivo.'}</p>
        </fieldset>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <button type="button" onClick={() => empezar(fases)} className={botonPrincipal}><Play className="w-6 h-6" /> Empezar la sesión</button>
          <p className="text-left font-semibold text-slate-600 dark:text-slate-400">{hasta - desde + 1} {hasta === desde ? 'turno' : 'turnos'} · {duracionTotal(fases)} minutos en total</p>
        </div>
      </section>

      <section className={panel}>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">Tiempo suelto</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-6 text-left">Para explicar las tareas, repasar o cualquier otra actividad.</p>
        <div className="flex flex-col sm:flex-row sm:items-end gap-6">
          <Minutos etiqueta="Duración" valor={suelto} min={1} max={60} onChange={v => cambiar({ suelto: v })} />
          <button type="button" onClick={() => empezar(crearTiempoSuelto(suelto))} className={botonPrincipal}><Play className="w-6 h-6" /> Empezar</button>
        </div>
      </section>

      <section className={panel}>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">Probar el sonido</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-5 text-left">Sube el volumen del ordenador y de la pizarra, y escúchalo desde el fondo del aula.</p>
        <div className="flex flex-wrap gap-3">
          {[['empezar', 'Empieza el turno'], ['aviso', 'Queda 1 minuto'], ['recoger', 'A recoger'], ['final', 'Fin de la sesión']].map(([nombre, texto]) => (
            <button key={nombre} type="button" onClick={() => { prepararSonido(); sonar(nombre); }} className={botonSonido}><Volume2 aria-hidden="true" className="w-5 h-5" /> {texto}</button>
          ))}
          <button type="button" onClick={callar} className={botonSonido}><VolumeX aria-hidden="true" className="w-5 h-5" /> Parar</button>
        </div>
        {!sonido && <p className="mt-4 text-left font-bold text-amber-800 dark:text-amber-300">El sonido está quitado para las sesiones. <button type="button" onClick={() => cambiar({ sonido: true })} className="underline">Activarlo</button></p>}
      </section>

      {/* Fuera de la página, para que ocupe toda la pantalla y nada la recorte */}
      {abierta && enMarcha && reloj.estado !== 'parado' && createPortal(
        <PantallaClase reloj={reloj} {...enMarcha} sonido={sonido} setSonido={v => cambiar({ sonido: v })} onSalir={salir} />, document.body)}
    </div>
  );
}
