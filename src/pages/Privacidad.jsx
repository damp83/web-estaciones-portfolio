import React from 'react';
import { CORREO_CONTACTO } from '../lib/sitio';
import { CREADOR_WEB, INICIADORES } from '../lib/equipo';

const enlace = 'font-bold text-indigo-600 dark:text-indigo-400 underline';
const Seccion = ({ titulo, children }) => (
  <section>
    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">{titulo}</h2>
    <div className="space-y-3">{children}</div>
  </section>
);

export default function Privacidad() {
  const correo = <a href={`mailto:${CORREO_CONTACTO}`} className={enlace}>{CORREO_CONTACTO}</a>;
  return (
    <div className="max-w-3xl space-y-8 text-slate-600 dark:text-slate-300 leading-relaxed [&_p]:text-left">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Privacidad</h1>
      <Seccion titulo="Quién gestiona esta web">
        <p>Es un proyecto docente del CEIP La Arboleda (Murcia), iniciado por {INICIADORES}. La web la ha creado {CREADOR_WEB}. Para cualquier duda, escribe a {correo}.</p>
      </Seccion>
      <Seccion titulo="Qué datos usamos">
        <p><strong>Visitas.</strong> Contamos las visitas y la velocidad de carga con las herramientas de Vercel, que no usan cookies. No sirven para saber quién eres.</p>
        <p><strong>Correo.</strong> Si nos escribes, usamos tu dirección y tu mensaje solo para responderte.</p>
        <p><strong>Tu navegador.</strong> Guarda tus preferencias, como el modo oscuro o el tamaño del texto, lo que escribes en el temporizador, el planificador semanal y el plan para un sustituto, y la lista de materiales, para que la web cargue antes. Esa información no sale de tu dispositivo.</p>
        <p><strong>Planes para un sustituto.</strong> Si envías un plan, lo que has escrito va dentro del propio enlace. No guardamos ninguna copia, pero lo verá cualquiera que tenga el enlace.</p>
        <p><strong>Acceso de docentes.</strong> Quien inicia sesión para publicar contenidos usa una cuenta, y su navegador guarda la sesión abierta. Para leer y descargar no hace falta registrarse.</p>
      </Seccion>
      <Seccion titulo="Servicios que utilizamos">
        <p>La web está alojada en Vercel. Los contenidos se guardan en Appwrite y algunos materiales, en Google Drive, que también envía las miniaturas y la vista previa de esos documentos. Estos proveedores reciben datos técnicos, como la dirección IP, para poder enviarte las páginas. Si abres un archivo de Drive o envías un enlace por WhatsApp, se aplican las condiciones de esos servicios.</p>
      </Seccion>
      <Seccion titulo="Imágenes del alumnado">
        <p>Si apareces tú, o tu hijo o hija, en una imagen y quieres que la retiremos, escríbenos a {correo} y la quitaremos.</p>
      </Seccion>
      <Seccion titulo="Tus derechos">
        <p>Puedes pedirnos acceder a tus datos, corregirlos o borrarlos, limitar su uso u oponerte a él, escribiendo al mismo correo. Si no quedas conforme con la respuesta, puedes reclamar ante la <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className={enlace}>Agencia Española de Protección de Datos</a>.</p>
      </Seccion>
    </div>
  );
}
