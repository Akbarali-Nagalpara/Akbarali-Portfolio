/** Shared motion helpers (client-only callers). */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Seconds the first-visit intro covers the page (0 on repeat visits / reduced motion). */
export const bootDelay = () =>
  typeof document === 'undefined' || prefersReducedMotion() || document.documentElement.classList.contains('booted') ? 0 : 0.85;
