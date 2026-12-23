import React from 'react';
import { Link } from 'react-router-dom';
import { House, Copy, MessageCircle, ArrowRight } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

// Actividades para casa: el docente envía el enlace a las familias de su clase
export default function CompartirFamilias() {
  const { addToast } = useToast();
  const url = `${window.location.origin}/familias`;
  const mensaje = `Las estaciones en casa: cinco actividades sencillas para jugar en familia con cosas que ya tenéis. ${url}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      addToast('Enlace copiado');
    } catch {
      addToast(`No se pudo copiar. El enlace es: ${url}`, 'error');
    }
  };

  const secundario = 'inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors';

  return (
    <section className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
      <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-3"><House className="w-6 h-6 text-indigo-500" /> Para enviar a las familias</h3>
      <p className="text-left text-slate-600 dark:text-slate-400 max-w-3xl">Una página que explica las estaciones con palabras sencillas y propone una actividad para casa por cada una. Envíala antes de una reunión, en vacaciones o después de una tutoría.</p>
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mt-6">
        <Link to="/familias" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors">Ver la página <ArrowRight className="w-5 h-5" /></Link>
        <a href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer" className={secundario}><MessageCircle className="w-5 h-5" /> Enviar por WhatsApp</a>
        <button type="button" onClick={copiar} className={secundario}><Copy className="w-5 h-5" /> Copiar enlace</button>
      </div>
    </section>
  );
}
