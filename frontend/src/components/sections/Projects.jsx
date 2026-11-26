import { PROJECTS } from '../../data/content.js';

export default function Projects() {
  return (
    <section className="block" id="proyectos">
      <div className="wrap">
        <div className="block-head"><h2 className="reveal">Proyectos</h2></div>
        <div className="projects">
          {PROJECTS.map((p, i) => (
            <article className="project reveal" style={{ '--d': `${0.1 + i * 0.05}s` }} key={p.title}>
              <figure className="project-shot">
                <img src={p.img} alt={p.alt} width={p.w} height={p.h} loading="lazy" style={p.position ? { objectPosition: p.position } : undefined} />
              </figure>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <p className="tech">En desarrollo, con backoffice de autogestión</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
