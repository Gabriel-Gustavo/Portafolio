# Guía: CV, LinkedIn y búsqueda de empleo

## 1. El CV (`cv/CV-Gustavo-Gonzalez-Desarrollador.pdf`)

Pensado para pasar filtros ATS:
- 1 columna, texto plano, Arial, sin íconos ni tablas (los ATS leen mal el diseño a 2 columnas).
- Encabezados estándar: Perfil profesional, Experiencia laboral, Educación, Cursos y certificaciones,
  Habilidades técnicas, Idiomas.
- Titular con las tecnologías principales (PHP, Symfony, JavaScript, Python, MySQL, PostgreSQL):
  son las palabras clave que buscan los reclutadores.
- El curso de IA va en **Cursos y certificaciones** (no en Educación formal) y las herramientas de IA
  en **Habilidades técnicas**: así suma por los dos lados sin inflar la educación.

Para editar: modificá `cv/cv-gustavo-gonzalez.html` y regenerá el PDF con:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --no-pdf-header-footer --print-to-pdf="C:\WEBSITES\linkedinCv\cv\CV-Gustavo-Gonzalez-Desarrollador.pdf" "file:///C:/WEBSITES/linkedinCv/cv/cv-gustavo-gonzalez.html"
```

## 2. Lo que más potenciaría tu CV

1. **Números en la experiencia.** Ejemplos: "Desarrollé X sistemas desde cero", "Resolví ~N tickets
   mensuales en Jira", "Reduje el tiempo de X proceso en un Y %".
2. **Nombrá 1 o 2 sistemas que desarrollaste** y qué resolvieron (sin datos sensibles del municipio).
3. **GitHub con proyectos propios** (PHP/Symfony, Python) y el link en el encabezado.
4. **Inglés:** subir a nivel intermedio duplica las ofertas remotas disponibles.
5. **Adaptá el CV a cada oferta:** copiá 3-5 palabras clave del aviso a tu Perfil y Habilidades
   (solo las que realmente tengas).

## 3. LinkedIn

- **Titular (headline):** `Desarrollador de Software | PHP (Symfony) · JavaScript · Python · MySQL · PostgreSQL · Docker | Desarrollo asistido por IA`
- **Acerca de:** tu texto, tal cual lo escribiste:
  > Desarrollador de sistemas web con experiencia en el diseño, desarrollo y mantenimiento de
  > soluciones tecnológicas eficientes. Actualmente formo parte del equipo de tecnología de la
  > Municipalidad de Tres de Febrero, donde me especializo en el desarrollo utilizando tecnologías
  > como PHP (Symfony), JavaScript y Python, combinándolo con una sólida gestión y optimización de
  > bases de datos relacionales (MySQL y PostgreSQL).
  >
  > Cuento con experiencia en soporte técnico avanzado y gestión de requerimientos a través de Jira
  > para múltiples áreas institucionales. Integro de manera activa herramientas de Inteligencia
  > Artificial (como Gemini, Claude y Claude Code) en mi flujo de trabajo para potenciar el análisis
  > de código, la resolución de problemas y la optimización de procesos. Trabajo habitualmente con
  > control de versiones y contenedores (Git, Docker), buscando siempre aportar valor técnico y
  > eficiencia en cada proyecto.
- **Experiencia:** cargá el puesto como "Desarrollador de Software" con los mismos 4 puntos del CV.
- **Licencias y certificaciones:** agregá "Curso de Iniciación al Desarrollo con IA", emisor
  MoureDev / BIG school, octubre 2026, y subí la imagen del certificado.
- **Aptitudes:** PHP, Symfony, JavaScript, Python, MySQL, PostgreSQL, Docker, Git, Jira,
  Inteligencia artificial. Fijá arriba PHP, Symfony y Python.
- **"Open to Work":** modo "solo reclutadores", puestos Desarrollador de Software, Desarrollador PHP,
  Desarrollador Backend, Desarrollador Full Stack; ubicación Argentina + Remoto.
- **URL personalizada:** por ejemplo `linkedin.com/in/gustavo-gonzalez-dev` (si la cambiás,
  actualizá el link en el CV).
- **Actividad:** publicá 1 vez por semana sobre lo que estás aprendiendo (por ejemplo, cómo usás
  Claude Code en tu trabajo). Aumenta mucho la visibilidad ante reclutadores.

## 4. Script de búsqueda de ofertas (`buscador/`)

Busca en APIs públicas (Get on Board para LatAm, Remotive y Himalayas para remoto), descarta puestos
senior, puntúa cada oferta según tus habilidades y genera:

- `salida/reporte_FECHA.html`: ofertas ordenadas por afinidad + links de búsqueda directa en
  LinkedIn, Computrabajo, Bumeran y Zonajobs.
- `salida/postulaciones.csv`: tracker para Excel (columnas estado / fecha_postulacion / notas).
- `salida/cartas/`: un borrador de carta de presentación por oferta, con las habilidades que coinciden.

```powershell
cd C:\WEBSITES\linkedinCv\buscador
```
```powershell
python buscar_ofertas.py --abrir
```

Opciones: `--abrir` abre las 5 mejores ofertas nuevas; `--todas` incluye las ya vistas.
Ajustá palabras clave, exclusiones y ubicaciones en `config.json`.

**Por qué no postula solo:** la postulación automática en LinkedIn y en la mayoría de los portales
viola sus términos de uso y puede terminar en la suspensión de tu cuenta. El script hace la parte
pesada (buscar, filtrar, priorizar, preparar la carta); vos revisás y enviás.
