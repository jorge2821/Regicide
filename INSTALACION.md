# Instalar Regicide Boss Tracker en tu iPhone (gratis, sin Mac)

Tiempo aproximado: 15 minutos. Puedes hacerlo todo desde un ordenador (Windows vale) o incluso desde el propio iPhone.

---

## 1. Descargar el proyecto

1. Descarga `regicide-boss-tracker.zip`.
2. Descomprímelo (doble clic en Windows o Mac). Tendrás una carpeta con `index.html`, `app.js`, la carpeta `icons`, etc.

## 2. Crear una cuenta de GitHub (si no tienes)

1. Entra en **https://github.com** y pulsa **Sign up**.
2. Escribe tu email, una contraseña y un **nombre de usuario**. Apúntalo: formará parte de la dirección de tu app.
3. Verifica el email con el código que te envían. Con el plan gratuito basta.

## 3. Crear un repositorio

Un repositorio es una carpeta en GitHub.

1. Arriba a la derecha pulsa **+** → **New repository**.
2. En **Repository name** escribe: `regicide` (o el nombre que quieras, sin espacios).
3. Marca **Public**. GitHub Pages gratuito necesita repositorios públicos.
4. No marques nada más. Pulsa **Create repository**.

## 4. Subir los archivos

1. En la página del repositorio recién creado, pulsa el enlace **uploading an existing file**
   (o **Add file → Upload files**).
2. Abre la carpeta que descomprimiste, **selecciona todo su contenido** (no la carpeta en sí, sino lo que hay dentro, incluida la carpeta `icons`) y arrástralo a la ventana del navegador.
3. Espera a que se carguen todos los archivos. Comprueba que aparece `index.html` en la lista y que `icons` es una carpeta.
4. Abajo, pulsa **Commit changes**.

> Si al terminar ves `regicide-boss-tracker/index.html` (dentro de una subcarpeta) en vez de `index.html` directamente, has arrastrado la carpeta entera. Bórrala y repite el paso arrastrando su contenido.
>
> El archivo `.nojekyll` puede no verse al seleccionar (es «oculto»). No es imprescindible; la app funciona igual sin él.

## 5. Activar GitHub Pages

1. En el repositorio, pulsa **Settings** (pestaña con un engranaje).
2. En el menú de la izquierda, pulsa **Pages**.
3. En **Build and deployment → Source** elige **Deploy from a branch**.
4. En **Branch** elige **main** y la carpeta **/ (root)**. Pulsa **Save**.
5. Espera 1–2 minutos y recarga la página. Arriba aparecerá:
   **Your site is live at `https://TU-USUARIO.github.io/regicide/`**

Esa es la dirección de tu app. Ábrela en el ordenador para comprobar que carga.

## 6. Abrir la app en Safari del iPhone

1. En el iPhone, abre **Safari** (tiene que ser Safari; en iOS 16.4 o posterior también funcionan otros navegadores, pero Safari es lo más fiable).
2. Escribe la dirección `https://TU-USUARIO.github.io/regicide/`.
3. Espera a que cargue del todo (unos segundos). En ese momento la app se guarda en el iPhone para usarse sin conexión.

## 7. Añadirla a la pantalla de inicio

1. Pulsa el botón **Compartir** (el cuadrado con una flecha hacia arriba; según la versión de iOS está abajo, o en el menú **···**).
2. Desliza hacia abajo y pulsa **Añadir a pantalla de inicio**.
3. El nombre propuesto es **Boss Tracker**. Puedes cambiarlo. Pulsa **Añadir**.

Aparecerá el icono de la corona en tu pantalla de inicio. Al abrirlo se ve a pantalla completa, sin la barra de Safari.

## 8. Comprobar que funciona sin conexión

1. Abre la app **una vez con conexión** desde el icono y espera unos segundos.
2. Ciérrala (desliza hacia arriba desde la parte inferior y descarta la app).
3. Activa el **Modo Avión**.
4. Abre la app desde el icono: debe cargar con normalidad. Aplica algo de daño, ciérrala y vuelve a abrirla: la partida sigue donde la dejaste.
5. Desactiva el Modo Avión.

Listo. La app ya no depende de ningún ordenador ni de Internet.

---

## Preguntas frecuentes

**¿Se borran mis partidas?**
Se guardan en el propio iPhone. Solo se pierden si eliminas la app de la pantalla de inicio o borras los datos de Safari en Ajustes.

**He cambiado algo y no se actualiza en el iPhone.**
Sube la versión de `CACHE_VERSION` en `service-worker.js`. Luego abre la app con conexión, ciérrala y vuelve a abrirla.

**Alternativas a GitHub Pages** (también gratuitas):
- **Netlify Drop** (https://app.netlify.com/drop): arrastras la carpeta descomprimida y te da una dirección al momento. Es la opción más rápida; con cuenta gratuita, la web no caduca.
- **Cloudflare Pages**: también permite subir la carpeta directamente («Upload assets»).

Funcionan igual: abre la dirección que te den en Safari y sigue desde el paso 7.
