'use client';

import { useEffect, useRef } from 'react';
import { bootDelay, prefersReducedMotion } from '@/lib/motion';

/** Counts up from 0 when scrolled into view (after the intro). Server renders the final value (no CLS, works without JS). */
export default function Counter({ value, duration = 1800 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0, timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      el.textContent = '0';
      timer = window.setTimeout(() => {
        const t0 = performance.now();
        const step = (now: number) => {
          const p = Math.min((now - t0) / duration, 1);
          el.textContent = String(Math.round(value * (1 - Math.pow(1 - p, 4))));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      }, bootDelay() ? bootDelay() * 1000 + 700 : 0);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [value, duration]);

  return <span ref={ref} className="tabular-nums">{value}</span>;
}
