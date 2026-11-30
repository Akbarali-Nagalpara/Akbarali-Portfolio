'use client';

import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// The first page load is server-rendered and must paint immediately (LCP/CLS),
// so the transition only plays on client-side navigations after that.
let hydrated = false;

/** template.tsx re-mounts on every navigation → route enter transition. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const animate = hydrated;
  useEffect(() => { hydrated = true; }, []);

  return (
    <>
      {animate && !reduce && (
        <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[150] origin-top bg-ink"
          initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }} />
      )}
      <motion.div initial={animate ? (reduce ? { opacity: 0 } : { opacity: 0, y: 24 }) : false} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: reduce ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </motion.div>
    </>
  );
}
