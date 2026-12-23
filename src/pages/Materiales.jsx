import React, { useState, useEffect } from 'react';
import { Reveal } from '../components/Reveal';
import { useSearchParams } from 'react-router-dom';
import { Search, Shapes, FileText, ChevronRight, HardDrive, FolderOpen, Loader2, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { COL_MATERIALES } from '../lib/appwrite';
import { useColeccion } from '../hooks/useColeccion';
import { FormularioAdmin, Campo, CampoArchivo, BotonNuevo, BotonesAdmin, inputClass } from '../components/admin/Admin';
import { SkeletonMaterial } from '../components/ui/Skeletons';
import EstadoVacio from '../components/ui/EstadoVacio';
import { NOMBRES_ESTACIONES as CATEGORIAS, getEstacion, nombreActual } from '../lib/estaciones';
import { CURSOS, conCurso, unirCurso } from '../lib/cursos';
import { cargarMaterialesDrive, materialesDriveGuardados, DRIVE_MATERIALES_URL } from '../lib/materialesDrive';

const claseFiltro = (activo) => `flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap text-sm font-semibold transition-all ${activo ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 ring-1 ring-inset ring-indigo-300 dark:ring-indigo-700' : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`;

export default function Materiales() {
  const { isAdmin } = useAuth();
  const { materiales, setMateriales, isLoading } = useData();
  const col = useColeccion({
    coleccion: COL_MATERIALES,
    setItems: setMateriales,
    vacio: { titulo: '', categoria: CATEGORIAS[0], cursos: [], descripcion: '' },
    // El curso se guarda dentro de la descripción (ver lib/cursos.js)
    aDocumento: ({ cursos, descripcion, ...datos }) => ({ ...datos, descripcion: unirCurso(descripcion, cursos) }),
    archivo: { url: 'archivoUrl', nombre: 'archivoNombre' },
    textos: {
      guardado: 'Material guardado correctamente',
      eliminado: 'Material eliminado',
      confirmar: '¿Estás seguro de que quieres eliminar este material? Esta acción no se puede deshacer.',
      error: 'Error al guardar material',
    },
  });

  const [searchTermMaterial, setSearchTermMaterial] = useState('');
  // La estación elegida va en la dirección (?estacion=…) para poder enlazarla desde la portada
  const [searchParams, setSearchParams] = useSearchParams();
  const estacionUrl = nombreActual(searchParams.get('estacion'));
  const filterCategoriaMaterial = CATEGORIAS.includes(estacionUrl) ? estacionUrl : 'Todas';
  // Subcarpeta de Drive dentro de la estación elegida (?carpeta=…) y curso (?curso=…)
  const carpetaUrl = searchParams.get('carpeta') || '';
  const cursoUrl = searchParams.get('curso') || '';
  const cambiarFiltros = (cambios) => {
    const nuevos = { estacion: searchParams.get('estacion'), carpeta: carpetaUrl, curso: cursoUrl, ...cambios };
    setSearchParams(Object.fromEntries(Object.entries(nuevos).filter(([, v]) => v)), { replace: true });
  };
  // Al cambiar de estación se quita el filtro de subcarpeta
  const setFilterCategoriaMaterial = (cat) => cambiarFiltros({ estacion: cat === 'Todas' ? '' : cat, carpeta: '' });
  const setFiltroCarpeta = (carpeta) => cambiarFiltros({ carpeta });
  const setFiltroCurso = (curso) => cambiarFiltros({ curso });
  const [visibleMateriales, setVisibleMateriales] = useState(6);

  // Materiales de la carpeta de Drive (si está configurada), junto a los subidos a la web
  // Se muestra al instante la última lista guardada y se sustituye cuando llega la actual
  const [materialesDrive, setMaterialesDrive] = useState(materialesDriveGuardados);
  const [cargandoDrive, setCargandoDrive] = useState(!!DRIVE_MATERIALES_URL);
  const [errorDrive, setErrorDrive] = useState(false);
  useEffect(() => {
    let activo = true;
    cargarMaterialesDrive()
      .then(lista => { if (activo) setMaterialesDrive(lista); })
      .catch(e => { console.warn('No se pudieron cargar los materiales de Drive:', e); if (activo) setErrorDrive(true); })
      .finally(() => { if (activo) setCargandoDrive(false); });
    return () => { activo = false; };
  }, []);
  const todos = [...materiales.map(m => ({ ...m, categoria: nombreActual(m.categoria) })), ...materialesDrive].map(conCurso).sort((a, b) => (b.$createdAt || '').localeCompare(a.$createdAt || ''));

  const getCategoryIcon = (cat) => {
    const est = getEstacion(cat);
    const Icono = est ? est.icono : Shapes;
    return <Icono className={`w-6 h-6 ${est ? est.texto : 'text-slate-500'}`} />;
  };
  const getCategoryColor = (cat) => getEstacion(cat)?.fondo || 'bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700';

  // Subcarpetas con materiales en la estación elegida
  const carpetasEstacion = filterCategoriaMaterial === 'Todas' ? [] :
    [...new Set(todos.filter(m => m.categoria === filterCategoriaMaterial && m.subcarpeta).map(m => m.subcarpeta))]
      .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
  const filtroCarpeta = carpetasEstacion.includes(carpetaUrl) ? carpetaUrl : '';

  // Solo se ofrecen los cursos que tienen algún material
  const cursosConMateriales = CURSOS.filter(c => todos.some(m => m.cursos.includes(c)));
  const filtroCurso = cursosConMateriales.includes(cursoUrl) ? cursoUrl : '';
  const sinCurso = todos.filter(m => m.cursos.length === 0).length;

  const filteredMateriales = todos.filter(m => {
    const q = searchTermMaterial.toLowerCase();
    const s = [m.titulo, m.descripcion, m.ruta].some(t => (t || '').toLowerCase().includes(q));
    const c = filterCategoriaMaterial === 'Todas' || m.categoria === filterCategoriaMaterial;
    const sub = !filtroCarpeta || m.subcarpeta === filtroCarpeta;
    const cur = !filtroCurso || m.cursos.includes(filtroCurso);
    return s && c && sub && cur;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Reveal>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Banco de Materiales</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">Recursos organizados por estaciones, creados por los docentes del equipo. Cada material pertenece a su autor o autora.</p>
          </div>
          {isAdmin && <BotonNuevo onClick={col.abrirNuevo}>Subir Recurso</BotonNuevo>}
        </div>
      </Reveal>

      {!col.showForm && todos.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 mb-6 transition-colors">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input type="text" placeholder="Buscar materiales..." value={searchTermMaterial} onChange={e => setSearchTermMaterial(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-colors" />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
            {['Todas', ...CATEGORIAS].map(cat => (
              <button key={cat} type="button" aria-pressed={filterCategoriaMaterial === cat} onClick={() => setFilterCategoriaMaterial(cat)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap text-sm font-semibold transition-all ${filterCategoriaMaterial === cat ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                {getEstacion(cat) && <span className={`w-2.5 h-2.5 rounded-full ${getEstacion(cat).punto}`}></span>}
                {cat}
              </button>
            ))}
          </div>
        </div>
        {cursosConMateriales.length > 0 && (
          <div role="group" aria-label="Curso" className="flex gap-2 overflow-x-auto pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 scrollbar-hide">
            {[['', 'Todos los cursos'], ...cursosConMateriales.map(c => [c, c])].map(([valor, texto]) => (
              <button key={valor || 'todos'} type="button" aria-pressed={filtroCurso === valor} onClick={() => setFiltroCurso(valor)} className={claseFiltro(filtroCurso === valor)}>
                {valor && <GraduationCap className="w-4 h-4" />} {texto}
              </button>
            ))}
          </div>
        )}
        {carpetasEstacion.length > 0 && (
          <div role="group" aria-label={`Carpetas de ${filterCategoriaMaterial}`} className="flex gap-2 overflow-x-auto pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 scrollbar-hide">
            {[['', 'Todas las carpetas'], ...carpetasEstacion.map(c => [c, c])].map(([valor, texto]) => (
              <button key={valor || 'todas'} type="button" aria-pressed={filtroCarpeta === valor} onClick={() => setFiltroCarpeta(valor)}
                className={claseFiltro(filtroCarpeta === valor)}>
                {valor && <FolderOpen className="w-4 h-4" />} {texto}
              </button>
            ))}
          </div>
        )}
        </div>
      )}

      {isAdmin && col.showForm && (
        <FormularioAdmin col={col} grid titulo={col.editando ? 'Editar Material' : 'Añadir Material'} textoGuardar={col.editando ? 'Actualizar Material' : 'Guardar Material'}>
          <Campo label="Título">
            <input type="text" required value={col.formData.titulo} onChange={e => col.setCampo('titulo', e.target.value)} className={inputClass} />
          </Campo>
          <Campo label="Categoría">
            <select value={col.formData.categoria} onChange={e => col.setCampo('categoria', e.target.value)} className={inputClass}>
              {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
            </select>
          </Campo>
          <fieldset className="md:col-span-2">
            <legend className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Curso</legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {CURSOS.map(c => (
                <label key={c} className="inline-flex items-center gap-2 py-1 text-slate-700 dark:text-slate-300">
                  <input type="checkbox" checked={col.formData.cursos.includes(c)} className="w-5 h-5 accent-indigo-600"
                    onChange={e => col.setCampo('cursos', e.target.checked ? [...col.formData.cursos, c] : col.formData.cursos.filter(x => x !== c))} />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>
          <Campo label="Descripción de uso" className="md:col-span-2">
            <textarea required rows="3" value={col.formData.descripcion} onChange={e => col.setCampo('descripcion', e.target.value)} className={inputClass}></textarea>
          </Campo>
          <CampoArchivo col={col} label="Adjuntar Material (PDF)" accept=".pdf" texto="Seleccionar PDF" className="md:col-span-2" />
        </FormularioAdmin>
      )}

      {cargandoDrive && !isLoading && (
        <p role="status" className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          {materialesDrive.length ? 'Actualizando los materiales de Drive…' : 'Cargando los materiales de Drive…'}
        </p>
      )}

      {isAdmin && !col.showForm && sinCurso > 0 && (
        <p className="text-left text-sm text-slate-600 dark:text-slate-400">{sinCurso === 1 ? 'Hay 1 material sin curso, que' : `Hay ${sinCurso} materiales sin curso, que`} no {sinCurso === 1 ? 'aparece' : 'aparecen'} al filtrar por curso. En los subidos a la web, edítalos y márcalo. En los de Drive, escribe «Curso: 2.º de Primaria» al final de la descripción del archivo. Este aviso solo lo ven los docentes.</p>
      )}

      {isAdmin && errorDrive && DRIVE_MATERIALES_URL && (
        <p role="status" className="text-left text-sm font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-3">No se han podido cargar los materiales de la carpeta de Drive. Se muestran solo los subidos a la web.</p>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SkeletonMaterial />
          <SkeletonMaterial />
          <SkeletonMaterial />
          <SkeletonMaterial />
        </div>
      ) : todos.length === 0 && !col.showForm && !cargandoDrive ? (
        <EstadoVacio icono={Shapes} texto="Aún no hay materiales subidos." isAdmin={isAdmin} onNuevo={col.abrirNuevo} textoBoton="Subir el primer recurso" />
      ) : filteredMateriales.length === 0 && !col.showForm && !(cargandoDrive && todos.length === 0) ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-center text-slate-500 font-medium">No se encontraron materiales.</p>
          <button onClick={() => { setSearchTermMaterial(''); setSearchParams({}, { replace: true }); }} type="button" className="mt-4 text-indigo-600 font-bold text-sm hover:underline">Limpiar filtros</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredMateriales.slice(0, visibleMateriales).map((mat, idx) => (
            <Reveal key={mat.$id} delay={0.1 * (idx % 6)}>
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col sm:flex-row transition-all hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-500/30 hover:-translate-y-1 relative group h-full">
                {isAdmin && mat.origen !== 'drive' && <BotonesAdmin onEdit={() => col.editar(mat)} onDelete={() => col.eliminar(mat)} className="top-2 right-2" />}
                <div className={`sm:w-32 flex-shrink-0 flex items-center justify-center p-6 ${getCategoryColor(mat.categoria)} border-b sm:border-b-0 sm:border-r dark:border-slate-800 transition-colors`}>{getCategoryIcon(mat.categoria)}</div>
                <div className="p-6 flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-start gap-4 mb-1">
                    <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {mat.categoria}
                      {mat.origen === 'drive' && <span title={isAdmin ? 'Se edita o elimina desde la carpeta de Drive' : 'Material de la carpeta de Drive'} className="inline-flex items-center gap-1 normal-case tracking-normal px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"><HardDrive className="w-3 h-3" /> Drive</span>}
                    </span>
                    {mat.$createdAt && <span className="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">{new Date(mat.$createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                  </div>
                  {mat.ruta && (
                    <button type="button" onClick={() => setSearchParams({ estacion: mat.categoria, carpeta: mat.subcarpeta }, { replace: true })} disabled={!CATEGORIAS.includes(mat.categoria)}
                      title={CATEGORIAS.includes(mat.categoria) ? `Ver solo «${mat.subcarpeta}»` : undefined}
                      className="flex items-center gap-1 w-fit max-w-full text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-1 enabled:hover:underline disabled:cursor-default">
                      <FolderOpen className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{mat.ruta}</span>
                    </button>
                  )}
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2 pr-12 lg:pr-0">{mat.titulo}</h2>
                  {mat.cursos.length > 0 && <p className="flex items-center gap-1.5 text-left text-xs font-bold text-slate-600 dark:text-slate-300 mb-2"><GraduationCap className="w-4 h-4 shrink-0" /> {mat.cursos.join(' · ')}</p>}
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-3">{mat.descripcion}</p>
                  {mat.archivoUrl && (
                    <a href={mat.archivoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 w-fit bg-indigo-50 dark:bg-indigo-900/40 px-3 py-1.5 rounded-lg transition-colors mt-auto">
                      <FileText className="w-4 h-4" /> {mat.origen === 'drive' ? 'Abrir' : 'Ver'} {mat.archivoNombre || 'PDF'}
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
      {visibleMateriales < filteredMateriales.length && !col.showForm && (
        <div className="flex justify-center mt-8">
          <button onClick={() => setVisibleMateriales(prev => prev + 6)} className="bg-white border border-slate-200 text-indigo-600 font-bold py-3 px-8 rounded-xl hover:bg-slate-50 transition-colors shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 flex items-center gap-2 group">
            Cargar más recursos <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      )}
    </div>
  );
}
