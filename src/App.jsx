import React, { Suspense, lazy, useEffect, useLayoutEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';

// Providers
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { PresentationProvider, usePresentation } from './context/PresentationContext';

// Components Core
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoginModal from './components/ui/LoginModal';
import InstallWebAppBanner from './components/ui/InstallWebAppBanner';
import PresentationOverlay from './components/ui/PresentationOverlay';
import { Loader2 } from 'lucide-react';
import OneSignal from 'react-onesignal';
import { cargarMaterialesDrive } from './lib/materialesDrive';

// Los materiales de Drive se piden nada más abrir la web, para que estén listos al entrar en Materiales
cargarMaterialesDrive().catch(() => {});

let oneSignalStarted = false;

// Lazy Loaded Pages (Code Splitting)
const Inicio = lazy(() => import('./pages/Inicio'));
const Trayectoria = lazy(() => import('./pages/Trayectoria'));
const Metodologia = lazy(() => import('./pages/Metodologia'));
const Materiales = lazy(() => import('./pages/Materiales'));
const Evaluacion = lazy(() => import('./pages/Evaluacion'));
const Familias = lazy(() => import('./pages/Familias'));
const Galeria = lazy(() => import('./pages/Galeria'));
const Llevatelo = lazy(() => import('./pages/Llevatelo'));

// Elegant Lazy Loading Fallback
const LoadingFallback = () => (
  <div className="w-full flex items-center justify-center p-20 min-h-[50vh]">
    <div className="flex flex-col items-center gap-4 animate-pulse">
      <div className="p-4 bg-indigo-50 dark:bg-slate-800 rounded-full">
         <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />
      </div>
      <p className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-sm">Cargando...</p>
    </div>
  </div>
);

// Animated Route Wrapper
const AnimatedRoutes = () => {
  const location = useLocation();
  const tipoNavegacion = useNavigationType();

  // Cada página nueva empieza por arriba; con «Atrás» el navegador recupera la posición
  useLayoutEffect(() => {
    if (tipoNavegacion !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);
  
  return (
    <div key={location.pathname} className="w-full relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">
      <Suspense fallback={<LoadingFallback />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Inicio />} />
          <Route path="/trayectoria" element={<Trayectoria />} />
          <Route path="/metodologia" element={<Metodologia />} />
          <Route path="/materiales" element={<Materiales />} />
          <Route path="/evaluacion" element={<Evaluacion />} />
          <Route path="/familias" element={<Familias />} />
          <Route path="/galeria" element={<Galeria />} />
          <Route path="/llevatelo" element={<Llevatelo />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
};

function AppContent() {
  const { isPresenting } = usePresentation();

  useEffect(() => {
    // StrictMode monta los efectos dos veces en desarrollo: inicializar solo una vez
    if (oneSignalStarted) return;
    oneSignalStarted = true;
    OneSignal.init({
      appId: "9a560765-cebf-4a18-a541-005169a8e213",
      allowLocalhostAsSecureOrigin: true,
      notifyButton: {
        enable: true,
        displayPredicate: () => OneSignal.Notifications.isPushSupported(),
      },
      // Pedir permiso tras unos segundos y a partir de la 2ª página vista,
      // en lugar de nada más entrar en cada visita
      promptOptions: {
        slidedown: {
          prompts: [{ type: 'push', autoPrompt: true, delay: { pageViews: 2, timeDelay: 15 } }],
        },
      },
    }).catch((error) => console.error('OneSignal initialization failed:', error));
  }, []);

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 antialiased selection:bg-indigo-500/30 overflow-x-hidden relative flex flex-col ${isPresenting ? 'bg-[#05070A]' : 'bg-mesh-light'}`}>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[300] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-indigo-600 focus:text-white focus:font-bold focus:shadow-lg">Saltar al contenido</a>
      <Navbar />
      
      <main id="contenido" tabIndex={-1} className={`focus:outline-none flex-1 w-full transition-all duration-700 mx-auto px-4 sm:px-6 lg:px-8 flex flex-col ${isPresenting ? 'py-0 max-w-none' : 'py-8 md:py-16 max-w-7xl'}`}>
        <AnimatedRoutes />
      </main>

      {!isPresenting && <Footer />}
      <LoginModal />
      {!isPresenting && <InstallWebAppBanner />}
      <PresentationOverlay />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <DataProvider>
            <PresentationProvider>
              <Router>
                 <AppContent />
              </Router>
            </PresentationProvider>
          </DataProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
