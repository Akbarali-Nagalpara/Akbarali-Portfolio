'use client';

import { useEffect, type RefObject } from 'react';

/** Adds `.is-in` to the element once it scrolls into view (one-shot, single observer). */
export function useInView(ref: RefObject<HTMLElement | null>, { margin = '0px 0px -10% 0px', threshold = 0.15, enabled = true } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      el.classList.add('is-in');
      io.disconnect();
    }, { rootMargin: margin, threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, threshold, enabled]);
}
