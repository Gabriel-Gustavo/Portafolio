// Contenido del portafolio. Para cambiar textos, links o proyectos, editá este archivo.

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/gustavo-gonzalez-002886234/',
  github: 'https://github.com/Gabriel-Gustavo',
  instagram: 'https://www.instagram.com/gus_gonzalez_/',
  cv: '/docs/CV-Gustavo-Gonzalez-Desarrollador.pdf',
};

export const NAV = [
  { id: 'sobre-mi', label: 'Sobre mí' },
  { id: 'experiencia', label: 'Experiencia' },
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'formacion', label: 'Formación' },
  { id: 'contacto', label: 'Contacto' },
];

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/';
// mono: true para logos negros que se invierten en modo oscuro
export const SKILLS = [
  { name: 'PHP', src: DEVICON + 'php/php-original.svg' },
  { name: 'Symfony', src: DEVICON + 'symfony/symfony-original.svg', mono: true },
  { name: 'JavaScript', src: DEVICON + 'javascript/javascript-original.svg' },
  { name: 'React', src: DEVICON + 'react/react-original.svg' },
  { name: 'Python', src: DEVICON + 'python/python-original.svg' },
  { name: 'HTML5', src: DEVICON + 'html5/html5-original.svg' },
  { name: 'CSS3', src: DEVICON + 'css3/css3-original.svg' },
  { name: 'MySQL', src: DEVICON + 'mysql/mysql-original.svg' },
  { name: 'PostgreSQL', src: DEVICON + 'postgresql/postgresql-original.svg' },
  { name: 'Git', src: DEVICON + 'git/git-original.svg' },
  { name: 'GitHub', src: DEVICON + 'github/github-original.svg', mono: true },
  { name: 'Docker', src: DEVICON + 'docker/docker-original.svg' },
  { name: 'Jira', src: DEVICON + 'jira/jira-original.svg' },
  { name: 'Claude', src: 'https://cdn.simpleicons.org/claude/D97757' },
  { name: 'Gemini', src: 'https://cdn.simpleicons.org/googlegemini/8E75B2' },
];

export const DUTIES = [
  'Soporte al área de Ingresos Públicos sobre cuentas corrientes de contribuyentes (TISH, TSG y Automotor).',
  'Soporte, mantenimiento y mejoras de las plataformas Catastro, Inventario (inventariado de equipos y control de stock) y Portal Vecino (cuenta corriente del vecino y contribuyente), con PHP (Symfony), JavaScript, Python, MySQL y PostgreSQL.',
  'Desarrollo de nuevos sistemas desde cero, desde el relevamiento con las áreas usuarias hasta la implementación.',
  'Gestión de requerimientos e incidencias de múltiples áreas mediante Jira.',
];

export const PROJECTS = [
  {
    title: 'Invertí en Tres de Febrero',
    img: '/img/proyectos/inverti-tres-de-febrero.webp', w: 1902, h: 915,
    alt: 'Página de inicio de Invertí en Tres de Febrero',
    text: 'Sitio del municipio para atraer inversiones: muestra las tasas más bajas y los incentivos disponibles para quienes quieren instalarse en el distrito.',
  },
  {
    title: 'Empleo 3F',
    img: '/img/proyectos/empleo-3f.jpg', w: 1600, h: 730, position: 'top left',
    alt: 'Página de inicio de Empleo 3F, el portal de empleo municipal',
    text: 'Portal de empleo de la Municipalidad de Tres de Febrero: publica solo ofertas del distrito y alrededores, y permite postularse con el CV y seguir cada proceso.',
  },
  {
    title: 'Valles a Fondo',
    img: '/img/proyectos/valles-a-fondo.webp', w: 1900, h: 893,
    alt: 'Portada de Valles a Fondo, portal de noticias de Cafayate',
    text: 'Portal de noticias de Cafayate, Salta, pensado para crecer y llegar a más lectores: secciones, último momento, lo más leído y espacios publicitarios.',
  },
];

export const STUDIES = [
  { when: 'Desde marzo de 2027', title: 'Tecnicatura Universitaria en Programación', where: 'UTN, Facultad Regional Buenos Aires. Inscripto.' },
  { when: 'Octubre de 2026', title: 'Curso de Iniciación al Desarrollo con IA', where: 'MoureDev y BIG school, 4 horas.' },
  { when: '2022 a 2023', title: 'Carrera de Programador Front-End', where: 'Nucba.' },
];
