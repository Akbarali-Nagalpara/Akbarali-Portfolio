'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { stack } from '@/lib/data';
import { prefersReducedMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

const half = Math.ceil(stack.length / 2);
const rows = [stack.slice(0, half), stack.slice(half)];

/**
 * Two big typographic rows of the tech stack. They drift on their own and react to scroll:
 * faster scrolling speeds them up, scrolling up reverses them, and both skew with velocity.
 * Paused while off-screen.
 */
export default function Marquee() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = root.current!;
    const tracks = gsap.utils.toArray<HTMLElement>('[data-track]', el);
    const tweens = tracks.map((t, i) =>
      i % 2
        ? gsap.fromTo(t, { xPercent: -50 }, { xPercent: 0, duration: 48, ease: 'none', repeat: -1 })
        : gsap.to(t, { xPercent: -50, duration: 42, ease: 'none', repeat: -1 }));
    // Start far into the repeat so a negative timeScale (scrolling up) has room to run backwards
    tweens.forEach((t) => t.totalTime(t.duration() * 500));
    const skew = gsap.quickTo(tracks, 'skewX', { duration: 0.5, ease: 'power3' });

    let dir = 1;
    const st = ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top',
      onToggle: (self) => tweens.forEach((t) => (self.isActive ? t.play() : t.pause())),
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (self.direction !== dir) dir = self.direction;
        const boost = 1 + Math.min(Math.abs(v) / 250, 6);
        tweens.forEach((t) => gsap.to(t, { timeScale: dir * boost, duration: 0.2, overwrite: true, onComplete: () => {
          gsap.to(t, { timeScale: dir, duration: 1.2, ease: 'power2.out' });
        } }));
        skew(gsap.utils.clamp(-8, 8, v / -300));
      },
    });
    return () => { st.kill(); tweens.forEach((t) => t.kill()); gsap.set(tracks, { clearProps: 'all' }); };
  }, []);

  return (
    <section ref={root} aria-label="Tech stack and tools" className="relative overflow-hidden border-y border-line py-14 md:py-20">
      <p className="container-x mb-10 font-mono text-xs text-muted">
        <span className="tok-k">import</span> {'{ '}<span className="text-fg">stack</span>{' }'} <span className="tok-k">from</span> <span className="tok-s">&apos;@akbarali/toolbox&apos;</span>;
        <span className="tok-c ml-3">// {stack.length} modules</span>
      </p>
      <ul className="sr-only">{stack.map((s) => <li key={s.title}>{s.title}</li>)}</ul>
      <div aria-hidden="true" className="space-y-2 md:space-y-4">
        {rows.map((row, r) => (
          <div key={r} className="marquee overflow-hidden">
            <div data-track className="marquee-track">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center">
                  {row.map((s, i) => (
                    <span key={s.title} className="group flex items-center">
                      <span className={`px-5 font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[1.05] font-medium tracking-[-0.05em] whitespace-nowrap transition-colors duration-500 md:px-8 ${
                        (i + r) % 2 ? 'text-outline hover:text-fg' : 'text-fg hover:text-coral'}`}>
                        {s.title}
                      </span>
                      <svg viewBox="0 0 24 24" className="size-[clamp(1.4rem,3vw,2.6rem)] shrink-0 fill-coral transition-transform duration-700 ease-out-expo group-hover:rotate-180"><path d={s.path} /></svg>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
