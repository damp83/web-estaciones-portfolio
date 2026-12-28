import { NOMBRES_ESTACIONES } from '../lib/estaciones';
import { TAREAS } from '../lib/tareas';
import { DOC, NO_HOY } from '../lib/planSustitucion';
import { useMateriales } from './useMateriales';

// Prepara lo que necesitan las hojas del plan: estaciones de hoy, documentos elegidos, equipos y turnos
export function useHojaPlan(plan) {
  const { todos: materiales, isLoading, cargandoDrive, errorDrive } = useMateriales();
  const cargando = isLoading || cargandoDrive;
  const buscarDoc = (eleccion) => materiales.find(m => DOC + m.$id === eleccion);

  let faltan = 0;
  const estaciones = NOMBRES_ESTACIONES.filter(n => plan.estaciones[n].eleccion !== NO_HOY).map(n => {
    const e = plan.estaciones[n];
    const ids = e.eleccion.startsWith(DOC) ? [e.eleccion, ...e.mas] : [];
    const documentos = ids.map(buscarDoc).filter(Boolean);
    faltan += ids.length - documentos.length;
    return { nombre: n, tarea: TAREAS.find(t => t.slug === e.eleccion), documentos, que: e.que, material: e.material };
  });
  const hasta = Math.min(plan.hasta, estaciones.length), desde = Math.min(plan.desde, hasta);
  const equipos = plan.equipos.slice(0, estaciones.length).map((e, i) => e.trim() || `Equipo ${i + 1}`);

  const aviso = cargando ? 'Cargando los documentos subidos…'
    : errorDrive ? 'No se han podido cargar los documentos de Drive. Recarga la página para intentarlo de nuevo.'
      : faltan ? 'Falta algún documento elegido: puede que se haya borrado de Materiales.' : '';
  return { hoja: { plan, estaciones, equipos, desde, hasta }, materiales, buscarDoc, cargando, faltan, aviso };
}
