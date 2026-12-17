import React from 'react';
import { Reveal } from '../components/Reveal';
import { MessageCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { COL_FAMILIAS } from '../lib/appwrite';
import { useColeccion } from '../hooks/useColeccion';
import { FormularioAdmin, Campo, BotonNuevo, BotonesAdmin, inputClass } from '../components/admin/Admin';
import { SkeletonFamilia } from '../components/ui/Skeletons';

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
    <div className="space-y-8 animate-in fade-in duration-500">
      <Reveal>
        <div className="flex justify-between items-start sm:items-center gap-4 mb-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Comunicación Familias</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-lg">Avisos y mensajes importantes para la colaboración familia-escuela.</p>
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

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SkeletonFamilia />
          <SkeletonFamilia />
        </div>
      ) : comunicados.length === 0 && !col.showForm ? (
        <div className="text-center py-16 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
          <MessageCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <p className="text-center text-slate-500">No hay avisos recientes para las familias.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {comunicados.map((com, idx) => (
            <Reveal key={com.$id} delay={0.1 * (idx % 4)}>
              <div className={`p-6 rounded-2xl shadow-sm border flex flex-col relative group hover:-translate-y-1 transition-all h-full ${(com.tipo === 'Importante') ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 hover:shadow-amber-500/10' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:shadow-indigo-500/5'}`}>
              {isAdmin && <BotonesAdmin onEdit={() => col.editar(com)} onDelete={() => col.eliminar(com)} />}
              <div className="flex items-start gap-3 mb-4 pr-16">
                {(com.tipo === 'Importante') ? <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" /> : <MessageCircle className="w-6 h-6 text-indigo-500 shrink-0" />}
                <div>
                  <h3 className={`font-bold text-lg ${(com.tipo === 'Importante') ? 'text-amber-900 dark:text-amber-400' : 'text-slate-800 dark:text-white'}`}>{com.titulo}</h3>
                  {com.$createdAt && <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{new Date(com.$createdAt).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>}
                </div>
              </div>
              <p className={`whitespace-pre-wrap flex-1 ${(com.tipo === 'Importante') ? 'text-amber-800 dark:text-amber-200 font-medium' : 'text-slate-600 dark:text-slate-400'}`}>{com.descripcion}</p>
            </div>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
