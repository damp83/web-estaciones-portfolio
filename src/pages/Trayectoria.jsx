import React from 'react';
import { Reveal } from '../components/Reveal';
import { Briefcase, GraduationCap, Award, Users, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { EQUIPO, INICIADORES } from '../lib/equipo';
import { COL_TRAYECTORIA } from '../lib/appwrite';
import { useColeccion } from '../hooks/useColeccion';
import { FormularioAdmin, Campo, BotonNuevo, BotonesAdmin, inputClass } from '../components/admin/Admin';
import { SkeletonTrayectoria } from '../components/ui/Skeletons';
import EstadoVacio from '../components/ui/EstadoVacio';

const CATEGORIAS = ['Experiencia', 'Formación', 'Reconocimientos', 'Equipo Docente', 'Otro'];

export default function Trayectoria() {
  const { isAdmin } = useAuth();
  const { trayectoria, setTrayectoria, isLoading } = useData();
  const col = useColeccion({
    coleccion: COL_TRAYECTORIA,
    setItems: setTrayectoria,
    vacio: { categoria: CATEGORIAS[0], titulo: '', subtitulo: '', fecha: '', descripcion: '' },
    textos: {
      guardado: 'Trayectoria guardada correctamente',
      eliminado: 'Elemento eliminado',
      confirmar: '¿Estás seguro de que quieres eliminar este hito de la trayectoria?',
      error: 'Error al guardar trayectoria',
    },
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Quiénes somos</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">El proyecto nació de la mano de {INICIADORES} en el CEIP La Arboleda. Este es el equipo que lo hace posible.</p>
        </div>
        {isAdmin && <BotonNuevo onClick={col.abrirNuevo}>Añadir Hito / Miembro</BotonNuevo>}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {EQUIPO.map(({ nombre, papel, detalle }) => (
          <li key={nombre} className="flex items-start gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="p-3 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400"><Users className="w-6 h-6" /></span>
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-tight">{nombre}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 text-left">{papel}</p>
              {detalle && <p className="text-sm font-bold text-indigo-700 dark:text-indigo-400 text-left">{detalle}</p>}
            </div>
          </li>
        ))}
      </ul>

      {isAdmin && col.showForm && (
        <FormularioAdmin col={col} grid titulo={col.editando ? 'Editar Elemento' : 'Añadir a Trayectoria / Equipo'} textoGuardar={col.editando ? 'Actualizar Elemento' : 'Guardar Elemento'}>
          <Campo label="Categoría">
            <select value={col.formData.categoria} onChange={e => col.setCampo('categoria', e.target.value)} className={inputClass}>
              {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
            </select>
          </Campo>
          <Campo label="Periodo / Fecha / Curso">
            <input type="text" required value={col.formData.fecha} onChange={e => col.setCampo('fecha', e.target.value)} className={inputClass} placeholder="Ej: 2020 - Actualidad" />
          </Campo>
          <Campo label="Título / Nombre" className="md:col-span-2">
            <input type="text" required value={col.formData.titulo} onChange={e => col.setCampo('titulo', e.target.value)} className={inputClass} />
          </Campo>
          <Campo label="Institución / Centro / Rol" className="md:col-span-2">
            <input type="text" required value={col.formData.subtitulo} onChange={e => col.setCampo('subtitulo', e.target.value)} className={inputClass} />
          </Campo>
          <Campo label="Descripción" className="md:col-span-2">
            <textarea rows="3" value={col.formData.descripcion} onChange={e => col.setCampo('descripcion', e.target.value)} className={inputClass}></textarea>
          </Campo>
        </FormularioAdmin>
      )}

      {(isLoading || isAdmin || trayectoria.length > 0) && <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
        {isLoading ? (
          <div className="space-y-4">
            <SkeletonTrayectoria />
            <SkeletonTrayectoria />
            <SkeletonTrayectoria />
          </div>
        ) : trayectoria.length === 0 ? (
          <EstadoVacio icono={Briefcase} texto="Aún no hay hitos ni equipo añadidos." isAdmin={isAdmin} onNuevo={col.showForm ? null : col.abrirNuevo} />
        ) : (
          <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-3 pl-6 space-y-10 py-2">
            {trayectoria.map(item => {
              let Icono = Briefcase, colorConfig = 'text-indigo-600 bg-indigo-100 ring-indigo-50 dark:text-indigo-400 dark:bg-indigo-900/30 dark:ring-indigo-950';
              if (item.categoria === 'Formación') { Icono = GraduationCap; colorConfig = 'text-emerald-600 bg-emerald-100 ring-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/30 dark:ring-emerald-950'; }
              else if (item.categoria === 'Reconocimientos') { Icono = Award; colorConfig = 'text-amber-600 bg-amber-100 ring-amber-50 dark:text-amber-400 dark:bg-amber-900/30 dark:ring-amber-950'; }
              else if (item.categoria === 'Equipo Docente') { Icono = Users; colorConfig = 'text-pink-600 bg-pink-100 ring-pink-50 dark:text-pink-400 dark:bg-pink-900/30 dark:ring-pink-950'; }
              else if (item.categoria === 'Otro') { Icono = Star; colorConfig = 'text-blue-600 bg-blue-100 ring-blue-50 dark:text-blue-400 dark:bg-blue-900/30 dark:ring-blue-950'; }
              const [textColor, bgColor, ringColor] = colorConfig.split(' ');
              return (
                <Reveal key={item.$id} delay={0.1}>
                  <div className="relative group">
                    <div className={`absolute -left-[2.1rem] top-1 w-8 h-8 rounded-full ring-4 ring-white dark:ring-slate-900 flex items-center justify-center shadow-sm ${bgColor} ${ringColor} transition-colors`}>
                      <Icono className={`w-4 h-4 ${textColor}`} />
                    </div>
                    {isAdmin && <BotonesAdmin onEdit={() => col.editar(item)} onDelete={() => col.eliminar(item)} className="top-0 right-0" />}
                    <div className="pr-16">
                      <span className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{item.fecha}</span>
                      <h2 className="text-xl font-bold text-slate-800 dark:text-white mt-1">{item.titulo}</h2>
                      {item.subtitulo && <h3 className="text-md font-semibold text-indigo-600 dark:text-indigo-400 mb-2">{item.subtitulo}</h3>}
                      {item.descripcion && <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">{item.descripcion}</p>}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>}
    </div>
  );
}
