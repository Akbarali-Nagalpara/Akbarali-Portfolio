'use client';

import { useEffect, useRef, useState } from 'react';
import { isFinePointer, prefersReducedMotion } from '@/lib/motion';

/**
 * Blend-mode dot that follows the pointer with a soft lag. It grows over links, and over
 * elements with `data-cursor="Label"` it turns into a coral bubble showing that label.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (!isFinePointer() || prefersReducedMotion()) return;
    const root = document.documentElement;
    let mx = -100, my = -100, x = -100, y = -100, raf = 0, running = false;

    const loop = () => {
      x += (mx - x) * 0.18;
      y += (my - y) * 0.18;
      const t = `translate3d(${x}px, ${y}px, 0)`;
      if (dot.current) dot.current.style.transform = t;
      if (bubble.current) bubble.current.style.transform = t;
      if (Math.abs(mx - x) + Math.abs(my - y) > 0.1) raf = requestAnimationFrame(loop);
      else running = false;
    };
    const onMove = (e: PointerEvent) => {
      mx = e.clientX; my = e.clientY;
      root.classList.add('has-cursor');
      if (!running) { running = true; raf = requestAnimationFrame(loop); }
    };
    const onOver = (e: PointerEvent) => {
      const target = e.target as Element;
      const labelled = target.closest<HTMLElement>('[data-cursor]');
      const text = labelled?.dataset.cursor ?? '';
      setLabel(text);
      dot.current?.classList.toggle('is-label', !!text);
      bubble.current?.classList.toggle('is-on', !!text);
      dot.current?.classList.toggle('is-hover', !text && !!target.closest('a, button, [role="tab"]'));
    };
    const onLeave = () => root.classList.remove('has-cursor');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      root.removeEventListener('pointerleave', onLeave);
      root.classList.remove('has-cursor');
    };
  }, []);

  return (
    <>
      <div ref={bubble} className="cursor cursor-label" aria-hidden="true"><span>{label}</span></div>
      <div ref={dot} className="cursor cursor-dot" aria-hidden="true"><span /></div>
    </>
  );
}
