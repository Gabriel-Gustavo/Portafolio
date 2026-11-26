import { useState } from 'react';

// Carrusel con ilustraciones de las plataformas municipales en las que trabajo.
// Cada pantalla cuenta una pequeña historia animada. La barra de progreso de la pestaña activa
// dura lo mismo que esa historia: cuando termina, pasa sola a la siguiente pantalla.
// Ningún dato es real.

const CHECK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" /></svg>;

function Vecino() {
  return (
    <>
      <div className="who"><span>Contribuyente <b>N.º 000000</b></span><span>Período <b>2026</b></span></div>
      <ul className="rows">
        <li><span className="tax">TISH<small>Seguridad e Higiene</small></span><span className="amt">$ 0,00</span><span className="chip ok">Al día</span></li>
        <li><span className="tax">TSG<small>Servicios Generales</small></span><span className="amt">$ 0,00</span><span className="chip ok">Al día</span></li>
        <li>
          <span className="tax">Automotor<small>Patente municipal</small></span><span className="amt">$ 0,00</span>
          <span className="chip-swap"><span className="chip wip v-before">Pendiente</span><span className="chip ok v-after">Al día</span></span>
        </li>
      </ul>
      <p className="toast v-toast">{CHECK}Pago registrado</p>
    </>
  );
}

// manzanas de la grilla: cada una dividida en 5 x 2 parcelas
const BLOCKS = [[8, 8], [166, 8], [8, 84], [166, 84]];
const BW = 146; const BH = 66;
const blockPath = ([x, y]) => {
  let d = `M${x} ${y}h${BW}v${BH}h${-BW}Z M${x} ${y + BH / 2}h${BW}`;
  for (let c = 1; c < 5; c++) d += ` M${x + (BW / 5) * c} ${y}v${BH}`;
  return d;
};

function Catastro() {
  const px = 166 + (BW / 5) * 2; const py = 8;
  return (
    <>
      <svg className="cat-map" viewBox="0 0 320 158" aria-hidden="true">
        <rect className="cat-ground" x="0" y="0" width="320" height="158" rx="10" />
        {BLOCKS.map((b, i) => <path key={i} className="cat-block" d={blockPath(b)} pathLength="1" style={{ '--i': i }} />)}
        <rect className="cat-parcel" x={px} y={py} width={BW / 5} height={BH / 2} />
        {/* el pin animado va dentro de otro grupo: la animación usa transform y pisaría la posición */}
        <g transform={`translate(${px + BW / 10} ${py + BH / 4 + 6})`}>
          <g className="cat-pin">
            <path d="M0 0c-6-8-9-11-9-15a9 9 0 0 1 18 0c0 4-3 7-9 15z" />
            <circle cx="0" cy="-15" r="3.2" />
          </g>
        </g>
        <text className="cat-street" x="160" y="81" textAnchor="middle">Calle 00</text>
      </svg>
      <dl className="cat-card">
        <div><dt>Partida</dt><dd>000000</dd></div>
        <div><dt>Nomenclatura</dt><dd>Circ. 0, Secc. A, Mz. 2, Pc. 3</dd></div>
        <div><dt>Superficie</dt><dd>000 m²</dd></div>
      </dl>
    </>
  );
}

const STOCK = [
  { name: 'Notebooks', n: 24, w: 0.8 },
  { name: 'Monitores', n: 31, w: 0.92 },
  { name: 'Impresoras', n: 6, w: 0.35 },
];

function Inventario() {
  return (
    <>
      <div className="who"><span>Depósito <b>Central</b></span><span>Equipos <b>4 tipos</b></span></div>
      <ul className="stock">
        {STOCK.map((s, i) => (
          <li key={s.name} style={{ '--i': i }}>
            <span className="stock-name">{s.name}</span>
            <span className="bar"><i style={{ '--w': s.w }} /></span>
            <span className="stock-n">{s.n}</span>
          </li>
        ))}
        <li className="toner" style={{ '--i': 3 }}>
          <span className="stock-name">Tóner <span className="chip-swap"><span className="chip low i-low">Stock bajo</span><span className="chip ok i-after">Repuesto</span></span></span>
          <span className="bar"><i style={{ '--w': 0.45 }} /></span>
          <span className="stock-n"><span className="i-before">2</span><span className="i-after">7</span></span>
        </li>
      </ul>
      <p className="toast i-toast">{CHECK}Ingreso de 5 tóner registrado</p>
    </>
  );
}

const SLIDES = [
  { id: 'vecino', tab: 'Portal Vecino', title: 'Cuenta corriente', sub: 'Portal Vecino', Body: Vecino },
  { id: 'catastro', tab: 'Catastro', title: 'Parcela', sub: 'Catastro', Body: Catastro },
  { id: 'inventario', tab: 'Inventario', title: 'Equipos y stock', sub: 'Inventario', Body: Inventario },
];

export default function PlatformCarousel() {
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0); // cambia en cada pase para reiniciar las animaciones

  const go = (i) => { setActive(i); setRun((r) => r + 1); };
  const next = () => go((active + 1) % SLIDES.length);
  const s = SLIDES[active];

  return (
    <figure className="screen carousel" aria-roledescription="carrusel" aria-label="Ilustraciones de las plataformas en las que trabajo">
      <div className="screen-bar">
        <strong key={`t-${run}`} className="bar-title">{s.title}</strong>
        <span key={`s-${run}`} className="bar-title">{s.sub}</span>
      </div>
      <div className="slides">
        {SLIDES.map(({ id, Body }, i) => (
          <div
            key={i === active ? `${id}-${run}` : id}
            className={`screen-body slide ${id}${i === active ? ' on' : ''}`}
            id={`slide-${id}`}
            role="tabpanel"
            aria-hidden={i !== active}
          >
            <Body />
          </div>
        ))}
      </div>
      <div className="slide-tabs" role="tablist" aria-label="Plataformas">
        {SLIDES.map(({ id, tab }, i) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="slide-tab"
            aria-selected={i === active}
            aria-controls={`slide-${id}`}
            onClick={() => go(i)}
          >
            {tab}
            <i className="tab-progress">
              {i === active && <b key={run} onAnimationEnd={next} />}
            </i>
          </button>
        ))}
      </div>
      <figcaption className="screen-note">Ilustraciones de los sistemas en los que trabajo. No contienen datos reales.</figcaption>
    </figure>
  );
}
