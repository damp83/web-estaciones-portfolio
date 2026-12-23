import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { listAllDocuments, client, APPWRITE_DB, COL_MATERIALES, COL_EVALUACION, COL_GALERIA, COL_TRAYECTORIA } from '../lib/appwrite';
import { Query } from 'appwrite';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const { addToast } = useToast();
  const { isAdmin } = useAuth();
  // Ref para leer isAdmin dentro de la suscripción sin recargar todo al iniciar/cerrar sesión
  const isAdminRef = useRef(isAdmin);
  useEffect(() => { isAdminRef.current = isAdmin; }, [isAdmin]);

  const [materiales, setMateriales] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [trayectoria, setTrayectoria] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rutasCargadas, setRutasCargadas] = useState([]); // secciones que han respondido sin error

  useEffect(() => {
    const recientes = [Query.orderDesc('$createdAt')];
    // Una entrada por colección: cómo cargarla, dónde guardarla y qué aviso mostrar al recibir una nueva
    const colecciones = [
      { id: COL_MATERIALES, ruta: '/materiales', nombre: 'Materiales',  set: setMateriales,  queries: recientes, aviso: 'Nuevo recurso disponible' },
      { id: COL_EVALUACION, ruta: '/evaluacion', nombre: 'Evaluación',  set: setEvaluaciones, queries: recientes },
      { id: COL_GALERIA, ruta: '/galeria', nombre: 'Galería',     set: setFotos,       queries: recientes, aviso: 'Nueva foto en la galería' },
      { id: COL_TRAYECTORIA, ruta: '/trayectoria', nombre: 'Trayectoria', set: setTrayectoria, queries: recientes },
    ];

    // Cada sección se carga por separado: si una falla, las demás se muestran igualmente
    Promise.allSettled(colecciones.map(c => listAllDocuments(c.id, c.queries).then(c.set)))
      .then(resultados => {
        setRutasCargadas(colecciones.filter((_, i) => resultados[i].status === 'fulfilled').map(c => c.ruta));
        const fallos = resultados
          .map((r, i) => (r.status === 'rejected' ? { nombre: colecciones[i].nombre, error: r.reason } : null))
          .filter(Boolean);
        fallos.forEach(f => console.error(`Error cargando «${f.nombre}»:`, f.error));
        if (fallos.length) {
          const detalle = fallos.map(f => `${f.nombre} (${f.error?.message || 'error desconocido'})`).join('; ');
          addToast(`No se pudo cargar: ${detalle}`, 'error');
        }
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
            return [payload, ...prev];
          });
          if (c.aviso && !isAdminRef.current) addToast(c.aviso);
        } else if (tipo === 'update') {
          c.set(prev => prev.map(x => x.$id === payload.$id ? payload : x));
        } else if (tipo === 'delete') {
          c.set(prev => prev.filter(x => x.$id !== payload.$id));
        }
      }
    );
    return () => unsub();
  }, []);

  // Secciones sin contenido: el menú las oculta a los visitantes («Quiénes somos» siempre muestra el equipo)
  const listas = { '/materiales': materiales, '/evaluacion': evaluaciones, '/galeria': fotos };
  const vacias = rutasCargadas.filter(ruta => listas[ruta]?.length === 0);

  const value = {
    materiales, setMateriales,
    evaluaciones, setEvaluaciones,
    fotos, setFotos,
    trayectoria, setTrayectoria,
    isLoading, vacias,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
