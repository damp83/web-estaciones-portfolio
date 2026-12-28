import React from 'react';
import { TEXTOS, crearHorario, enLineas, estacionDeEquipo } from '../../lib/sustitucion';
import { URL_WEB } from '../../lib/sitio';
import { rutaPictos } from '../../lib/tareas';
import { rutaTemporizador } from '../../lib/enlaceTemporizador';
import CodigoQR from '../ui/CodigoQR';

const WEB = URL_WEB.replace('https://', '');
const Apartado = ({ titulo, children }) => <section className="mt-[16px] break-inside-avoid"><h3 className="text-[13pt] font-extrabold text-indigo-800 mb-[6px]">{titulo}</h3>{children}</section>;
const celda = 'border border-slate-400 px-[8px] py-[4px] text-left align-top';
const Lineas = ({ n }) => Array.from({ length: n }, (_, i) => <span key={i} className="block h-[24px] border-b border-slate-400" />);

const Enlace = ({ url, texto }) => <a href={url} className="block w-[19mm] shrink-0 text-center text-[6.5pt] leading-tight"><CodigoQR url={url} className="w-[19mm] h-[19mm]" />{texto}</a>;
const recortar = (t, max) => (t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t);

const Frase = ({ inicio, resto }) => <>{inicio && <strong>{inicio} </strong>}{resto}</>;

// Las dos hojas del plan. Las medidas van en px, mm o pt, no en rem: así no cambian con el botón de texto grande
export default function HojaPlan({ plan, estaciones, equipos, desde, hasta }) {
  const turnos = Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);
  const horario = crearHorario({ ...plan, desde, hasta });
  const fecha = plan.fecha && new Date(`${plan.fecha}T12:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const datos = [['Grupo', plan.grupo], ['Fecha', fecha], ['Dónde está el material', plan.material], ['Si necesitas ayuda', plan.ayuda]];

  const textos = Object.fromEntries(Object.entries(TEXTOS).map(([k, original]) => [k, enLineas(plan.textos[k] ?? original)]));
  const ajustes = { ...plan, desde, hasta, estaciones: estaciones.map(e => e.nombre) };

  return (
    <div className="text-[10.5pt] leading-snug text-slate-900 [overflow-wrap:anywhere]">
      <div className="hoja">
        <h2 className="text-[24pt] font-black leading-none">Hoy hay estaciones</h2>
        <p className="mt-[4px] text-left text-slate-700">Plan para quien da hoy la clase. No hace falta conocer el método.</p>
        <dl className="mt-[12px] grid grid-cols-2 gap-x-[24px] gap-y-[6px]">
          {datos.map(([n, v]) => <div key={n} className={`flex gap-[8px] min-w-0 ${n.length > 5 ? 'col-span-2' : ''}`}><dt className="font-bold shrink-0">{n}:</dt><dd className="flex-1 min-w-0 border-b border-slate-400 min-h-[1.3em]">{v}</dd></div>)}
        </dl>

        <Apartado titulo="En un minuto">
          <ul className="list-disc pl-[20px] space-y-[2px]">
            <li>Hay {estaciones.length} zonas a la vez, cada una con una tarea. Cada equipo pasa por todas.</li>
            {textos.minuto.map((f, i) => <li key={i}><Frase {...f} /></li>)}
          </ul>
        </Apartado>

        {textos.antes.length > 0 && <Apartado titulo="Antes de que entren">
          <ul className="space-y-[4px]">{textos.antes.map((f, i) => <li key={i} className="flex gap-[8px]"><span className="mt-[2px] w-[14px] h-[14px] shrink-0 border-2 border-slate-600 rounded-sm" /><span className="min-w-0"><Frase {...f} /></span></li>)}</ul>
        </Apartado>}

        <Apartado titulo="Horario">
          <table className="w-full border-collapse"><tbody>
            {horario.map(f => <tr key={f.que}><th scope="row" className={`${celda} w-[34mm] whitespace-nowrap font-bold`}>{f.cuando}</th><td className={celda}>{f.que}</td></tr>)}
          </tbody></table>
          <div className="mt-[8px] flex gap-[16px] items-center">
            <p className="flex-1 min-w-0 text-left"><strong>Temporizador ya preparado:</strong> escribe en la pizarra <a href={URL_WEB + rutaTemporizador({ ...ajustes, equipos })} className="font-bold">{WEB}{rutaTemporizador({ ...ajustes, equipos: null })}</a> o escanea el código. Pulsa «Empezar la sesión»: cuenta el tiempo y avisa solo.</p>
            <Enlace url={URL_WEB + rutaTemporizador({ ...ajustes, equipos })} texto="Temporizador" />
          </div>
        </Apartado>

        <Apartado titulo="A qué estación va cada equipo">
          <table className="w-full border-collapse table-fixed text-[9pt] [&_td]:px-[6px] [&_th]:px-[6px]">
            <thead><tr><th scope="col" className={celda}>Equipo</th>{turnos.map(t => <th key={t} scope="col" className={celda}>Turno {t}</th>)}</tr></thead>
            <tbody>{equipos.map((e, g) => <tr key={g}><th scope="row" className={`${celda} font-bold`}>{e}</th>{turnos.map(t => <td key={t} className={celda}>{estaciones[estacionDeEquipo(g, t, estaciones.length)].nombre}</td>)}</tr>)}</tbody>
          </table>
        </Apartado>
      </div>

      <div className="hoja break-before-page">
        <h2 className="text-[18pt] font-black leading-none mb-[12px]">Las tareas de hoy</h2>
        {estaciones.map(({ nombre, tarea, documentos, que, material }) => {
          const titulo = tarea?.tarea || documentos[0]?.titulo;
          const queHacen = tarea?.resumen || que.trim() || recortar(documentos[0]?.descripcion || '', 280);
          const conEnlace = documentos.filter(d => d.archivoUrl);
          return (
            <article key={nombre} className="mb-[8px] p-[10px] border border-slate-400 rounded-lg break-inside-avoid text-[9.5pt] flex gap-[12px]">
              <div className="flex-1 min-w-0">
                <h3 className="font-extrabold text-[11pt]">{nombre}{titulo && `: ${recortar(titulo, 80)}`}</h3>
                {queHacen ? <p className="text-left whitespace-pre-line">{queHacen}</p> : <Lineas n={2} />}
                {documentos.length > 1 && <p className="mt-[2px] text-left"><strong>También:</strong> {documentos.slice(1).map((d, i) => `(${i + 2}) ${recortar(d.titulo, 60)}`).join(' · ')}</p>}
                {(tarea || material.trim() || !documentos.length) && <p className="mt-[2px] text-left"><strong>Material:</strong> {tarea?.material || material || <span className="inline-block w-3/4 border-b border-slate-400" />}</p>}
              </div>
              {tarea && <Enlace url={URL_WEB + rutaPictos(tarea)} texto="Pasos en dibujos" />}
              {conEnlace.map(d => <Enlace key={d.$id} url={d.archivoUrl} texto={documentos.length > 1 ? `Documento ${documentos.indexOf(d) + 1}` : 'Abrir el documento'} />)}
            </article>
          );
        })}

        {textos.falla.length > 0 && <Apartado titulo="Si algo no va bien">
          <ul className="space-y-[2px]">{textos.falla.map((f, i) => <li key={i}><Frase {...f} /></li>)}</ul>
        </Apartado>}
        {plan.notas.trim() && <Apartado titulo="Además"><p className="text-left whitespace-pre-line">{plan.notas}</p></Apartado>}
        <Apartado titulo="Al terminar, cuéntame cómo ha ido">
          <p className="text-left">Hasta qué turno habéis llegado, qué ha costado más y qué falta por recoger.</p>
          <Lineas n={3} />
        </Apartado>
      </div>
    </div>
  );
}
