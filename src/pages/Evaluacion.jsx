import React from 'react';
import { Reveal } from '../components/Reveal';
import { LineChart, FileText, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { COL_EVALUACION } from '../lib/appwrite';
import { useColeccion } from '../hooks/useColeccion';
import { FormularioAdmin, Campo, CampoArchivo, BotonNuevo, BotonesAdmin, inputClass } from '../components/admin/Admin';
import { SkeletonEvaluacion } from '../components/ui/Skeletons';
import EstadoVacio from '../components/ui/EstadoVacio';

export default function Evaluacion() {
  const { isAdmin } = useAuth();
  const { evaluaciones, setEvaluaciones, isLoading } = useData();
  const col = useColeccion({
    coleccion: COL_EVALUACION,
    setItems: setEvaluaciones,
    vacio: { titulo: '', descripcion: '' },
    archivo: { url: 'archivoUrl', nombre: 'archivoNombre' },
    textos: {
      guardado: 'Evidencia guardada correctamente',
      eliminado: 'Evidencia eliminada',
      confirmar: '¿Estás seguro de que quieres eliminar esta evidencia?',
      error: 'Error al guardar evidencia',
    },
  });

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <Reveal>
        <div className="flex justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Evaluación y Evidencias</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-lg">Cómo medimos el progreso respetando los ritmos de cada alumno.</p>
          </div>
          {isAdmin && <BotonNuevo onClick={col.abrirNuevo}>Nueva Evidencia</BotonNuevo>}
        </div>
      </Reveal>

      {isAdmin && col.showForm && (
        <FormularioAdmin col={col} titulo={col.editando ? 'Editar Documento' : 'Subir Documento de Evaluación'} textoGuardar={col.editando ? 'Actualizar Evidencia' : 'Guardar Evidencia'}>
          <Campo label="Título de la evidencia">
            <input type="text" required value={col.formData.titulo} onChange={e => col.setCampo('titulo', e.target.value)} className={inputClass} />
          </Campo>
          <Campo label="Descripción">
            <textarea rows="2" value={col.formData.descripcion} onChange={e => col.setCampo('descripcion', e.target.value)} className={inputClass}></textarea>
          </Campo>
          <CampoArchivo col={col} label="Adjuntar Rúbrica / Diana (PDF)" accept=".pdf" texto="Seleccionar PDF" />
        </FormularioAdmin>
      )}

      {!col.showForm && evaluaciones.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8 mt-2">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 rounded-2xl flex items-center gap-4 relative overflow-hidden group transition-colors">
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform"><LineChart className="w-32 h-32 text-indigo-900 dark:text-indigo-100" /></div>
            <div className="bg-indigo-100 dark:bg-indigo-900/50 p-4 rounded-xl text-indigo-600 dark:text-indigo-400 relative z-10"><LineChart className="w-8 h-8"/></div>
            <div className="relative z-10"><p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Total Rúbricas</p><p className="text-3xl font-extrabold text-slate-800 dark:text-white">{evaluaciones.length}</p></div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 rounded-2xl flex items-center gap-4 relative overflow-hidden group transition-colors">
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform"><FileText className="w-32 h-32 text-emerald-900 dark:text-emerald-100" /></div>
            <div className="bg-emerald-100 dark:bg-emerald-900/50 p-4 rounded-xl text-emerald-600 dark:text-emerald-400 relative z-10"><FileText className="w-8 h-8"/></div>
            <div className="relative z-10"><p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Documentos</p><p className="text-3xl font-extrabold text-slate-800 dark:text-white">{evaluaciones.filter(e => e.archivoUrl).length}</p></div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 rounded-2xl flex items-center gap-4 relative overflow-hidden group transition-colors">
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform"><Award className="w-32 h-32 text-amber-900 dark:text-amber-100" /></div>
            <div className="bg-amber-100 dark:bg-amber-900/50 p-4 rounded-xl text-amber-600 dark:text-amber-400 relative z-10"><Award className="w-8 h-8"/></div>
            <div className="relative z-10"><p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Última Alta</p><p className="text-lg font-bold text-slate-800 dark:text-white">{evaluaciones[0]?.$createdAt ? new Date(evaluaciones[0].$createdAt).toLocaleDateString('es-ES', { month: 'short', day: 'numeric', year: 'numeric'}) : '-'}</p></div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">Banco de Rúbricas y Registros</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SkeletonEvaluacion />
            <SkeletonEvaluacion />
          </div>
        ) : evaluaciones.length === 0 ? (
          <EstadoVacio icono={LineChart} texto="No hay evidencias publicadas aún." isAdmin={isAdmin} onNuevo={col.showForm ? null : col.abrirNuevo} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {evaluaciones.map((ev, idx) => (
              <Reveal key={ev.$id} delay={0.1 * (idx % 6)}>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col relative group hover:shadow-xl hover:shadow-emerald-500/10 hover:border-emerald-500/30 hover:-translate-y-1 transition-all h-full">
                {isAdmin && <BotonesAdmin onEdit={() => col.editar(ev)} onDelete={() => col.eliminar(ev)} />}
                <h3 className="font-bold text-slate-800 dark:text-white mb-1 pr-16">{ev.titulo}</h3>
                {ev.descripcion && <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{ev.descripcion}</p>}
                {ev.archivoUrl && (
                  <a href={ev.archivoUrl} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/40 px-3 py-2 rounded-lg w-fit transition-colors">
                    <FileText className="w-4 h-4" /> Abrir {ev.archivoNombre || 'Documento'}
                  </a>
                )}
              </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
