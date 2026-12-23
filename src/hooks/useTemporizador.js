import { useCallback, useEffect, useRef, useState } from 'react';
import { situar } from '../lib/rotaciones';
import { callar, prepararSonido, sonar } from '../lib/sonidos';

const SONIDO_AL_ENTRAR = { estacion: 'empezar', recogida: 'recoger' };
const PARADO = { fases: [], indice: 0, fin: 0, restante: 0, estado: 'parado' };

// estado: parado · corriendo · pausado · terminado. «restante» va en milisegundos.
export function useTemporizador(conSonido) {
  const [sesion, setSesion] = useState(PARADO);
  const actual = useRef(sesion);
  const sonido = useRef(conSonido);
  sonido.current = conSonido;

  const cambiar = useCallback((cambios) => {
    actual.current = { ...actual.current, ...cambios };
    setSesion(actual.current);
  }, []);
  const avisar = (nombre) => { if (nombre && sonido.current) sonar(nombre); };

  const paso = useCallback(() => {
    const s = actual.current;
    if (s.estado !== 'corriendo') return;
    const ahora = Date.now();
    const donde = situar(s.fases, s.indice, s.fin, ahora);
    if (!donde) {
      cambiar({ estado: 'terminado', restante: 0 });
      avisar('final');
      return;
    }
    const restante = donde.fin - ahora;
    const fase = s.fases[donde.indice];
    if (donde.indice !== s.indice) avisar(SONIDO_AL_ENTRAR[fase.tipo]);
    else if (fase.tipo !== 'recogida' && fase.segundos > 60 && s.restante > 60000 && restante <= 60000) avisar('aviso');
    cambiar({ ...donde, restante });
  }, [cambiar]);

  useEffect(() => {
    if (sesion.estado !== 'corriendo') return;
    const reloj = setInterval(paso, 200);
    document.addEventListener('visibilitychange', paso);
    return () => { clearInterval(reloj); document.removeEventListener('visibilitychange', paso); };
  }, [sesion.estado, paso]);

  // El aviso se corta al silenciar, pausar o salir de la página
  useEffect(() => { if (!conSonido || sesion.estado === 'pausado' || sesion.estado === 'parado') callar(); }, [conSonido, sesion.estado]);
  useEffect(() => callar, []);

  // Evita que la pantalla se apague mientras corre el tiempo
  useEffect(() => {
    if (sesion.estado !== 'corriendo' || !navigator.wakeLock) return;
    let bloqueo = null, activo = true;
    const pedir = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const nuevo = await navigator.wakeLock.request('screen');
        if (activo) bloqueo = nuevo; else nuevo.release();
      } catch { /* batería baja o no permitido */ }
    };
    pedir();
    document.addEventListener('visibilitychange', pedir);
    return () => { activo = false; document.removeEventListener('visibilitychange', pedir); bloqueo?.release().catch(() => {}); };
  }, [sesion.estado]);

  const irA = (indice) => {
    const s = actual.current;
    if (indice < 0) return;
    if (indice >= s.fases.length) { cambiar({ estado: 'terminado', restante: 0 }); avisar('final'); return; }
    const restante = s.fases[indice].segundos * 1000;
    cambiar({ indice, restante, fin: Date.now() + restante });
    if (indice !== s.indice) avisar(SONIDO_AL_ENTRAR[s.fases[indice].tipo]);
  };

  return {
    ...sesion,
    empezar: (fases) => {
      prepararSonido();
      const restante = fases[0].segundos * 1000;
      cambiar({ fases, indice: 0, restante, fin: Date.now() + restante, estado: 'corriendo' });
      avisar('empezar');
    },
    pausar: () => { if (actual.current.estado === 'corriendo') cambiar({ estado: 'pausado', restante: Math.max(0, actual.current.fin - Date.now()) }); },
    seguir: () => { prepararSonido(); if (actual.current.estado === 'pausado') cambiar({ estado: 'corriendo', fin: Date.now() + actual.current.restante }); },
    siguiente: () => irA(actual.current.indice + 1),
    // Como en un reproductor: vuelve al principio de la fase y, si acaba de empezar, a la anterior
    anterior: () => { const s = actual.current; irA(s.fases[s.indice].segundos * 1000 - s.restante < 3000 ? Math.max(0, s.indice - 1) : s.indice); },
    masMinuto: () => { const s = actual.current; cambiar({ fin: s.fin + 60000, restante: s.restante + 60000 }); },
    terminar: () => cambiar(PARADO),
  };
}
