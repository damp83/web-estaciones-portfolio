import React from 'react';
import { URL_WEB } from '../../lib/sitio';
import { estacionDeEquipo } from '../../lib/sustitucion';
import { rutaTemporizador } from '../../lib/enlaceTemporizador';
import { fechaLarga } from '../../lib/semanas';

const celda = 'border border-slate-400 px-[6px] py-[4px] text-left align-top';
const Titulo = ({ children }) => <h3 className="mt-[16px] mb-[6px] text-[13pt] font-extrabold text-indigo-800">{children}</h3>;
const Linea = () => <span className="inline-block w-[45mm] border-b border-slate-400">&nbsp;</span>;

// Hoja de la semana para el docente: tareas, copias y turnos. Medidas en px, mm o pt, como en HojaPlan
export default function HojaSemana({ semana, estaciones, lista, equipos, sesiones }) {
  const { plan } = semana;
  const nombres = estaciones.map(e => e.nombre);
  return (
    <div className="hoja text-[10pt] leading-snug text-slate-900 [overflow-wrap:anywhere]">
      <h2 className="text-[22pt] font-black leading-none">Estaciones de la semana</h2>
      <p className="mt-[8px] text-left"><strong>Grupo:</strong> {plan.grupo.trim() || <Linea />} · <strong>Alumnos:</strong> {semana.alumnos}</p>
      {sesiones.map(s => (
        <p key={s.nombre} className="mt-[3px] text-left"><strong>{s.nombre}:</strong> {fechaLarga(s.fecha) || <Linea />}{sesiones.length > 1 && <>, {s.desde === s.hasta ? `turno ${s.desde}` : `turnos del ${s.desde} al ${s.hasta}`}</>}. <strong>Temporizador:</strong> {URL_WEB.replace('https://', '')}{rutaTemporizador({ ...plan, desde: s.desde, hasta: s.hasta, estaciones: nombres })}</p>
      ))}

      <Titulo>Tareas y copias</Titulo>
      <table className="w-full border-collapse text-[9pt]">
        <thead><tr><th scope="col" className={`${celda} w-[62mm]`}>Estación y tarea</th><th scope="col" className={celda}>Para imprimir</th></tr></thead>
        <tbody>
          {lista.map((e, i) => {
            const { tarea, documentos, que, material } = estaciones[i];
            const queHacen = !tarea && (que.trim() || (!documentos.length ? '' : documentos[0].descripcion?.slice(0, 160)));
            const materiales = tarea?.material || material.trim();
            return (
              <tr key={e.nombre} className="break-inside-avoid">
                <th scope="row" className={`${celda} font-normal`}><strong className="block text-[10pt]">{e.nombre}</strong>{e.tarea}{queHacen && <span className="block">{queHacen}</span>}</th>
                <td className={celda}>
                  {e.papeles.filter(p => p.copias > 0).map(p => (
                    <span key={p.id} className="flex gap-[6px] mb-[3px]"><span className="mt-[1px] w-[12px] h-[12px] shrink-0 border-2 border-slate-600 rounded-sm" /><span className="min-w-0"><strong>{p.copias} ×</strong> <a href={p.url.startsWith('/') ? URL_WEB + p.url : p.url}>{p.titulo}</a></span></span>
                  ))}
                  {materiales && <span className="block"><strong>Material:</strong> {materiales}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <section className="break-inside-avoid">
        <Titulo>A qué estación va cada equipo</Titulo>
        <table className="w-full border-collapse table-fixed text-[9pt]">
          <thead>
            {sesiones.length > 1 && <tr><td className={celda} />{sesiones.map(s => <th key={s.nombre} scope="colgroup" colSpan={s.hasta - s.desde + 1} className={`${celda} !text-center`}>{s.nombre}</th>)}</tr>}
            <tr><th scope="col" className={celda}>Equipo</th>{nombres.map((_, t) => <th key={t} scope="col" className={celda}>Turno {t + 1}</th>)}</tr>
          </thead>
          <tbody>{equipos.map((e, g) => <tr key={g}><th scope="row" className={celda}>{e}</th>{nombres.map((_, t) => <td key={t} className={celda}>{nombres[estacionDeEquipo(g, t + 1, nombres.length)]}</td>)}</tr>)}</tbody>
        </table>
      </section>
      {plan.notas.trim() && <section className="break-inside-avoid"><Titulo>Notas</Titulo><p className="text-left whitespace-pre-line">{plan.notas}</p></section>}
    </div>
  );
}
