import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { listAllDocuments, client, APPWRITE_DB, COL_MATERIALES, COL_EVALUACION, COL_FAMILIAS, COL_GALERIA, COL_TRAYECTORIA, COL_EVENTOS } from '../lib/appwrite';
import { Query } from 'appwrite';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export const porFecha = (a, b) => (a.fecha || '').localeCompare(b.fecha || '');

export const DataProvider = ({ children }) => {
  const { addToast } = useToast();
  const { isAdmin } = useAuth();
  // Ref para leer isAdmin dentro de la suscripción sin recargar todo al iniciar/cerrar sesión
  const isAdminRef = useRef(isAdmin);
  useEffect(() => { isAdminRef.current = isAdmin; }, [isAdmin]);

  const [materiales, setMateriales] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [comunicados, setComunicados] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [trayectoria, setTrayectoria] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const recientes = [Query.orderDesc('$createdAt')];
    // Una entrada por colección: cómo cargarla, dónde guardarla y qué aviso mostrar al recibir una nueva
    const colecciones = [
      { id: COL_MATERIALES,  set: setMateriales,  queries: recientes, aviso: 'Nuevo recurso disponible' },
      { id: COL_EVALUACION,  set: setEvaluaciones, queries: recientes },
      { id: COL_FAMILIAS,    set: setComunicados, queries: recientes, aviso: '⚠️ Nuevo aviso a las familias', avisoTambienAdmin: true },
      { id: COL_GALERIA,     set: setFotos,       queries: recientes, aviso: 'Nueva foto en la galería' },
      { id: COL_TRAYECTORIA, set: setTrayectoria, queries: recientes },
      { id: COL_EVENTOS,     set: setEventos,     queries: [Query.orderAsc('fecha')], aviso: 'Nuevo evento en el calendario', ordenar: porFecha },
    ];

    Promise.all(colecciones.map(c => listAllDocuments(c.id, c.queries).then(c.set)))
      .catch((e) => {
        console.error('Error cargando datos:', e);
        if (e.message) addToast('Error listando documentos: ' + e.message, 'error');
      })
      .finally(() => setIsLoading(false));

    // Tiempo real: aplica altas, cambios y bajas que lleguen de Appwrite
    const unsub = client.subscribe(
      colecciones.map(c => `databases.${APPWRITE_DB}.collections.${c.id}.documents`),
      ({ events, payload }) => {
        const evento = events[0] || '';
        const colId = payload.$collectionId || evento.split('.')[3];
        const tipo = evento.split('.').pop(); // create, update, delete
        const c = colecciones.find(x => x.id === colId);
        if (!c) return;

        if (tipo === 'create') {
          c.set(prev => {
            if (prev.some(x => x.$id === payload.$id)) return prev;
            return c.ordenar ? [...prev, payload].sort(c.ordenar) : [payload, ...prev];
          });
          if (c.aviso && (c.avisoTambienAdmin || !isAdminRef.current)) addToast(c.aviso);
        } else if (tipo === 'update') {
          c.set(prev => {
            const lista = prev.map(x => x.$id === payload.$id ? payload : x);
            return c.ordenar ? lista.sort(c.ordenar) : lista;
          });
        } else if (tipo === 'delete') {
          c.set(prev => prev.filter(x => x.$id !== payload.$id));
        }
      }
    );
    return () => unsub();
  }, []);

  const value = {
    materiales, setMateriales,
    evaluaciones, setEvaluaciones,
    comunicados, setComunicados,
    fotos, setFotos,
    trayectoria, setTrayectoria,
    eventos, setEventos,
    isLoading,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
