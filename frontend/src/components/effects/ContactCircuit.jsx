import { useEffect, useState } from 'react';

// Fondo de Contacto: buses de pistas paralelas con esquinas a 90° redondeadas que llegan al
// formulario como las patas de un chip. Por cada pista viaja un paquete de datos hacia el formulario.
// Es distinto del fondo de Sobre mí (pistas al azar con giros de 45° y pulsos con estela).

const S = 11;   // separación entre pistas de un mismo bus
const R = 9;    // radio de las esquinas

// distancia de un elemento hasta un ancestro, sin contar transformaciones (las animaciones .reveal)
function offsetWithin(el, ancestor) {
  let x = 0; let y = 0; let n = el;
  while (n && n !== ancestor) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function roundedPath(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1]; const [cx, cy] = pts[i]; const [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(cx - px, cy - py); const l2 = Math.hypot(nx - cx, ny - cy);
    const r = Math.min(R, l1 / 2, l2 / 2);
    d += ` L${cx + ((px - cx) / l1) * r} ${cy + ((py - cy) / l1) * r}`;
    d += ` Q${cx} ${cy} ${cx + ((nx - cx) / l2) * r} ${cy + ((ny - cy) / l2) * r}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L${lx} ${ly}`;
}

// Cada pista arranca en el borde del formulario (pin) y sale hacia el borde de la sección.
// Las fórmulas de los giros mantienen las pistas de un bus paralelas y sin cruzarse.
function buildTraces(W, H, f, intro) {
  const lines = [];
  const add = (pts, side) => lines.push({ pts, side });
  const stacked = f.x < 140; // celular y tablet: el formulario queda debajo del texto
  const bottom = f.y + f.h;

  if (!stacked) {
    // izquierda: un bus derecho y otro que baja, ambos debajo del texto de la columna izquierda
    const top = Math.max(intro.y + intro.h + 40, f.y + 48);
    const nB = 4;
    for (let i = 0; i < nB; i++) add([[f.x, top + i * S], [-4, top + i * S]], 'left');
    const yA = top + nB * S + 46; const nA = 5;
    if (yA + nA * S < bottom - 28) {
      const turn = f.x - 44;
      for (let i = 0; i < nA; i++) {
        const y = yA + i * S; const x = turn - (nA - 1 - i) * S;
        add([[f.x, y], [x, y], [x, H + 4]], 'left');
      }
    }
    // arriba: un bus que sube, se corre a la izquierda y sigue subiendo
    const nT = Math.min(6, Math.floor((f.y - 30) / S));
    const x0 = f.x + f.w * 0.22;
    for (let i = 0; i < nT; i++) {
      const x = x0 + i * S; const y = f.y - 18 - i * S;
      add([[x, f.y], [x, y], [x - 56, y], [x - 56, -4]], 'top');
    }
    // arriba a la derecha: pistas rectas
    for (let i = 0; i < 3; i++) { const x = f.x + f.w * 0.72 + i * S; add([[x, f.y], [x, -4]], 'top'); }
    // derecha, si hay lugar
    if (W - (f.x + f.w) > 40) {
      for (let i = 0; i < 4; i++) { const y = f.y + f.h * 0.3 + i * S; add([[f.x + f.w, y], [W + 4, y]], 'right'); }
    }
  } else {
    // celular: en el espacio entre el texto y el formulario, dos buses que salen a los costados
    const gap = f.y - (intro.y + intro.h);
    const n = Math.max(0, Math.min(2, Math.floor((gap - 8) / S)));
    for (let i = 0; i < n; i++) {
      const xl = f.x + f.w * 0.3 + i * S; const yl = f.y - 9 - i * S;
      add([[xl, f.y], [xl, yl], [-4, yl]], 'top');
      const xr = f.x + f.w * 0.7 - (n - 1 - i) * S; const yr = f.y - 9 - (n - 1 - i) * S;
      add([[xr, f.y], [xr, yr], [W + 4, yr]], 'top');
    }
  }

  // abajo: un bus que baja, se corre a la derecha y sigue bajando
  const room = H - bottom;
  const nD = Math.max(0, Math.min(5, Math.floor((room - 34) / S)));
  const xd = f.x + f.w * (stacked ? 0.3 : 0.5);
  for (let i = 0; i < nD; i++) {
    const x = xd + i * S; const y = bottom + 16 + (nD - 1 - i) * S;
    add([[x, bottom], [x, y], [x + 64, y], [x + 64, H + 4]], 'bottom');
  }
  return lines;
}

export default function ContactCircuit({ sectionRef, formRef, introRef }) {
  const [geo, setGeo] = useState(null);

  // useEffect (y no useLayoutEffect): corre cuando React ya asignó todas las refs de la sección
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !formRef.current || !introRef.current) return undefined;
    const measure = () => {
      const W = section.offsetWidth; const H = section.offsetHeight;
      const f = offsetWithin(formRef.current, section);
      const intro = offsetWithin(introRef.current, section);
      setGeo({ W, H, lines: buildTraces(W, H, f, intro) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    [section, formRef.current, introRef.current].forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [sectionRef, formRef, introRef]);

  if (!geo) return null;
  return (
    <svg className="contact-circuit" viewBox={`0 0 ${geo.W} ${geo.H}`} width={geo.W} height={geo.H} aria-hidden="true">
      {geo.lines.map(({ pts, side }, i) => {
        const d = roundedPath(pts);
        const [px, py] = pts[0];
        const pinW = side === 'top' || side === 'bottom' ? 4 : 8;
        const pinH = side === 'top' || side === 'bottom' ? 8 : 4;
        return (
          <g key={i}>
            <path className="cc-trace" d={d} />
            <path
              className="cc-packet"
              d={d}
              pathLength="100"
              style={{ '--dur': `${3.2 + ((i * 7) % 11) * 0.45}s`, '--delay': `${-((i * 13) % 17) * 0.4}s` }}
            />
            <rect className="cc-pin" x={px - pinW / 2} y={py - pinH / 2} width={pinW} height={pinH} rx="1" />
          </g>
        );
      })}
    </svg>
  );
}
