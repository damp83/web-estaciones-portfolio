import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { DRIVE_MATERIALES_URL } from '../lib/materialesDrive';

// Oculta del menú las secciones que se han cargado bien y están vacías. El docente las ve siempre, para poder rellenarlas.
export function useEnlaces(enlaces) {
  const { isAdmin } = useAuth();
  const { vacias } = useData();
  if (isAdmin) return enlaces;
  return enlaces.filter(({ to }) => !vacias.includes(to) || (to === '/materiales' && DRIVE_MATERIALES_URL));
}
