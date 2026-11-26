import { useEffect, useRef, useState } from 'react';
import { DUTIES } from '../../data/content.js';
import PlatformCarousel from './PlatformCarousel.jsx';

export default function Experience() {
  const ref = useRef(null);
  const [play, setPlay] = useState(false);
  const [logoOk, setLogoOk] = useState(true);

  // la sección se anima cuando aparece en pantalla
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setPlay(true); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setPlay(true); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section className={`block exp${play ? ' play' : ''}`} id="experiencia" ref={ref}>
      <div className="wrap">
        <div className="block-head"><h2 className="reveal">Experiencia</h2></div>
        <div className="exp-grid">
          <div className="exp-copy">
            <div className="employer">
              <div className="org-logo">
                {logoOk ? (
                  <img src="/img/logo-tres-de-febrero.png" alt="Logo de la Municipalidad de Tres de Febrero" width="72" height="72" onError={() => setLogoOk(false)} />
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6M9 11h.01M15 11h.01" /></svg>
                )}
              </div>
              <div>
                <h3>Desarrollador de Software</h3>
                <p className="org">Municipalidad de Tres de Febrero, Buenos Aires</p>
                <p className="when">Oct 2023 a hoy</p>
              </div>
            </div>
            <p className="statement">Hago los sistemas que un municipio usa todos los días.</p>
            <ul className="duties">{DUTIES.map((d) => <li key={d}>{d}</li>)}</ul>
          </div>
          <PlatformCarousel />
        </div>
      </div>
    </section>
  );
}
