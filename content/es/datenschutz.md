# Aviso de privacidad

**Borrador editorial pendiente de revisión del operador. Los datos sobre el alojamiento y la conservación de los datos técnicos de conexión deben confirmarse antes de la aprobación.**

Fecha: 26 de noviembre de 2026

Este software es un proyecto de código abierto para su uso en el ámbito educativo.

TalkCreator procesa las entradas de tu proyecto localmente en el navegador. Al acceder al sitio web, los datos técnicos de conexión se transfieren al proveedor de alojamiento. Las entradas del proyecto no se envían junto con ellos.

## Responsable

Christian Haake  
Alte Ziegelei 7  
26197 Großenkneten  
Deutschland

E-Mail: apps@haak3.de

## 1. Almacenamiento local

Todo el contenido que introduces en TalkCreator (título del proyecto, preguntas, notas, listas de control, fuentes) permanece localmente en tu dispositivo. No hay ninguna base de datos para el contenido de los usuarios, ni cuentas de usuario, ni se envía tu contenido al operador.

El almacenamiento se realiza mediante las siguientes tecnologías del navegador:

- **IndexedDB** (entrada `interview-creator-session`): tu proyecto actual, para que esté disponible de nuevo en la próxima visita.
- **LocalStorage** (entrada `interview-creator-locale`): el idioma que has elegido. Los proyectos más antiguos guardados bajo la entrada `interview-creator-session` se adoptan en la primera carga.
- **Caché del service worker**: archivos técnicos de la aplicación (HTML, CSS, JavaScript), para que la aplicación también funcione sin conexión. Esta caché no contiene el contenido que introduces.

## 2. Eliminación de tus datos

Puedes eliminar tus datos en cualquier momento por tu propia cuenta:

- Con el botón **«Restablecer el proyecto»** del editor se elimina el proyecto actual y se sustituye por un proyecto de ejemplo.
- Si en tu navegador borras los datos del sitio web de esta página (cookies/datos del sitio web o «Borrar datos del navegador»), todos los datos almacenados localmente por TalkCreator se eliminan por completo.

## 3. Cookies y análisis

La aplicación en sí no instala cookies para perfiles de usuario ni publicidad. Para la medición técnica del alcance y del rendimiento, este sitio web utiliza Cloudflare Web Analytics. El script integrado se carga desde `static.cloudflareinsights.com` y envía datos de medición sin cookies publicitarios ni de seguimiento a `cloudflareinsights.com/cdn-cgi/rum`. Se pueden tratar la ruta de la página, el referente y datos del navegador y de rendimiento. Si el proveedor de alojamiento emplea mecanismos técnicos de seguridad adicionales en algún caso concreto, el operador debe comprobarlo en función de la configuración activa de Cloudflare. Más información: [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) y [política de privacidad de Cloudflare](https://www.cloudflare.com/privacypolicy/).

## 4. Archivos de proyecto (guardar / cargar / exportar)

Al guardar o exportar, la aplicación genera un archivo (JSON o Markdown) directamente en tu navegador y te lo ofrece como descarga. Al cargar, el archivo se lee únicamente de forma local en tu navegador. En ambos casos no se realiza ninguna transmisión a un servidor.

## 5. Alojamiento web

El sitio web se distribuye mediante Cloudflare Workers con archivos estáticos. Para la distribución y la seguridad técnica, Cloudflare procesa datos de conexión como la dirección IP y el momento de la consulta. Qué protocolos están activos, quién puede acceder a ellos y durante cuánto tiempo se conservan los datos debe comprobarlo el operador antes de aprobar este texto. Más información: [política de privacidad de Cloudflare](https://www.cloudflare.com/privacypolicy/).

## 6. Página externa de apoyo

La página de apoyo contiene un enlace a Buy Me a Coffee. Al mostrar la página, TalkCreator no envía datos del proyecto a este proveedor. Solo cuando abres el enlace externo tu navegador establece una conexión con Buy Me a Coffee; allí se aplican sus [política de privacidad](https://buymeacoffee.com/privacy-policy).

## 7. Tus derechos

El operador no almacena en un servidor propio el contenido de los proyectos que introduces. Los datos técnicos de conexión del alojamiento deben distinguirse de ello. Puedes dirigir tus preguntas sobre el tratamiento de datos y los derechos de los interesados a la dirección de contacto indicada arriba.
