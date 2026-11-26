import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
// Estilos: el orden importa (las reglas posteriores pisan a las anteriores).
import './css/base.css';
import './css/header.css';
import './css/ui.css';
import './css/marquee.css';
import './css/about.css';
import './css/experience.css';
import './css/projects.css';
import './css/education.css';
import './css/contact.css';
import './css/footer.css';
import './css/animations.css';
import './css/responsive.css';
import './css/carousel.css';

// Se aplica antes del primer render para evitar un parpadeo de tema.
const root = document.documentElement;
root.classList.add('js');
try {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
} catch { /* almacenamiento bloqueado: se usa el tema del sistema */ }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
