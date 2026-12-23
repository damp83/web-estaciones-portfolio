import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, X, Maximize, Plus, ArrowRight, PartyPopper } from 'lucide-react';
import { getEstacion } from '../../lib/estaciones';
import { equipoEnEstacion, formatoTiempo } from '../../lib/rotaciones';

const Boton = ({ children, etiqueta, color = 'bg-white/10 hover:bg-white/20', className = 'px-3', ...props }) => (
  <button type="button" aria-label={etiqueta} title={etiqueta} className={`inline-flex items-center justify-center gap-2 whitespace-nowrap min-w-[3rem] min-h-[3rem] rounded-2xl font-bold text-white border border-white/20 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400 ${color} ${className}`} {...props}>{children}</button>
);

const Hora = () => {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setAhora(new Date()), 1000); return () => clearInterval(i); }, []);
  return <span className="text-xl sm:text-3xl font-black tabular-nums">{ahora.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span>;
};

// Qué equipo está en cada estación, en grande para que se lea desde el fondo del aula
const Cuadro = ({ estaciones, equipos, turno }) => (
  <ul className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full max-w-[110rem]">
    {estaciones.map((nombre, i) => {
      const { icono: Icono, texto, punto } = getEstacion(nombre);
      return (
        <li key={nombre} className="flex-1 min-w-0 flex sm:flex-col items-center sm:justify-center gap-3 sm:gap-2 p-2.5 sm:p-4 rounded-2xl bg-slate-900 border border-slate-700 relative overflow-hidden text-left sm:text-center">
          <span aria-hidden="true" className={`absolute left-0 top-0 w-2 h-full sm:w-full sm:h-2 ${punto}`}></span>
          <Icono aria-hidden="true" className={`w-6 h-6 sm:w-[3vw] sm:h-[3vw] shrink-0 ml-1 sm:ml-0 sm:mt-1 ${texto}`} />
          <span className={`flex-1 sm:flex-none text-base sm:text-[clamp(0.8rem,1.35vw,1.8rem)] font-bold leading-tight ${texto}`}>{nombre}</span>
          <span className="text-lg sm:text-[clamp(1rem,2vw,2.75rem)] font-black leading-tight text-white break-words max-w-[50%] sm:max-w-full">{equipos[equipoEnEstacion(i, turno, estaciones.length)]}</span>
        </li>
      );
    })}
  </ul>
);

export default function PantallaClase({ reloj, estaciones, equipos, sonido, setSonido, onSalir }) {
  const caja = useRef(null);
  const [completa, setCompleta] = useState(false);
  const { fases, indice, estado } = reloj;
  const fase = fases[indice];
  const segundos = Math.ceil(reloj.restante / 1000);
  const terminado = estado === 'terminado';
  const recogida = !terminado && fase.tipo === 'recogida';
  const ultimoMinuto = !terminado && !recogida && fase.segundos > 60 && segundos <= 60;
  const siguienteTurno = fases.slice(indice + 1).find(f => f.tipo === 'estacion');
  const turnos = [...new Set(fases.map(f => f.turno))];
  const turnoVisible = fase.tipo === 'estacion' ? fase.turno : recogida ? siguienteTurno?.turno : undefined;

  const pantallaCompleta = () => { caja.current?.requestFullscreen?.().catch(() => {}); };

  // Pantalla completa al abrir. Con Esc se deja la pantalla completa, pero la sesión sigue.
  useEffect(() => {
    const anterior = document.activeElement;
    caja.current?.focus();
    pantallaCompleta();
    const alCambiar = () => setCompleta(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', alCambiar);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('fullscreenchange', alCambiar);
      document.body.style.overflow = '';
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      anterior?.focus?.();
    };
  }, []);

  const alternar = () => (estado === 'corriendo' ? reloj.pausar() : reloj.seguir());

  const alPulsar = (e) => {
    if (e.key === 'Tab') { // el foco no sale de la pantalla de clase
      const botones = [...caja.current.querySelectorAll('button')].filter(b => b.offsetWidth);
      const primero = botones[0], ultimo = botones[botones.length - 1];
      if (e.shiftKey && [primero, caja.current].includes(document.activeElement)) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
      return;
    }
    if (terminado || e.repeat) return;
    if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); alternar(); }
    else if (e.key === 'ArrowRight') reloj.siguiente();
    else if (e.key === 'ArrowLeft') reloj.anterior();
  };

  const titulo = terminado ? '¡Hemos terminado!'
    : recogida ? '¡A recoger!'
    : fase.tipo === 'suelto' ? 'Tiempo de trabajo'
    : `Turno ${fase.turno}`;
  const color = recogida ? 'text-amber-300' : ultimoMinuto ? 'text-orange-300' : 'text-white';
  const mensaje = estado === 'pausado' ? 'En pausa'
    : ultimoMinuto ? 'Queda 1 minuto'
    : recogida && !siguienteTurno ? 'Último turno: dejadlo todo listo'
    : '';

  return (
    <div ref={caja} role="dialog" aria-modal="true" aria-label="Temporizador de la clase" tabIndex={-1} onKeyDown={alPulsar}
      className={`dark fixed inset-0 z-[200] flex flex-col overflow-y-auto font-sans text-white focus:outline-none transition-colors duration-700 ${recogida ? 'bg-[#3b2503]' : 'bg-slate-950'}`}>
      <div className="flex items-center justify-between gap-3 p-3 sm:p-6">
        <Hora />
        {turnos.length > 1 && (
          <ol aria-label="Turnos de la sesión" className="flex gap-1 sm:gap-3">
            {turnos.map(t => {
              const hecho = terminado || t < fase.turno, ahora = !terminado && t === fase.turno;
              return <li key={t} aria-current={ahora ? 'step' : undefined} className={`w-7 h-7 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-sm sm:text-xl font-black border-2 ${ahora ? 'bg-white text-slate-950 border-white' : hecho ? 'bg-emerald-700 border-emerald-700 text-white' : 'border-slate-500 text-slate-300'}`}>{t}</li>;
            })}
          </ol>
        )}
        <div className="flex gap-2">
          <Boton etiqueta={sonido ? 'Silenciar' : 'Activar sonido'} onClick={() => setSonido(!sonido)}>{sonido ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}</Boton>
          {!completa && document.fullscreenEnabled && <span className="hidden sm:block"><Boton etiqueta="Pantalla completa" onClick={pantallaCompleta}><Maximize className="w-6 h-6" /></Boton></span>}
          <Boton etiqueta="Salir" onClick={onSalir}><X className="w-6 h-6" /></Boton>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-3 sm:gap-[2vh] px-3 sm:px-8 text-center">
        <h2 aria-live="polite" className={`text-3xl sm:text-[min(5vw,9vh)] font-black leading-none ${color}`}>{titulo}</h2>
        {terminado ? (
          <>
            <PartyPopper aria-hidden="true" className="w-24 h-24 sm:w-40 sm:h-40 my-6 text-amber-300" />
            <Boton etiqueta="Volver" onClick={onSalir} className="px-8 text-xl">Volver</Boton>
          </>
        ) : (
          <>
            <div role="timer" className={`font-heading font-black leading-[0.9] tabular-nums text-[27vw] sm:text-[min(24vw,38vh)] ${color} ${estado === 'pausado' ? 'opacity-60' : ''}`}>{formatoTiempo(segundos)}</div>
            <p className="min-h-[2rem] text-center text-lg sm:text-[min(2.4vw,4.5vh)] sm:leading-tight font-bold text-slate-200">
              {mensaje || (recogida && <span className="inline-flex items-center gap-2">Después vais a <ArrowRight aria-hidden="true" className="w-6 h-6 sm:w-8 sm:h-8" /></span>)}
            </p>
            {turnoVisible && <Cuadro estaciones={estaciones} equipos={equipos} turno={turnoVisible} />}
          </>
        )}
      </div>

      {!terminado && (
        <div className="flex items-center justify-center gap-2 sm:gap-4 p-4">
          <Boton etiqueta="Volver atrás" onClick={reloj.anterior}><SkipBack className="w-6 h-6" /></Boton>
          <Boton etiqueta={estado === 'corriendo' ? 'Pausar' : 'Continuar'} onClick={alternar} color="bg-indigo-600 hover:bg-indigo-700" className="px-6 sm:px-10 text-lg">
            {estado === 'corriendo' ? <><Pause className="w-6 h-6" /> Pausar</> : <><Play className="w-6 h-6" /> Continuar</>}
          </Boton>
          <Boton etiqueta="Siguiente" onClick={reloj.siguiente}><SkipForward className="w-6 h-6" /></Boton>
          <Boton etiqueta="Añadir 1 min" onClick={reloj.masMinuto}><Plus className="w-5 h-5" /> 1 min</Boton>
        </div>
      )}
    </div>
  );
}
