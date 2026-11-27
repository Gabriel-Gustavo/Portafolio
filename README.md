# Portafolio de Gustavo Gonzalez

- **Frontend:** React + Vite (HTML, CSS y JavaScript), en `frontend/`.
- **Backend:** Python (FastAPI), en `backend/`. Recibe el formulario de contacto, lo manda a tu Gmail y sirve el sitio ya compilado.
```
Portafolio/
├── frontend/                     sitio (React + Vite)
│   ├── index.html
│   ├── public/                   se publica tal cual, en la raíz del sitio
│   │   ├── img/
│   │   │   ├── foto-perfil.jpg
│   │   │   ├── logo-tres-de-febrero.png
│   │   │   ├── favicon.svg
│   │   │   └── proyectos/        capturas de los proyectos
│   │   └── docs/
│   │       └── CV-Gustavo-Gonzalez-Desarrollador.pdf
│   └── src/
│       ├── main.jsx              punto de entrada: carga los estilos y monta la app
│       ├── App.jsx               arma la página con las secciones
│       ├── data/content.js       textos, links, proyectos y formación: editá acá el contenido
│       ├── components/
│       │   ├── layout/           Header y Footer
│       │   ├── sections/         una sección de la página por archivo (y el carrusel de Experiencia)
│       │   └── effects/          fondos animados de circuitos (Sobre mí y Contacto)
│       ├── hooks/                useReveal (animación al aparecer) y usePointerGlow (brillo del mouse)
│       └── css/                  un archivo por parte de la página; el orden de carga está en main.jsx
├── backend/                      API en Python (FastAPI)
│   ├── app/
│   │   ├── main.py               rutas: POST /api/contact y GET /api/health; sirve el sitio compilado
│   │   ├── config.py             lee las variables del .env
│   │   ├── validation.py         validación de campos y del adjunto
│   │   ├── mailer.py             armado y envío del mail por SMTP
│   │   └── security.py           encabezados de seguridad, límites y control de origen
│   ├── tests/                    pruebas automáticas
│   ├── requirements.txt          dependencias para tu compu (incluye las de la raíz + uvicorn)
│   └── .env.example              plantilla del .env (el .env real no se sube)
├── cv/                           CV en HTML y PDF (versión ATS)
├── buscador/                     script personal de búsqueda de ofertas
├── docs/
│   ├── GUIA.md                   guía de CV, LinkedIn y búsqueda de empleo
│   └── prototipo/                prototipo aprobado en un solo HTML (solo referencia)
├── api/index.py                  función de Vercel: expone el backend en /api
├── vercel.json                   configuración de Vercel (build, /api y encabezados de seguridad)
├── requirements.txt              dependencias de Python que instala Vercel
├── PRODUCT.md                    contexto del producto
└── README.md
```

Para cambiar una imagen, reemplazá el archivo en `frontend/public/img/` con el mismo nombre. Si cambia el CV,
regenerá el PDF en `cv/` y copialo a `frontend/public/docs/`.

## Primera vez

Necesitás Node.js 20 o superior y Python 3.12.

```powershell
cd C:\WEBSITES\Portafolio\frontend
```
```powershell
npm install
```
```powershell
cd C:\WEBSITES\Portafolio\backend
```
```powershell
python -m venv .venv
```
```powershell
.\.venv\Scripts\python -m pip install -r requirements-dev.txt
```
```powershell
Copy-Item .env.example .env
```

Con `MAIL_DRY_RUN=true` (el valor que trae el `.env`) los mensajes no se envían: se muestran en la consola del backend.

## Trabajar en la página

Abrí dos terminales.

Backend:
```powershell
cd C:\WEBSITES\Portafolio\backend; .\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000 --no-server-header
```

Frontend, con recarga automática en http://localhost:5173 (las llamadas a `/api` van solas al backend):
```powershell
cd C:\WEBSITES\Portafolio\frontend; npm run dev
```

## Probar la versión final

```powershell
cd C:\WEBSITES\Portafolio\frontend; npm run build
```

Con el backend corriendo, abrí http://localhost:8000: el backend sirve el sitio compilado (`frontend/dist`) y la API desde el mismo dominio.

Pruebas del backend:
```powershell
cd C:\WEBSITES\Portafolio\backend; .\.venv\Scripts\python -m pytest -q
```

## Que los mensajes lleguen a tu Gmail

1. Activá la verificación en 2 pasos en tu cuenta de Google.
2. Creá una contraseña de aplicación en https://myaccount.google.com/apppasswords
3. En `backend/.env` completá `SMTP_USER`, `MAIL_TO` y `SMTP_PASSWORD` (la contraseña de aplicación) y poné `MAIL_DRY_RUN=false`.

El mail llega desde tu propia cuenta. Al responderlo, la respuesta va al email que dejó el visitante, porque ese email va en el campo Reply-To.

## Publicar en Vercel (recomendado)

El repo ya está preparado para Vercel:
- `vercel.json` compila el React, sirve `frontend/dist` y manda todo `/api/*` a la función de Python.
- `api/index.py` es esa función: expone la misma app de FastAPI que corre en local.
- `requirements.txt` (en la raíz) son las dependencias que instala Vercel.

Pasos:

1. Subí los cambios a GitHub (`git push`).
2. Entrá a https://vercel.com con tu cuenta de GitHub, elegí **Add New > Project** e importá el repo `Portafolio`.
3. En la pantalla de configuración dejá todo como viene: el preset en **Other**, el Root Directory vacío (`./`) y sin cambiar los comandos, porque los toma de `vercel.json`.
4. Abrí **Environment Variables** y cargá:
   | Nombre | Valor |
   | --- | --- |
   | `SMTP_USER` | tu Gmail |
   | `SMTP_PASSWORD` | la contraseña de aplicación de 16 letras |
   | `MAIL_TO` | el mail donde querés recibir los mensajes |
5. Tocá **Deploy**. En uno o dos minutos te da la dirección, por ejemplo `https://portafolio-xxxx.vercel.app`.
6. Probá el formulario en esa dirección y fijate que te llegue el mail.

En Vercel no hace falta configurar nada más:
- `MAIL_DRY_RUN` ya es `false`, así que los mails se envían de verdad.
- `HTTPS` está activado.
- Se aceptan los dominios `*.vercel.app` y el dominio propio que configures en Vercel.

Cada `git push` a `main` vuelve a publicar solo. Si cambiás una variable, en **Deployments** tocá **Redeploy** para que la tome.

Si el formulario da error, en Vercel entrá a tu proyecto > **Logs**: ahí se ve el motivo. Por ejemplo, si falta una variable, el log dice "Falta configurar SMTP_USER, SMTP_PASSWORD o MAIL_TO".

**Diferencias con correr en un servidor propio:**
- **Adjunto:** el máximo es de 4 MB, porque Vercel acepta hasta 4,5 MB por pedido.
- **Límite por IP:** se guarda en la memoria de cada instancia de la función. Frena ráfagas de un mismo visitante, pero no es un contador global. La trampa para bots y el control de origen siguen activos.

## Publicar en un servidor propio

En el servidor:

1. Ejecutá `npm ci` y después `npm run build` en `frontend`.
2. Instalá `backend/requirements.txt` en un entorno virtual.
3. Creá `backend/.env` con estos valores:
   - `MAIL_DRY_RUN=false`;
   - `HTTPS=true`;
   - `ALLOWED_HOSTS=tudominio.com,www.tudominio.com`;
   - `ALLOWED_ORIGINS=https://tudominio.com,https://www.tudominio.com`.
4. Iniciá el backend con este comando:
   ```
   uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-server-header --proxy-headers --forwarded-allow-ips 127.0.0.1
   ```
   Ponelo detrás de un proxy con HTTPS (Nginx, Caddy o el que dé tu hosting). Sirven Render, Railway, Fly.io o un VPS.
5. Usá **un solo proceso**: el límite de envíos por IP se guarda en memoria. Si escalás a varios, movelo a Redis o al proxy.

## Seguridad

**Formulario y adjunto**
- Todos los campos se validan de nuevo en el servidor: largo, formato de email y teléfono, y caracteres de control. Así nadie puede inyectar encabezados en el mail (por ejemplo, un `Bcc:` escondido en el nombre).
- **Contenido del adjunto:** se revisa el contenido real del archivo, no solo la extensión.
  - Solo se aceptan PDF, DOCX, PNG y JPG.
  - Se rechazan los `.docx` con macros y los `.doc` viejos.
  - El nombre del archivo se limpia, para que no pueda usarse en ataques de rutas como `../`.
- **Tamaño:** el adjunto puede pesar hasta 4 MB. Si el pedido completo es más grande, se corta antes de leerlo.
- **El mail:** es de texto plano, así que el contenido del visitante nunca se interpreta como HTML.

**Abuso del formulario**
- **Límite por IP:** se aceptan 5 envíos cada 10 minutos; se configura en `.env`.
- **Honeypot:** un campo invisible que solo completan los bots. Si viene lleno, el envío se descarta en silencio.
- **Origen:** solo se aceptan envíos desde el propio sitio o desde los dominios configurados en `ALLOWED_ORIGINS`.

**Encabezados HTTP**
- **Content-Security-Policy estricta:** solo se ejecuta JavaScript del propio sitio; no hay scripts inline.
- **Encabezados de protección:** `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` y HSTS (este último cuando `HTTPS=true`).
- **Host:** el servidor solo responde a los dominios de `ALLOWED_HOSTS`.
- **Información interna:** no hay `/docs` ni `/openapi.json` públicos, el servidor no se identifica, y los errores nunca muestran detalles internos.

**Secretos**
- La contraseña de Gmail vive solo en `backend/.env` (en tu compu) y en las Environment Variables de Vercel. El `.env` está en `.gitignore` y en `.vercelignore`.
- En Vercel, los encabezados de seguridad del sitio están en `vercel.json`; los de `/api` los pone el backend.
- Si alguna vez se sube a git por error, revocá la contraseña de aplicación y creá otra.
