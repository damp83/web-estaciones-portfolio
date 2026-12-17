import { useState } from 'react';
import { ID } from 'appwrite';
import { databases, storage, APPWRITE_DB, APPWRITE_BUCKET, buildFileViewUrl, deleteFileFromUrl } from '../lib/appwrite';
import { useToast } from '../context/ToastContext';

/**
 * Lógica común de las secciones editables (crear, editar, borrar y subir archivos).
 *
 * @param {object}   opciones
 * @param {string}   opciones.coleccion   Id de la colección de Appwrite.
 * @param {Function} opciones.setItems    Setter de la lista (de DataContext).
 * @param {object}   opciones.vacio       Valores iniciales del formulario.
 * @param {Function} [opciones.aFormulario] Convierte un documento en valores del formulario.
 * @param {Function} [opciones.aDocumento]  Convierte los valores del formulario en el documento a guardar.
 * @param {object}   [opciones.archivo]   { url, nombre?, obligatorio? }: campos donde se guarda el archivo adjunto.
 * @param {Function} [opciones.ordenar]   Comparador para mantener la lista ordenada (por defecto, lo nuevo primero).
 * @param {object}   opciones.textos      { guardado, eliminado, confirmar, error }.
 */
export function useColeccion({ coleccion, setItems, vacio, aFormulario, aDocumento, archivo: campoArchivo, ordenar, textos }) {
  const { addToast, setConfirmDialog } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState(vacio);
  const [archivo, setArchivo] = useState(null);

  const setCampo = (campo, valor) => setFormData(prev => ({ ...prev, [campo]: valor }));

  const abrirNuevo = () => { setEditItem(null); setFormData(vacio); setArchivo(null); setShowForm(true); };

  const editar = (item) => {
    setFormData(aFormulario ? aFormulario(item) : Object.fromEntries(Object.keys(vacio).map(k => [k, item[k] ?? vacio[k]])));
    setEditItem(item); setArchivo(null); setShowForm(true);
  };

  const cerrar = () => { setShowForm(false); setEditItem(null); setFormData(vacio); setArchivo(null); };

  const guardar = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const data = aDocumento ? aDocumento(formData) : { ...formData };

      let nuevaUrl = null;
      if (campoArchivo && archivo) {
        const subido = await storage.createFile(APPWRITE_BUCKET, ID.unique(), archivo);
        nuevaUrl = buildFileViewUrl(subido.$id);
        data[campoArchivo.url] = nuevaUrl;
        if (campoArchivo.nombre) data[campoArchivo.nombre] = archivo.name;
      } else if (campoArchivo?.obligatorio && !editItem) {
        throw new Error('Debes seleccionar un archivo.');
      }

      if (editItem) {
        const actualizado = await databases.updateDocument(APPWRITE_DB, coleccion, editItem.$id, data);
        // Si se ha sustituido el archivo, borra el anterior para no dejarlo huérfano
        const anterior = campoArchivo && editItem[campoArchivo.url];
        if (nuevaUrl && anterior && anterior !== nuevaUrl) await deleteFileFromUrl(anterior);
        setItems(prev => {
          const lista = prev.map(x => x.$id === actualizado.$id ? actualizado : x);
          return ordenar ? lista.sort(ordenar) : lista;
        });
      } else {
        const creado = await databases.createDocument(APPWRITE_DB, coleccion, ID.unique(), data);
        setItems(prev => {
          if (prev.some(x => x.$id === creado.$id)) return prev; // ya llegó por tiempo real
          return ordenar ? [...prev, creado].sort(ordenar) : [creado, ...prev];
        });
      }
      cerrar();
      addToast(textos.guardado);
    } catch (err) {
      addToast(`${textos.error}: ${err.message}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const eliminar = (item) => {
    setConfirmDialog({
      message: textos.confirmar,
      onConfirm: async () => {
        try {
          if (campoArchivo && item[campoArchivo.url]) await deleteFileFromUrl(item[campoArchivo.url]);
          await databases.deleteDocument(APPWRITE_DB, coleccion, item.$id);
          setItems(prev => prev.filter(x => x.$id !== item.$id));
          addToast(textos.eliminado);
        } catch (err) {
          addToast(`Error al eliminar: ${err.message}`, 'error');
        }
        setConfirmDialog(null);
      },
    });
  };

  return {
    showForm, isSaving, formData, setCampo, archivo, setArchivo,
    editando: Boolean(editItem), abrirNuevo, editar, cerrar, guardar, eliminar,
  };
}
