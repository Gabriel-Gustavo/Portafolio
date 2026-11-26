import { STUDIES } from '../../data/content.js';

export default function Education() {
  return (
    <section className="block" id="formacion">
      <div className="wrap">
        <div className="block-head"><h2 className="reveal">Formación</h2></div>
        <ol className="studies" reversed>
          {STUDIES.map((s, i) => (
            <li className="reveal" style={{ '--d': `${i * 0.08}s` }} key={s.title}>
              <span className="when">{s.when}</span>
              <div><h3>{s.title}</h3><p>{s.where}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
