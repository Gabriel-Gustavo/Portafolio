import { useState } from 'react';
import { SKILLS } from '../../data/content.js';

function Skill({ name, src, mono }) {
  const [ok, setOk] = useState(true);
  return (
    <li className="skill">
      {ok && <img src={src} alt="" width="28" height="28" decoding="async" className={mono ? 'mono-logo' : undefined} onError={() => setOk(false)} />}
      {name}
    </li>
  );
}

// La lista se repite dos veces para que el desplazamiento sea continuo.
export default function SkillsMarquee() {
  return (
    <div className="marquee" aria-label="Tecnologías que uso">
      <div className="marquee-track">
        <ul className="skills">{SKILLS.map((s) => <Skill key={s.name} {...s} />)}</ul>
        <ul className="skills" aria-hidden="true">{SKILLS.map((s) => <Skill key={s.name} {...s} />)}</ul>
      </div>
    </div>
  );
}
