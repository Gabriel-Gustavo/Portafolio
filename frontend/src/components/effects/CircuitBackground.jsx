import { useEffect, useRef } from 'react';

// Fondo de pistas de circuito con pulsos de luz (estilo Tron).
// Las pistas van en una grilla con tramos rectos y giros de 45° y no se pisan entre sí.
const STEP = 28;
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

function readColors() {
  const s = getComputedStyle(document.documentElement);
  const dark = s.getPropertyValue('color-scheme').trim() === 'dark';
  return {
    trace: s.getPropertyValue('--brand').trim(),
    pulse: dark ? '#BDF4FF' : '#2F6F92',
    glow: dark ? '#5FD8F0' : '#517891',
    warm: s.getPropertyValue('--sand').trim(),
    traceAlpha: dark ? 0.32 : 0.26,
  };
}

function buildTraces(W, H) {
  const cols = Math.ceil(W / STEP) + 1;
  const rows = Math.ceil(H / STEP) + 1;
  const used = new Set();
  const key = (x, y) => `${x},${y}`;
  const traces = [];
  const target = Math.round((cols * rows) / 26);
  for (let tries = 0; traces.length < target && tries < target * 12; tries++) {
    let x = Math.floor(Math.random() * cols);
    let y = Math.floor(Math.random() * rows);
    if (used.has(key(x, y))) continue;
    let d = [0, 2, 4, 6][Math.floor(Math.random() * 4)];
    const pts = [[x, y]];
    const cells = new Set([key(x, y)]);
    const len = 5 + Math.floor(Math.random() * 18);
    for (let i = 0; i < len; i++) {
      if (Math.random() < 0.22) d = (d + (Math.random() < 0.5 ? 1 : 7)) % 8;
      const nx = x + DIRS[d][0];
      const ny = y + DIRS[d][1];
      const k = key(nx, ny);
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || used.has(k) || cells.has(k)) break;
      x = nx; y = ny; pts.push([x, y]); cells.add(k);
    }
    if (pts.length < 4) continue;
    cells.forEach((c) => used.add(c));
    // deja solo los puntos donde cambia la dirección
    const simple = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1]; const b = pts[i]; const c = pts[i + 1];
      if ((b[0] - a[0]) !== (c[0] - b[0]) || (b[1] - a[1]) !== (c[1] - b[1])) simple.push(b);
    }
    simple.push(pts[pts.length - 1]);
    const P = simple.map(([gx, gy]) => [gx * STEP + 0.5, gy * STEP + 0.5]);
    const acc = [0];
    for (let i = 1; i < P.length; i++) acc.push(acc[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    traces.push({ P, acc, total: acc[acc.length - 1] });
  }
  return traces;
}

function pointAt(t, dist) {
  const d = Math.max(0, Math.min(t.total, dist));
  let i = 1;
  while (i < t.acc.length - 1 && t.acc[i] < d) i++;
  const seg = t.acc[i] - t.acc[i - 1] || 1;
  const k = (d - t.acc[i - 1]) / seg;
  return [t.P[i - 1][0] + (t.P[i][0] - t.P[i - 1][0]) * k, t.P[i - 1][1] + (t.P[i][1] - t.P[i - 1][1]) * k];
}

export default function CircuitBackground() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let W = 0; let H = 0; let dpr = 1;
    let traces = []; let pulses = []; let board = null;
    let colors = readColors();
    let running = false; let visible = true; let last = 0; let raf = 0; let resizeTimer = 0;

    // las pistas quietas se dibujan una sola vez en un canvas aparte
    const drawBoard = () => {
      board = document.createElement('canvas');
      board.width = W * dpr; board.height = H * dpr;
      const b = board.getContext('2d');
      b.scale(dpr, dpr);
      b.strokeStyle = colors.trace; b.fillStyle = colors.trace; b.globalAlpha = colors.traceAlpha;
      b.lineWidth = 1.4; b.lineJoin = 'round'; b.lineCap = 'round';
      traces.forEach((t) => {
        b.beginPath(); b.moveTo(t.P[0][0], t.P[0][1]);
        for (let i = 1; i < t.P.length; i++) b.lineTo(t.P[i][0], t.P[i][1]);
        b.stroke();
        b.beginPath(); b.arc(t.P[0][0], t.P[0][1], 3.4, 0, Math.PI * 2); b.stroke();
        const e = t.P[t.P.length - 1];
        b.beginPath(); b.arc(e[0], e[1], 2.4, 0, Math.PI * 2); b.fill();
      });
    };

    const paintStill = () => {
      if (!board) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(board, 0, 0, W, H);
    };

    const spawn = () => {
      const t = traces[Math.floor(Math.random() * traces.length)];
      if (!t) return;
      pulses.push({ t, d: 0, rev: Math.random() < 0.5, speed: 90 + Math.random() * 170, tail: 50 + Math.random() * 70, warm: Math.random() < 0.12 });
    };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      paintStill();
      const maxPulses = Math.max(6, Math.round(traces.length / 5));
      if (pulses.length < maxPulses && Math.random() < 0.25) spawn();

      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      pulses = pulses.filter((p) => {
        p.d += p.speed * dt;
        const head = Math.min(p.d, p.t.total);
        const tailStart = Math.max(0, p.d - p.tail);
        if (tailStart >= p.t.total) return false;
        const at = (x) => pointAt(p.t, p.rev ? p.t.total - x : x);
        const col = p.warm ? colors.warm : colors.pulse;
        const N = 10;
        ctx.shadowColor = p.warm ? colors.warm : colors.glow; ctx.shadowBlur = 12;
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        for (let i = 0; i < N; i++) {
          const a = tailStart + (head - tailStart) * (i / N);
          const b = tailStart + (head - tailStart) * ((i + 1) / N);
          if (b <= a) continue;
          const pa = at(a); const pb = at(b);
          ctx.globalAlpha = ((i + 1) / N) ** 1.6;
          ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
        }
        if (p.d <= p.t.total) {
          const h = at(head);
          ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.shadowBlur = 18;
          ctx.beginPath(); ctx.arc(h[0], h[1], 2.6, 0, Math.PI * 2); ctx.fill();
        } else {
          // al llegar al final, el pad se enciende un instante
          const e = at(p.t.total);
          ctx.globalAlpha = Math.max(0, 1 - (p.d - p.t.total) / p.tail); ctx.fillStyle = col; ctx.shadowBlur = 20;
          ctx.beginPath(); ctx.arc(e[0], e[1], 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        return true;
      });
      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || still.matches || document.hidden || !visible || !board) return;
      running = true; last = performance.now(); raf = requestAnimationFrame(frame);
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = Math.round(r.width); H = Math.round(r.height);
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr; canvas.height = H * dpr;
      pulses = [];
      traces = buildTraces(W, H);
      drawBoard();
      if (running) return;
      paintStill();
      start();
    };

    const recolor = () => { colors = readColors(); drawBoard(); if (!running) paintStill(); };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotion = () => (still.matches ? (stop(), paintStill()) : start());
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');

    const ro = new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    const mo = new MutationObserver(recolor);

    resize();
    ro.observe(canvas);
    io.observe(canvas);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    document.addEventListener('visibilitychange', onVisibility);
    still.addEventListener('change', onMotion);
    darkMq.addEventListener('change', recolor);

    return () => {
      stop();
      clearTimeout(resizeTimer);
      ro.disconnect(); io.disconnect(); mo.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      still.removeEventListener('change', onMotion);
      darkMq.removeEventListener('change', recolor);
    };
  }, []);

  return <canvas className="circuit" ref={ref} />;
}
