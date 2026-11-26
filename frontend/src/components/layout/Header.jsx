import { useEffect, useState } from 'react';
import { NAV } from '../../data/content.js';

const ICON = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

function SunIcon() {
  return (
    <svg {...ICON}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return <svg {...ICON}><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" /></svg>;
}

const systemDark =() => window.matchMedia('(prefers-color-scheme: dark)').matches;
const currentDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : systemDark();
};

export default function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(currentDark);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(null);

  // sigue al tema del sistema mientras el usuario no elija uno
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setDark(currentDark());
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // el menú se cierra con Escape o tocando afuera
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onPointer = (e) => { if (!e.target.closest('.top')) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  // barra con sombra al bajar y link de la sección actual marcado
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      let current = null;
      NAV.forEach(({ id }) => {
        const s = document.getElementById(id);
        if (s && s.getBoundingClientRect().top < 140) current = id;
      });
      setActive(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* sin almacenamiento */ }
    setDark(!dark);
  };

  return (
    <header className={`top${scrolled ? ' scrolled' : ''}`}>
      <div className="wrap">
        <a className="brand" href="#sobre-mi" aria-label="Gustavo Gonzalez, inicio">
          Gustavo Gonzalez
        </a>
        <nav className={`nav${open ? ' open' : ''}`} id="nav" aria-label="Secciones">
          <ul className="menu">
            {NAV.map(({ id, label }, i) => (
              <li key={id} style={{ '--i': i }}>
                <a href={`#${id}`} className={active === id ? 'active' : undefined} onClick={() => setOpen(false)}>{label}</a>
              </li>
            ))}
            <li style={{ '--i': NAV.length }}>
              <button
                className="tool theme-btn"
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? 'Activar modo claro' : 'Activar modo oscuro'}
                title={dark ? 'Modo claro' : 'Modo oscuro'}
              >
                {/* key cambia con el tema para que el ícono nuevo entre girando */}
                <span className="theme-icon" key={dark ? 'sun' : 'moon'} aria-hidden="true">{dark ? <SunIcon /> : <MoonIcon />}</span>
              </button>
            </li>
          </ul>
        </nav>
        <button
          className="tool menu-toggle burger"
          type="button"
          aria-expanded={open}
          aria-controls="nav"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen(!open)}
        >
          <span className="burger-bars" aria-hidden="true"><span /><span /><span /></span>
        </button>
      </div>
    </header>
  );
}
