'use client';

import { useRef, type ElementType, type ReactNode } from 'react';

type Tint = 'coral' | 'violet' | 'mint' | 'amber' | 'sky';

/** Glass bento card with a tinted glow and a cursor-following spotlight. */
export default function Bento({ as: Tag = 'div', tint = 'coral', className = '', children, ...rest }: {
  as?: ElementType; tint?: Tint; className?: string; children: ReactNode;
} & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <Tag ref={ref} onPointerMove={move} className={`bento tint-${tint} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
