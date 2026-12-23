import React from 'react';
import { Reveal } from '../components/Reveal';
import { MessageCircle, AlertCircle, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { COL_FAMILIAS } from '../lib/appwrite';
import { useColeccion } from '../hooks/useColeccion';
import { FormularioAdmin, Campo, BotonNuevo, BotonesAdmin, inputClass } from '../components/admin/Admin';
import { getEstacion } from '../lib/estaciones';
import { ACTIVIDADES_CASA, CONSEJOS_CASA } from '../lib/enCasa';

const panel = 'bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800';

export default function Familias() {
  const { isAdmin } = useAuth();
  const { comunicados, setComunicados, isLoading } = useData();
  const col = useColeccion({
    coleccion: COL_FAMILIAS,
    setItems: setComunicados,
    vacio: { titulo: '', descripcion: '', esImportante: false },
    aFormulario: (c) => ({ titulo: c.titulo, descripcion: c.descripcion || '', esImportante: c.tipo === 'Importante' }),
    aDocumento: (f) => ({ titulo: f.titulo, descripcion: f.descripcion, tipo: f.esImportante ? 'Importante' : 'Consejo' }),
    textos: {
      guardado: 'Aviso publicado correctamente',
      eliminado: 'Comunicado eliminado',
      confirmar: '¿Estás seguro de que quieres eliminar este comunicado?',
      error: 'Error al guardar el aviso',
    },
  });

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <Reveal>
        <div className="flex justify-between items-start sm:items-center gap-4 mb-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Las estaciones en casa</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-lg">Qué hacemos en clase y cómo podéis seguir jugando en familia.</p>
          </div>
          {isAdmin && <BotonNuevo onClick={col.abrirNuevo}>Nuevo Aviso</BotonNuevo>}
        </div>
      </Reveal>

      {isAdmin && col.showForm && (
        <FormularioAdmin col={col} titulo={col.editando ? 'Editar Aviso' : 'Nuevo Aviso Importante'} textoGuardar={col.editando ? 'Actualizar Aviso' : 'Publicar Aviso'} textoGuardando="Publicando...">
          <Campo label="Título del Aviso">
            <input type="text" required value={col.formData.titulo} onChange={e => col.setCampo('titulo', e.target.value)} className={inputClass} />
          </Campo>
          <Campo label="Cuerpo del Mensaje">
            <textarea required rows="4" value={col.formData.descripcion} onChange={e => col.setCampo('descripcion', e.target.value)} className={inputClass}></textarea>
          </Campo>
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold cursor-pointer w-fit">
            <input type="checkbox" checked={col.formData.esImportante} onChange={e => col.setCampo('esImportante', e.target.checked)} className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500" />
            Marcar como Muy Importante / Urgente
          </label>
        </FormularioAdmin>
      )}

      {/* Avisos: solo ocupan sitio cuando hay alguno */}
      {!isLoading && comunicados.length > 0 && (
        <section>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-6">Avisos</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {comunicados.map((com, idx) => (
            <Reveal key={com.$id} delay={0.1 * (idx % 4)}>
              <div className={`p-6 rounded-2xl shadow-sm border flex flex-col relative group hover:-translate-y-1 transition-all h-full ${(com.tipo === 'Importante') ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 hover:shadow-amber-500/10' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:shadow-indigo-500/5'}`}>
              {isAdmin && <BotonesAdmin onEdit={() => col.editar(com)} onDelete={() => col.eliminar(com)} />}
              <div className="flex items-start gap-3 mb-4 pr-16">
                {(com.tipo === 'Importante') ? <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" /> : <MessageCircle className="w-6 h-6 text-indigo-500 shrink-0" />}
                <div>
                  <h3 className={`font-bold text-lg ${(com.tipo === 'Importante') ? 'text-amber-900 dark:text-amber-400' : 'text-slate-800 dark:text-white'}`}>{com.titulo}</h3>
                  {com.$createdAt && <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">{new Date(com.$createdAt).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>}
                </div>
              </div>
              <p className={`whitespace-pre-wrap flex-1 ${(com.tipo === 'Importante') ? 'text-amber-800 dark:text-amber-200 font-medium' : 'text-slate-600 dark:text-slate-400'}`}>{com.descripcion}</p>
            </div>
            </Reveal>
          ))}
        </div>
        </section>
      )}

      <section className={`${panel} p-6 sm:p-8`}>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-4">¿Qué son las estaciones?</h3>
        <div className="max-w-3xl space-y-3 text-slate-600 dark:text-slate-400 leading-relaxed">
          <p className="text-left">Son cinco rincones del aula, cada uno con una tarea distinta. La clase se divide en grupos pequeños y cada grupo pasa unos 10 minutos en cada rincón, hasta completar los cinco.</p>
          <p className="text-left">Así cada niño y cada niña trabaja a su ritmo, aprende a organizarse y ayuda a sus compañeros. Mientras tanto, el docente puede sentarse con un grupo pequeño y ver qué necesita cada uno.</p>
        </div>
        <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ACTIVIDADES_CASA.map(({ estacion, enClase }) => {
            const { icono: Icono, texto } = getEstacion(estacion);
            return (
              <li key={estacion} className="flex lg:flex-col items-start gap-3">
                <Icono className={`w-6 h-6 shrink-0 ${texto}`} />
                <span className="text-sm text-slate-600 dark:text-slate-400"><strong className="block text-slate-800 dark:text-slate-200">{estacion}</strong>{enClase}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Una actividad para cada estación</h3>
        <p className="text-left text-slate-600 dark:text-slate-400 mb-6">Con cosas que ya tenéis en casa. No son deberes: elegid la que os apetezca.</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {ACTIVIDADES_CASA.map(act => {
            const { icono: Icono, fondo, texto } = getEstacion(act.estacion);
            return (
              <article key={act.estacion} className={`${panel} p-6 sm:p-8 lg:last:col-span-2`}>
                <div className="flex items-start gap-4">
                  <span className={`p-3 rounded-2xl border ${fondo}`}><Icono className={`w-6 h-6 ${texto}`} /></span>
                  <div className="flex-1">
                    <h4 className="text-xl font-extrabold text-slate-800 dark:text-white leading-tight">{act.titulo}</h4>
                    <p className="text-left text-sm font-semibold text-slate-600 dark:text-slate-400 mt-1">{act.estacion}</p>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap"><Clock className="w-4 h-4" /> {act.tiempo}</span>
                </div>
                <dl className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <div><dt className="inline font-bold text-slate-800 dark:text-slate-200">Para qué sirve: </dt><dd className="inline">{act.paraQue}</dd></div>
                  <div><dt className="inline font-bold text-slate-800 dark:text-slate-200">Qué necesitáis: </dt><dd className="inline">{act.necesitas}</dd></div>
                </dl>
                <ol className="mt-4 space-y-2 list-decimal pl-5 text-slate-700 dark:text-slate-300 marker:font-bold">
                  {act.pasos.map(p => <li key={p}>{p}</li>)}
                </ol>
                <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {[['En Infantil', act.pequenos], ['En 1.º y 2.º de Primaria', act.mayores]].map(([etapa, idea]) => (
                    <div key={etapa} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                      <dt className="font-bold text-slate-800 dark:text-slate-200">{etapa}</dt>
                      <dd className="mt-1 text-slate-600 dark:text-slate-400">{idea}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-6">Cuatro ideas que siempre ayudan</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CONSEJOS_CASA.map(c => (
            <div key={c.titulo} className={`${panel} p-6`}>
              <dt className="font-bold text-slate-800 dark:text-white">{c.titulo}</dt>
              <dd className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{c.texto}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
