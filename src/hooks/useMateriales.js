import { useEffect, useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { conCurso } from '../lib/cursos';
import { nombreActual } from '../lib/estaciones';
import { cargarMaterialesDrive, materialesDriveGuardados, DRIVE_MATERIALES_URL } from '../lib/materialesDrive';

// Todos los materiales, del más nuevo al más antiguo: los subidos a la web y los de la carpeta de Drive (si está configurada).
// De Drive se muestra al instante la última lista guardada y se sustituye cuando llega la actual.
export function useMateriales() {
  const { materiales, isLoading } = useData();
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

  const todos = useMemo(() => [...materiales.map(m => ({ ...m, categoria: nombreActual(m.categoria) })), ...materialesDrive]
    .map(conCurso).sort((a, b) => (b.$createdAt || '').localeCompare(a.$createdAt || '')), [materiales, materialesDrive]);

  return { todos, isLoading, cargandoDrive, errorDrive };
}
