import { useEffect } from 'react';

// Brillo que sigue al mouse dentro de un elemento (solo con mouse y sin movimiento reducido).
// Actualiza las variables CSS --gx y --gy y agrega la clase .pointer mientras el mouse está encima.
export default function usePointerGlow(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    let gx = 0; let gy = 0; let frame = 0;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      gx = e.clientX - r.left; gy = e.clientY - r.top;
      if (!frame) {
        frame = requestAnimationFrame(() => {
          el.style.setProperty('--gx', `${gx}px`);
          el.style.setProperty('--gy', `${gy}px`);
          frame = 0;
        });
      }
      el.classList.add('pointer');
    };
    const onLeave = () => el.classList.remove('pointer');
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [ref]);
}
