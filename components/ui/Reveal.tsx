'use client';

import { useEffect, useRef, type ElementType, type ReactNode, type CSSProperties } from 'react';

type Props = { as?: ElementType; children: ReactNode; className?: string; index?: number; style?: CSSProperties } & Record<string, unknown>;

/**
 * Fade-up on enter. Pure CSS transition on transform/opacity, toggled by one
 * IntersectionObserver; will-change is set only while the transition runs.
 */
export default function Reveal({ as: Tag = 'div', children, className = '', index = 0, style, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      el.classList.add('is-animating', 'is-in');
      const done = (e: TransitionEvent) => {
        if (e.target !== el || (e.propertyName !== 'transform' && e.propertyName !== 'opacity')) return;
        el.classList.remove('is-animating');
        el.removeEventListener('transitionend', done);
      };
      el.addEventListener('transitionend', done);
      io.disconnect();
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ ...style, ['--i' as string]: index }} {...rest}>
      {children}
    </Tag>
  );
}
