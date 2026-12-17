import React, { useState, useEffect, useRef } from 'react';
import { Reveal } from '../components/Reveal';
import { Camera, Minimize2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { COL_GALERIA, getOptimizedUrl } from '../lib/appwrite';
import { useColeccion } from '../hooks/useColeccion';
import { FormularioAdmin, Campo, CampoArchivo, BotonNuevo, BotonesAdmin, inputClass } from '../components/admin/Admin';
import { SkeletonGaleria } from '../components/ui/Skeletons';
import EstadoVacio from '../components/ui/EstadoVacio';

export default function Galeria() {
  const { isAdmin } = useAuth();
  const { fotos, setFotos, isLoading } = useData();
  const col = useColeccion({
    coleccion: COL_GALERIA,
    setItems: setFotos,
    vacio: { titulo: '' },
    archivo: { url: 'imagenUrl', obligatorio: true },
    textos: {
      guardado: 'Foto guardada correctamente',
      eliminado: 'Foto eliminada',
      confirmar: '¿Eliminar esta foto?',
      error: 'Error al subir foto',
    },
  });

  const [lightboxIndex, setLightboxIndex] = useState(null);
  const anterior = () => setLightboxIndex(prev => prev > 0 ? prev - 1 : fotos.length - 1);
  const siguiente = () => setLightboxIndex(prev => prev < fotos.length - 1 ? prev + 1 : 0);

  // Deslizar el dedo en la foto ampliada para pasar a la anterior o la siguiente
  const toque = useRef(null);
  const onTouchStart = (e) => { const t = e.touches[0]; toque.current = { x: t.clientX, y: t.clientY }; };
  const onTouchEnd = (e) => {
    if (!toque.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - toque.current.x, dy = t.clientY - toque.current.y;
    toque.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx > 0 ? anterior : siguiente)();
  };

  // Si la miniatura (/preview) falla, muestra el archivo original
  const fallbackToOriginal = (original) => (e) => {
    if (e.currentTarget.src !== original) e.currentTarget.src = original;
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      else if (e.key === 'ArrowLeft') anterior();
      else if (e.key === 'ArrowRight') siguiente();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, fotos.length]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Reveal>
        <div className="flex justify-between items-start sm:items-center gap-4 mb-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Galería de Imágenes</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-lg">Para que podáis ver un pedacito de nuestro día a día.</p>
          </div>
          {isAdmin && <BotonNuevo onClick={col.abrirNuevo}>Subir Foto</BotonNuevo>}
        </div>
      </Reveal>

      {isAdmin && col.showForm && (
        <FormularioAdmin col={col} titulo={col.editando ? 'Editar Foto' : 'Subir Nueva Foto'} textoGuardar={col.editando ? 'Actualizar Foto' : 'Publicar Foto'} textoGuardando="Subiendo...">
          <Campo label="Título / Pie de foto">
            <input type="text" required value={col.formData.titulo} onChange={e => col.setCampo('titulo', e.target.value)} className={inputClass} />
          </Campo>
          <CampoArchivo col={col} label="Seleccionar Imagen (JPG, PNG)" accept="image/*" icono={Camera} />
        </FormularioAdmin>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <SkeletonGaleria/><SkeletonGaleria/><SkeletonGaleria/><SkeletonGaleria/>
        </div>
      ) : fotos.length === 0 && !col.showForm ? (
        <EstadoVacio icono={Camera} texto="Aún no hay fotos en la galería." isAdmin={isAdmin} onNuevo={col.abrirNuevo} textoBoton="Subir la primera foto" />
      ) : (
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {fotos.map((foto, index) => (
            <Reveal key={foto.$id} delay={0.05 * (index % 8)}>
              <div className="relative group rounded-2xl overflow-hidden cursor-zoom-in break-inside-avoid bg-slate-200 dark:bg-slate-800 mb-4 shadow-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500" role="button" tabIndex={0} aria-label={`Ampliar foto: ${foto.titulo || 'sin título'}`} onClick={() => setLightboxIndex(index)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLightboxIndex(index); } }}>
                <img loading="lazy" src={getOptimizedUrl(foto.imagenUrl, 400)} onError={fallbackToOriginal(foto.imagenUrl)} alt={foto.titulo || "Foto"} className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent can-hover:from-black/80 can-hover:via-black/20 can-hover:opacity-0 can-hover:group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-white font-bold text-sm leading-tight drop-shadow-md">{foto.titulo}</p>
                    {foto.$createdAt && <p className="text-white/70 text-xs mt-1">{new Date(foto.$createdAt).toLocaleDateString()}</p>}
                  </div>
                </div>
                {isAdmin && <BotonesAdmin onEdit={() => col.editar(foto)} onDelete={() => col.eliminar(foto)} className="top-2 right-2" />}
              </div>
            </Reveal>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightboxIndex !== null && fotos[lightboxIndex] && (
        <div role="dialog" aria-modal="true" aria-label="Foto ampliada" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center animate-in fade-in">
           <button onClick={() => setLightboxIndex(null)} aria-label="Cerrar" className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/50 hover:text-white bg-white/10 hover:bg-white/20 p-2 sm:p-3 rounded-full transition-all z-10"><Minimize2 className="w-6 h-6 sm:w-8 sm:h-8" /></button>
           <button onClick={(e) => { e.stopPropagation(); anterior(); }} aria-label="Foto anterior" className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white bg-white/10 hover:bg-white/20 p-2 sm:p-4 rounded-full transition-all z-10"><ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" /></button>
           <button onClick={(e) => { e.stopPropagation(); siguiente(); }} aria-label="Foto siguiente" className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white bg-white/10 hover:bg-white/20 p-2 sm:p-4 rounded-full transition-all z-10"><ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" /></button>
           <div className="w-full h-full p-4 sm:p-12 pb-24 flex items-center justify-center relative"><img key={fotos[lightboxIndex].$id} src={getOptimizedUrl(fotos[lightboxIndex].imagenUrl, 1600)} onError={fallbackToOriginal(fotos[lightboxIndex].imagenUrl)} alt="Ampliación" className="max-w-full max-h-full object-contain rounded-lg sm:rounded-2xl shadow-2xl animate-in zoom-in-95 duration-300" /></div>
           <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-center justify-center">
             <h3 className="text-white text-lg sm:text-2xl font-bold mb-2 text-center max-w-3xl drop-shadow-lg">{fotos[lightboxIndex].titulo}</h3>
             <p className="text-white/50 text-xs sm:text-sm tracking-widest font-bold uppercase">{lightboxIndex + 1} de {fotos.length}</p>
           </div>
        </div>
      )}
    </div>
  );
}
