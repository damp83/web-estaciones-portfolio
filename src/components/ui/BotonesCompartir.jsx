import React from 'react';
import { Copy, Mail, MessageCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const boton = 'inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors';

// Enviar por WhatsApp o copiar el enlace de una página de la web. Con «asunto», también por correo
export default function BotonesCompartir({ ruta, mensaje, asunto }) {
  const { addToast } = useToast();
  const url = `${window.location.origin}${ruta}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      addToast('Enlace copiado');
    } catch {
      addToast(`No se pudo copiar. El enlace es: ${url}`, 'error');
    }
  };

  return (
    <>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${mensaje} ${url}`)}`} target="_blank" rel="noopener noreferrer" className={boton}><MessageCircle className="w-5 h-5" /> Enviar por WhatsApp</a>
      {asunto && <a href={`mailto:?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(`${mensaje}\n\n${url}`)}`} className={boton}><Mail className="w-5 h-5" /> Enviar por correo</a>}
      <button type="button" onClick={copiar} className={boton}><Copy className="w-5 h-5" /> Copiar enlace</button>
    </>
  );
}
