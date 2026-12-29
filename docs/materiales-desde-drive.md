# Materiales desde una carpeta de Google Drive

Con esta opción, el profesorado deja los archivos en una carpeta de Drive y aparecen solos en la página **Materiales** de la web, en la estación que corresponda. No hace falta entrar en la web para subirlos.

Los materiales subidos desde la web (Appwrite) siguen funcionando igual; los de Drive se muestran junto a ellos con la etiqueta **Drive**.

La configuración se hace **una sola vez** y la debe hacer la persona propietaria de la carpeta.

---

## 1. Preparar la carpeta en Drive

1. En Google Drive, crea una carpeta, por ejemplo `Materiales – Estaciones de Aprendizaje`.
2. Dentro, crea una subcarpeta por estación. El nombre debe contener el de la estación (da igual mayúsculas, tildes o un número delante, como `1. Juegos de mesa`):
   - `Juegos de mesa` (también vale el nombre anterior, `Juego simbólico`)
   - `Lecto-escritura`
   - `Lógico-matemática`
   - `Mentalandia`
   - `Sabiómetro`

   Los archivos que estén sueltos en la carpeta principal, o en una subcarpeta con otro nombre, aparecen como **General** (se ven en el filtro «Todas»). Dentro de cada estación se pueden crear más subcarpetas: sus archivos cuentan para esa estación.
3. Comparte la **carpeta principal**:
   - Con los maestros que participan, como **Editor**, para que puedan añadir archivos.
   - En «Acceso general», elige **Cualquier persona con el enlace → Lector**. Así los archivos que se añadan dentro serán visibles para las familias.

> **Importante:** la web solo muestra archivos que cualquiera con el enlace puede abrir. Si un archivo no aparece, revisa cómo está compartido. Si vuestras cuentas son del centro o de la Consejería y no permiten compartir con «Cualquier persona con el enlace», esta opción no funcionará para las familias: comprobadlo antes abriendo un archivo en una ventana de incógnito.

4. Abre la carpeta principal y copia su **ID**: es lo que aparece en la dirección del navegador después de `/folders/`.
   Ejemplo: en `https://drive.google.com/drive/folders/1AbCdEfGhIjK` el ID es `1AbCdEfGhIjK`.

## 2. Crear el script de Google

1. Entra en <https://script.google.com> con la misma cuenta de Google y pulsa **Nuevo proyecto**.
2. Ponle un nombre, por ejemplo `Materiales Estaciones de Aprendizaje`.
3. Borra el contenido del archivo `Código.gs` y pega el contenido de [`drive/materiales-drive.gs`](../drive/materiales-drive.gs).
4. En la línea `const CARPETA_ID = 'PEGA_AQUI_EL_ID_DE_LA_CARPETA';` sustituye el texto por el ID del paso 1.4 (dentro de las comillas).
5. Recomendado, para que el script solo pueda **leer** tu Drive:
   1. En **Configuración del proyecto** (rueda dentada), activa **Mostrar el archivo de manifiesto «appsscript.json» en el editor**.
   2. Abre `appsscript.json` y añade la línea `oauthScopes`, de modo que quede así (respeta la zona horaria que ya tenga):

      ```json
      {
        "timeZone": "Europe/Madrid",
        "dependencies": {},
        "exceptionLogging": "STACKDRIVER",
        "runtimeVersion": "V8",
        "oauthScopes": [
          "https://www.googleapis.com/auth/drive.readonly",
          "https://www.googleapis.com/auth/script.scriptapp"
        ]
      }
      ```
6. Pulsa **Guardar**.
7. Arriba, elige la función **probar** y pulsa **Ejecutar**. Google pedirá permiso para leer tus archivos de Drive: acéptalo. Si sale el aviso «Google no ha verificado esta aplicación», pulsa **Configuración avanzada → Ir a … (no seguro)**: es tu propio script.
8. En el **Registro de ejecución** verás la lista de archivos que se publicarán y cuántos se quedan fuera por no estar compartidos.

## 3. Publicarlo

1. Pulsa **Implementar → Nueva implementación**.
2. En «Seleccionar tipo» (rueda dentada), elige **Aplicación web**.
3. Configura:
   - **Ejecutar como:** Yo.
   - **Quién tiene acceso:** Cualquier usuario.
4. Pulsa **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).

El script solo devuelve la lista de archivos ya compartidos con «Cualquier persona con el enlace» (título, descripción, estación, tipo, fecha y enlace). No da acceso a nada más de tu Drive.

## 4. Conectarlo con la web (Vercel)

1. En Vercel, abre el proyecto y ve a **Settings → Environment Variables**.
2. Añade la variable `VITE_DRIVE_MATERIALES_URL` con la URL del paso 3.4.
3. Ve a **Deployments**, abre el último despliegue y pulsa **Redeploy**: las variables solo se aplican al construir la web.

## 5. Carga más rápida (recomendado)

Para que nadie tenga que esperar a que el script recorra Drive al abrir la web:

1. En el editor del script, elige la función **instalarActualizacionAutomatica** y pulsa **Ejecutar** (solo una vez). Si pide un permiso nuevo («ejecutar cuando no estés presente»), acéptalo.
2. Desde ese momento, Google renueva la lista en segundo plano: cada 5 minutos si hay pocos archivos y más despacio si hay muchos, para no pasar del tiempo diario que Google permite. Al ejecutar **probar**, el registro dice cada cuánto.

Para desactivarlo, ejecuta **quitarActualizacionAutomatica**. Si en el paso 2.5 restringiste los permisos con `oauthScopes`, asegúrate de que incluye también `https://www.googleapis.com/auth/script.scriptapp`; sin él, el activador no se puede crear.

Además, cada navegador guarda la última lista recibida: a partir de la segunda visita los materiales aparecen al instante y se actualizan solos unos segundos después.

## Uso diario

- **Añadir un material:** arrástralo a la subcarpeta de su estación. Aparece en la web en unos **5 minutos** (algo más si la carpeta tiene cientos de archivos). Para verlo al momento, ejecuta **vaciarCache** en el script. Caben hasta 2000 archivos.
- **Subcarpetas:** dentro de cada estación se pueden crear subcarpetas (hasta 3 niveles), por ejemplo `Lecto-escritura / Fichas de trazo / Vocales`. En la web, cada tarjeta muestra su carpeta y, al elegir una estación, aparece una segunda fila de botones para ver solo una subcarpeta. Se puede enlazar directamente: `/materiales?estacion=Lecto-escritura&carpeta=Fichas de trazo`.
- **Título:** es el nombre del archivo, sin la extensión. Ponle un nombre claro, por ejemplo `Regletas – sumas hasta 10.pdf`.
- **Descripción (opcional):** en Drive, selecciona el archivo, abre **Información del archivo → Detalles** y escribe la descripción.
- **Cambiar o retirar un material:** edítalo, muévelo o bórralo en Drive. Desde la web no se pueden editar ni borrar los materiales de Drive.
- Sirven PDF, Documentos, Presentaciones, Hojas de cálculo, archivos de Word o PowerPoint, imágenes, vídeos y accesos directos.

## Si cambias el script más adelante

Después de modificar el código, publica una versión nueva sin cambiar la dirección: **Implementar → Gestionar implementaciones → editar (lápiz) → Versión: Nueva versión → Implementar**. Si creas una implementación nueva, cambiará la URL y habrá que actualizarla en Vercel.

## Si se usa una unidad compartida

También funciona con una **unidad compartida** de Google Workspace (el ID se copia igual, de la dirección de la unidad o de la carpeta). Pero en las unidades compartidas hay dos ajustes que pueden impedir que las familias vean los archivos:

- **Configuración de la unidad compartida** (clic derecho en la unidad → *Configuración de la unidad compartida*): debe estar permitido compartir con personas que no son miembros y con personas ajenas a la organización.
- **Política de la organización:** el administrador del dominio puede tener bloqueado compartir fuera del centro. Si en «Acceso general» no aparece la opción **Cualquier persona con el enlace**, solo el administrador lo puede cambiar. En ese caso, crea la carpeta en una cuenta de Google que sí lo permita.

## Actualizar el script a la versión actual

La versión actual permite descargar los archivos desde el planificador semanal (`/planificador`) y admite hasta 2000 archivos; las anteriores, 500. Para actualizar:

1. Abre el script y **copia tu `CARPETA_ID`** en un sitio aparte.
2. Borra todo el código, pega el de [`drive/materiales-drive.gs`](../drive/materiales-drive.gs) y vuelve a poner tu `CARPETA_ID` entre las comillas. Guarda.
3. Ejecuta **probar**: debe decir cuántos archivos se publican.
4. Publica una **versión nueva** (ver «Si cambias el script más adelante»).
5. Ejecuta **instalarActualizacionAutomatica**.
6. Comprueba: abre la URL que termina en `/exec` añadiendo al final `?archivo=prueba`. Debe mostrar `{"error":"no-publicado"}`. Si sale la lista de materiales, la web sigue usando la versión antigua.

La descarga solo entrega archivos que ya están publicados en la web. Los vídeos y los archivos de más de 20 MB no se descargan.

## Si algo no funciona

- **No aparece un archivo:** ejecuta **probar** en el editor del script. El registro indica, archivo por archivo, si se publica, si no (y con qué acceso está compartido) o si da error. Después ejecuta **vaciarCache** para que la web lo vea al momento.
- **Has cambiado el código del script:** publica una versión nueva (ver el apartado anterior); si no, la web sigue usando la versión antigua.
- **Comprobar lo que recibe la web:** abre la URL `/exec` en una ventana de incógnito. Debe mostrar un texto que empieza por `{"actualizado":` con la lista de materiales. Si pide iniciar sesión, la implementación no está en «Cualquier usuario».
- **Aparece en «General» y no en su estación:** revisa el nombre de la subcarpeta.
- **El docente ve el aviso «No se han podido cargar los materiales de la carpeta de Drive»:** revisa que la implementación esté en «Cualquier usuario» y que la URL de Vercel termine en `/exec`.

## Indicar el curso

La web reconoce el curso de cada archivo para el filtro «Infantil / 1.º de Primaria / 2.º de Primaria». Basta con una de estas opciones:

- **Subcarpeta** dentro de la estación con el nombre del curso: `Infantil`, `1.º` o `2.º de Primaria`.
- **Nombre del archivo** con el curso completo: `Sumas 2.º de Primaria`.
- **Descripción del archivo** (en Drive: Detalles → Descripción), con una última línea como `Curso: 1.º, 2.º`. Esta tiene prioridad sobre las otras dos y no se muestra en la web.

No hace falta cambiar el script.
