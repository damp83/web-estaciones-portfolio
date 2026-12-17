import React, { useState } from 'react';
import { X, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Edit, Trash2, List, LayoutGrid } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData, porFecha } from '../context/DataContext';
import { COL_EVENTOS } from '../lib/appwrite';
import { useColeccion } from '../hooks/useColeccion';
import { FormularioAdmin, Campo, BotonNuevo, inputClass } from '../components/admin/Admin';
import { SkeletonCalendario } from '../components/ui/Skeletons';

const TIPOS = ['Examen', 'Excursión', 'Reunión', 'Festivo', 'Otro'];

const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
// 'AAAA-MM-DD' -> Date en hora local (new Date('AAAA-MM-DD') usaría UTC)
const aFecha = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const nombreMes = (aaaaMm) => mayuscula(new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(aFecha(aaaaMm)));
const fechaLarga = (iso) => mayuscula(new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(aFecha(iso)));

function FilaEvento({ ev, pasado, esHoy, onClick, estilo }) {
  const fecha = aFecha(ev.fecha);
  return (
    <button type="button" onClick={onClick}
      className={`w-full flex items-center gap-4 p-3 sm:p-4 rounded-2xl border text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${esHoy ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/30' : 'border-slate-200 dark:border-slate-800'} ${pasado ? 'opacity-60' : ''}`}>
      <div className="shrink-0 w-14 text-center rounded-xl bg-slate-100 dark:bg-slate-800 py-1.5">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{new Intl.DateTimeFormat('es-ES', { weekday: 'short' }).format(fecha).replace('.', '')}</div>
        <div className="text-2xl font-black text-slate-800 dark:text-white leading-none">{fecha.getDate()}</div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${estilo}`}>{ev.tipo}</span>
          {esHoy && <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400">Hoy</span>}
        </div>
        <span className="block mt-1 font-bold text-slate-800 dark:text-white truncate">{ev.titulo}</span>
        {ev.descripcion && <span className="block text-sm text-slate-500 dark:text-slate-400 truncate">{ev.descripcion}</span>}
      </div>
      <ChevronRight className="w-5 h-5 shrink-0 text-slate-400" />
    </button>
  );
}

export default function Calendario() {
  const { isAdmin } = useAuth();
  const { eventos, setEventos, isLoading } = useData();
  const col = useColeccion({
    coleccion: COL_EVENTOS,
    setItems: setEventos,
    vacio: { titulo: '', descripcion: '', fecha: '', tipo: 'Reunión' },
    ordenar: porFecha,
    textos: {
      guardado: 'Evento guardado correctamente',
      eliminado: 'Evento eliminado',
      confirmar: '¿Estás seguro de que quieres eliminar este evento?',
      error: 'Error al guardar evento',
    },
  });

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewEvento, setViewEvento] = useState(null);
  // En el móvil se empieza por la lista: las celdas del mes son demasiado pequeñas para leer
  const [vista, setVista] = useState(() => (typeof window !== 'undefined' && window.matchMedia?.('(max-width: 639px)').matches ? 'lista' : 'mes'));
  const [mostrarPasados, setMostrarPasados] = useState(false);
  const [diaSeleccionado, setDiaSeleccionado] = useState(null);

  const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const firstDayOfMonth = (y, m) => {
    let d = new Date(y, m, 1).getDay();
    return d === 0 ? 6 : d - 1; 
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const totalDays = daysInMonth(year, month);
  const startOffset = firstDayOfMonth(year, month);
  const monthName = mayuscula(new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(currentMonth));

  // Fecha de hoy en hora local (toISOString usa UTC y falla de madrugada en España)
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const prevMonth = () => { setCurrentMonth(new Date(year, month - 1, 1)); setDiaSeleccionado(null); };
  const nextMonth = () => { setCurrentMonth(new Date(year, month + 1, 1)); setDiaSeleccionado(null); };

  // Vista de lista: próximos eventos (o todos) en orden cronológico, agrupados por mes
  const ordenados = [...eventos].filter(e => e.fecha).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const hayPasados = ordenados.some(e => e.fecha < todayStr);
  const gruposLista = Object.entries(
    (mostrarPasados ? ordenados : ordenados.filter(e => e.fecha >= todayStr))
      .reduce((acc, ev) => { (acc[ev.fecha.slice(0, 7)] ||= []).push(ev); return acc; }, {})
  );
  const eventosDia = diaSeleccionado ? ordenados.filter(e => e.fecha === diaSeleccionado) : [];

  const getTipoStyles = (tipo) => {
    switch(tipo) {
      case 'Examen':    return 'bg-red-500 text-white';
      case 'Excursión': return 'bg-emerald-500 text-white';
      case 'Reunión':  return 'bg-indigo-600 text-white';
      case 'Festivo':   return 'bg-amber-500 text-slate-900';
      default:          return 'bg-slate-500 text-white';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Calendario de Aula</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Próximos eventos, exámenes y actividades.</p>
        </div>
        {isAdmin && <BotonNuevo onClick={col.abrirNuevo}>Nuevo Evento</BotonNuevo>}
      </div>

      {isAdmin && col.showForm && (
        <FormularioAdmin col={col} grid titulo={col.editando ? 'Editar Evento' : 'Añadir Evento'} textoGuardar={col.editando ? 'Actualizar Evento' : 'Guardar Evento'}>
          <Campo label="Título">
            <input type="text" required value={col.formData.titulo} onChange={e => col.setCampo('titulo', e.target.value)} className={inputClass} />
          </Campo>
          <Campo label="Tipo de evento">
            <select value={col.formData.tipo} onChange={e => col.setCampo('tipo', e.target.value)} className={inputClass}>
              {TIPOS.map(t => <option key={t}>{t}</option>)}
            </select>
          </Campo>
          <Campo label="Fecha">
            <input type="date" required value={col.formData.fecha} onChange={e => col.setCampo('fecha', e.target.value)} className={inputClass} />
          </Campo>
          <Campo label="Descripción (opcional)">
            <input type="text" value={col.formData.descripcion} onChange={e => col.setCampo('descripcion', e.target.value)} className={inputClass} />
          </Campo>
        </FormularioAdmin>
      )}

      {isLoading ? (
        <SkeletonCalendario />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 sm:p-8 transition-colors">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
            <div role="group" aria-label="Vista del calendario" className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {[['lista', 'Lista', List], ['mes', 'Mes', LayoutGrid]].map(([valor, texto, Icono]) => (
                <button key={valor} type="button" onClick={() => setVista(valor)} aria-pressed={vista === valor}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${vista === valor ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
                  <Icono className="w-4 h-4" /> {texto}
                </button>
              ))}
            </div>
            {vista === 'mes' && (
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white mr-2">{monthName}</h3>
                <button type="button" onClick={prevMonth} aria-label="Mes anterior" className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"><ChevronLeft className="w-5 h-5" /></button>
                <button type="button" onClick={nextMonth} aria-label="Mes siguiente" className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"><ChevronRight className="w-5 h-5" /></button>
              </div>
            )}
          </div>

          {vista === 'lista' ? (
            <div>
              {gruposLista.length === 0 ? (
                <p className="text-center text-slate-500 dark:text-slate-400 py-10">{mostrarPasados ? 'Todavía no hay eventos.' : 'No hay próximos eventos.'}</p>
              ) : (
                <div className="space-y-8">
                  {gruposLista.map(([mes, evs]) => (
                    <section key={mes}>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">{nombreMes(mes)}</h3>
                      <ul className="space-y-3">
                        {evs.map(ev => <li key={ev.$id}><FilaEvento ev={ev} pasado={ev.fecha < todayStr} esHoy={ev.fecha === todayStr} onClick={() => setViewEvento(ev)} estilo={getTipoStyles(ev.tipo)} /></li>)}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
              {hayPasados && (
                <div className="text-center mt-8">
                  <button type="button" onClick={() => setMostrarPasados(v => !v)} className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                    {mostrarPasados ? 'Ocultar eventos pasados' : 'Ver también eventos pasados'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-t-xl overflow-hidden font-bold text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => <div key={d} className="bg-slate-50 dark:bg-slate-950 py-3">{d}</div>)}
              </div>

              <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-slate-800 border-x border-b border-slate-200 dark:border-slate-800 rounded-b-xl overflow-hidden">
                {Array.from({ length: startOffset }).map((_, i) => (
                  <div key={`empty-${i}`} className="bg-slate-50 dark:bg-slate-950 min-h-[64px] sm:min-h-[140px]"></div>
                ))}
                {Array.from({ length: totalDays }).map((_, i) => {
                  const d = i + 1;
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                  const dayEvents = eventos.filter(e => e.fecha === dateStr);
                  const isToday = todayStr === dateStr;
                  const seleccionado = diaSeleccionado === dateStr;

                  return (
                    <div key={d}
                      onClick={dayEvents.length ? () => setDiaSeleccionado(seleccionado ? null : dateStr) : undefined}
                      className={`min-h-[64px] sm:min-h-[140px] p-1.5 sm:p-3 relative transition-colors ${seleccionado ? 'bg-indigo-50 dark:bg-indigo-950/40' : 'bg-white dark:bg-slate-900'} ${dayEvents.length ? 'cursor-pointer sm:cursor-default' : ''} ${isToday ? 'ring-2 ring-indigo-500 ring-inset' : ''}`}>
                      <span className={`text-sm font-bold ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}>{d}</span>
                      {/* Móvil: puntos de color; al tocar el día se listan sus eventos debajo */}
                      {dayEvents.length > 0 && (
                        <button type="button" className="sm:hidden mt-1 flex flex-wrap gap-1" aria-label={`${dayEvents.length} evento(s) el día ${d}`}>
                          {dayEvents.map(ev => <span key={ev.$id} className={`w-2 h-2 rounded-full ${getTipoStyles(ev.tipo)}`}></span>)}
                        </button>
                      )}
                      <div className="hidden sm:block mt-2 space-y-1">
                        {dayEvents.map(ev => (
                          <div key={ev.$id} onClick={(e) => { e.stopPropagation(); setViewEvento(ev); }} className={`text-xs p-1.5 rounded-lg font-bold cursor-pointer ${getTipoStyles(ev.tipo)} hover:scale-105 transition-all truncate shadow-sm relative group`}>
                            {ev.titulo}
                            {isAdmin && (
                              <button onClick={(e) => { e.stopPropagation(); col.eliminar(ev); }} className="absolute -top-1 -right-1 bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 rounded-full shadow-md p-1 opacity-0 group-hover:opacity-100 transition-opacity border border-slate-200 dark:border-slate-700"><X className="w-3 h-3" /></button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {Array.from({ length: (7 - ((startOffset + totalDays) % 7)) % 7 }).map((_, i) => (
                  <div key={`end-${i}`} className="bg-slate-50 dark:bg-slate-950 min-h-[64px] sm:min-h-[140px]"></div>
                ))}
              </div>

              {eventosDia.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">{fechaLarga(diaSeleccionado)}</h3>
                  <ul className="space-y-3">
                    {eventosDia.map(ev => <li key={ev.$id}><FilaEvento ev={ev} pasado={ev.fecha < todayStr} esHoy={ev.fecha === todayStr} onClick={() => setViewEvento(ev)} estilo={getTipoStyles(ev.tipo)} /></li>)}
                  </ul>
                </div>
              )}
            </>
          )}

          <div className="mt-8 flex flex-wrap gap-2 sm:gap-4">
             {TIPOS.map(type => (
               <div key={type} className="flex items-center gap-2 py-1.5 px-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg transition-colors">
                 <div className={`w-3 h-3 rounded-full ${getTipoStyles(type)} shadow-sm`}></div>
                 <span className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 tracking-wide uppercase">{type}</span>
               </div>
             ))}
          </div>

          {viewEvento && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md p-8 relative animate-in zoom-in-95 border border-slate-100 dark:border-slate-800">
                <button onClick={() => setViewEvento(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-full p-1"><X className="w-6 h-6" /></button>
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg ${getTipoStyles(viewEvento.tipo)}`}>
                  <CalendarIcon className="w-7 h-7 text-white" />
                </div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-sm font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">{viewEvento.fecha.split('-').reverse().join('/')}</span>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${getTipoStyles(viewEvento.tipo)} opacity-90`}>{viewEvento.tipo}</span>
                </div>
                <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white mb-4 leading-tight">{viewEvento.titulo}</h2>
                {viewEvento.descripcion ? (
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{viewEvento.descripcion}</p>
                  </div>
                ) : (
                  <p className="text-slate-400 italic font-medium">No hay detalles adicionales para este evento.</p>
                )}
                {isAdmin && (
                  <div className="mt-6 flex gap-3">
                  <button onClick={() => { setViewEvento(null); col.editar(viewEvento); }} className="flex-1 py-3 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400 font-bold rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors flex items-center justify-center gap-2">
                    <Edit className="w-4 h-4" /> Editar Evento
                  </button>
                  <button onClick={() => { const ev = viewEvento; setViewEvento(null); col.eliminar(ev); }} className="flex-1 py-3 bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400 font-bold rounded-xl hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors flex items-center justify-center gap-2">
                    <Trash2 className="w-4 h-4" /> Eliminar
                  </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
