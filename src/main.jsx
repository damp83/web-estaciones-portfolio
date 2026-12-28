import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import '@fontsource-variable/nunito/wght.css';
import '@fontsource-variable/nunito/wght-italic.css';
import '@fontsource-variable/outfit/wght.css';
import './index.css';
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/react"

// Quita el antiguo service worker (avisos push y caché) a quien ya lo tuviera instalado
navigator.serviceWorker?.getRegistrations?.().then(rs => rs.forEach(r => r.unregister())).catch(() => {});

// En las estadísticas no se envía lo que va detrás de «#»: los enlaces de los planes llevan ahí lo que ha escrito el docente
const sinAlmohadilla = (evento) => ({ ...evento, url: evento.url.split('#')[0] });

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Analytics beforeSend={sinAlmohadilla} />
    <SpeedInsights beforeSend={sinAlmohadilla} />
  </React.StrictMode>
);
