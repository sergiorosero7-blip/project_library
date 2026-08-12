# Guía de ejecución — Biblioteca Virtual

Este documento explica paso a paso cómo dejar el proyecto corriendo en tu máquina (backend en Node/Express + MySQL, y frontend estático), y qué corregí en el código para que funcione correctamente.

---

## 1. Requisitos previos

- **Node.js 18 o superior** (no v16: `loginController.js` usa la función `fetch` global, disponible desde Node 18).
- **MySQL** corriendo localmente (por ejemplo con Laragon, XAMPP o el propio MySQL Server).
- Extensión **Live Server** de VS Code (o cualquier servidor estático) para abrir el frontend.
- (Opcional, solo si quieres que funcione la recuperación de contraseña por correo) una cuenta de Gmail con verificación en 2 pasos y una "contraseña de aplicación".

---

## 2. Base de datos

El script está en `backend/database/biblioteca.sql`. Crea la base de datos importando ese archivo:

```bash
mysql -u root -p < backend/database/biblioteca.sql
```

Esto crea la base `biblioteca_virtual` con las tablas `usuarios`, `titulos`, `ejemplares`, `prestamos` y `admins`, e inserta un administrador por defecto:

- **Usuario:** `admin`
- **Contraseña:** `12345`

> El modelo separa "título" (el libro en catálogo) de "ejemplar" (cada copia física). Por eso en el frontend, después de crear un libro, debes agregarle al menos un ejemplar desde el botón **Ejemplares** para que pueda prestarse.

---

## 3. Backend

```bash
cd backend
npm install
node server.js
```

Si todo está bien configurado verás en la terminal:

```
Servidor ejecutándose en el puerto 3001
Base de datos conectada
```

La configuración de conexión y variables de entorno vive en `backend/.env` (ya viene creado y listo para desarrollo local, no hace falta tocarlo para probar el proyecto). Si tu MySQL tiene otro usuario/contraseña/puerto, ajústalo ahí:

```
PORT=3001
FRONTEND_URL=http://localhost:5500
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=biblioteca_virtual
RECAPTCHA_SECRET=
EMAIL_USUARIO=admin@localhost
EMAIL_CLAVE=admin
```

- `RECAPTCHA_SECRET` vacío es intencional para desarrollo local: así el backend **no** intenta validar el captcha contra Google (ver sección de errores corregidos, punto 2). Solo complétalo con una clave secreta real de Google reCAPTCHA v3 si vas a desplegar el proyecto en producción.
- `EMAIL_USUARIO` / `EMAIL_CLAVE` solo se usan para el envío de correos de "olvidé mi contraseña". Con los valores de ejemplo esa función en particular no enviará correos reales (el resto del sistema no depende de esto). Si la necesitas, coloca ahí un Gmail real con contraseña de aplicación de 16 dígitos.

---

## 4. Frontend

El frontend es HTML/CSS/JS estático, sin build. Ábrelo con Live Server:

1. En VS Code, clic derecho sobre `frontend/login.html` → **Open with Live Server**.
2. Debe abrir en `http://localhost:5500/frontend/login.html` (la URL del backend en `frontend/js/config.js` ya apunta a `http://localhost:3001`, y el backend ya acepta ese origen por CORS).
3. Inicia sesión con `admin` / `12345`.

---

## 5. Errores que encontré y corregí

1. **`index.html` no cargaba `js/app.js` (bug crítico — el dashboard nunca funcionaba).**
   `dashboard.js` valida la sesión con `window.isSesionActiva()`, función que se define en `app.js`. Como `index.html` solo cargaba `config.js` y `dashboard.js`, esa función no existía, así que la condición `!window.isSesionActiva || !window.isSesionActiva()` siempre daba `true` y la página **redirigía a `login.html` en bucle**, incluso después de iniciar sesión correctamente. Además, el botón "Cerrar sesión" llamaba a `cerrarSesion()`, tampoco definida ahí. Se corrigió agregando `<script src="js/app.js"></script>` antes de `dashboard.js`.

2. **El `.env` traía un `RECAPTCHA_SECRET` de relleno (`demo_recaptcha_secret`) que rompía el login.**
   `login.html` carga el script real de Google reCAPTCHA con una clave de sitio real, así que en el navegador sí se genera un token de captcha válido. Pero el backend, al recibir ese token, intentaba verificarlo contra la API de Google usando un `RECAPTCHA_SECRET` inventado — Google siempre respondía que la verificación era inválida, y el login fallaba siempre con "Verificación de seguridad fallida". Se corrigió dejando `RECAPTCHA_SECRET` vacío en desarrollo, con lo cual el backend omite esa verificación (así está diseñado el código: `if (RECAPTCHA_SECRET && !captcha)`).

3. **El `readme.md` pedía Node v16**, pero `loginController.js` usa `fetch(...)` global (disponible desde Node 18). Con Node 16 el login habría fallado con `fetch is not defined` en cuanto se activara la verificación de reCAPTCHA. Ya lo indiqué arriba como Node 18+.

Todo lo demás (rutas, controladores, consultas SQL, CORS, formularios del frontend) lo revisé y está correctamente enlazado: los endpoints de `libros`/`titulos`/`ejemplares`/`usuarios`/`prestamos`/`login` coinciden entre frontend y backend, y los IDs usados en el JavaScript existen en cada HTML.

### Limitación conocida (no bloquea el uso normal)

El flujo de "olvidé mi contraseña" envía un correo con un enlace a `frontend/restablecer.html`, pero ese archivo no viene incluido en el proyecto. El login normal no se ve afectado; solo evita usar esa opción hasta crear esa página, o dime si quieres que te la construya.

---

## 6. Estructura del proyecto

```
proyecto/
├── backend/
│   ├── config/db.js          # Conexión MySQL (usa variables de .env)
│   ├── controllers/          # Lógica de negocio por entidad
│   ├── database/biblioteca.sql
│   ├── routes/                # Endpoints de la API (/api/...)
│   ├── .env                   # Variables de entorno (ya configurado para local)
│   └── server.js              # Arranque del servidor (puerto 3001)
└── frontend/
    ├── css/estilos.css
    ├── js/
    │   ├── config.js          # URL base de la API
    │   ├── app.js              # Sesión + helpers compartidos
    │   ├── login.js / dashboard.js / libros.js / usuarios.js / prestamos.js / reportes.js
    ├── login.html
    ├── index.html              # Dashboard (requiere sesión activa)
    ├── libros.html
    ├── usuarios.html
    ├── prestamos.html
    └── reportes.html
```
