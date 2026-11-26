import { useRef, useState } from 'react';
import CircuitBackground from '../effects/CircuitBackground.jsx';
import usePointerGlow from '../../hooks/usePointerGlow.js';
import { LINKS } from '../../data/content.js';

export default function About() {
  const ref = useRef(null);
  const [photoOk, setPhotoOk] = useState(true);
  usePointerGlow(ref);

  return (
    <section className="block first hero" id="sobre-mi" ref={ref}>
      <div className="hero-bg" aria-hidden="true">
        <CircuitBackground />
        <span className="glow" />
      </div>
      <div className="wrap about">
        <div className="photo reveal">
          <div className="photo-frame">
            {photoOk ? (
              <img src="/img/foto-perfil.jpg" alt="Foto de Gustavo Gonzalez" width="380" height="475" onError={() => setPhotoOk(false)} />
            ) : (
              <div className="photo-empty"><b>GG</b></div>
            )}
          </div>
        </div>
        <div>
          <p className="about-role reveal">Desarrollador de software</p>
          <h2 className="reveal" style={{ '--d': '.05s' }}>Sobre mí</h2>
          <div className="reveal" style={{ '--d': '.1s' }}>
            <p className="lead">Soy Gustavo, desarrollador de sistemas web. Formo parte del equipo de tecnología de la Municipalidad de Tres de Febrero, donde diseño, desarrollo y mantengo soluciones para distintas áreas institucionales.</p>
            <p className="lead">Trabajo con PHP (Symfony), JavaScript y Python, gestiono bases de datos MySQL y PostgreSQL y uso herramientas de IA como Claude, Claude Code y Gemini para analizar código y resolver problemas más rápido. En marzo de 2027 empiezo la Tecnicatura Universitaria en Programación en la UTN.BA.</p>
          </div>
          <div className="facts">
            <div className="fact reveal" style={{ '--d': '.29s' }}><b>Bs. As.</b><span>presencial o remoto</span></div>
          </div>
          <div className="actions about-actions reveal" style={{ '--d': '.34s' }}>
            <a className="btn primary" href="#contacto">Escribime</a>
            <a className="btn" href={LINKS.cv} download>Descargar CV (PDF)</a>
          </div>
          <p className="avail reveal" style={{ '--d': '.4s' }}>Disponible para nuevas propuestas, presenciales o remotas</p>
        </div>
      </div>
    </section>
  );
}
