'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { process } from '@/lib/data';
import { prefersReducedMotion } from '@/lib/motion';
import SectionHeading from '@/components/ui/SectionHeading';

gsap.registerPlugin(ScrollTrigger);

/** Four steps; a progress line draws with scroll and each step's outlined numeral fills as it is reached. */
export default function Process() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const steps = gsap.utils.toArray<HTMLElement>('[data-step]', el);
    if (prefersReducedMotion()) {
      gsap.set('[data-line]', { scaleY: 1 });
      steps.forEach((s) => s.classList.add('is-lit'));
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-line]', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 60%', end: 'bottom 60%', scrub: 0.6 },
      });
      steps.forEach((step) => {
        ScrollTrigger.create({
          trigger: step, start: 'top 60%',
          onEnter: () => step.classList.add('is-lit'), onLeaveBack: () => step.classList.remove('is-lit'),
        });
        gsap.from(step.querySelectorAll('[data-in]'), {
          y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08,
          scrollTrigger: { trigger: step, start: 'top 85%' },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="process" className="section" aria-labelledby="process-title">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
          <SectionHeading index="03" label="Process" id="process-title" title={['From idea to', '*production.*']}
            intro="Four commits, every project. Same order, no force-pushes." className="mb-0!" />
        </div>

        <ol ref={list} className="relative lg:col-span-6 lg:col-start-7">
          <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-px bg-line">
            <span data-line className="absolute inset-0 origin-top bg-coral" />
          </span>
          {process.map((s, i) => (
            <li key={s.title} data-step className="process-step relative pb-20 pl-10 last:pb-0 md:pl-16">
              <span aria-hidden="true" className="dot absolute top-5 -left-[5px] size-[11px] rounded-full border border-line-strong bg-bg transition-[background-color,border-color,transform] duration-500" />
              <p data-in aria-hidden="true" className="num font-display text-[clamp(5rem,10vw,8.5rem)] leading-[0.8] font-medium tracking-[-0.06em]">0{i + 1}</p>
              <p data-in className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
                <span className="text-accent-text">commit {s.hash}</span>
                {i === process.length - 1 && <span className="rounded-full border border-coral/50 px-2 py-0.5 text-[10px] text-accent-text">HEAD → main</span>}
              </p>
              <h3 data-in className="mt-3 text-3xl font-medium md:text-4xl"><span className="font-mono text-lg font-normal text-muted">{s.type}: </span>{s.title}</h3>
              <p data-in className="mt-4 max-w-md text-lg leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <style>{`
        .process-step .num { color: transparent; -webkit-text-stroke: 1px var(--border-strong); transition: color .8s cubic-bezier(.16,1,.3,1), -webkit-text-stroke-color .8s; }
        .process-step.is-lit .num { color: var(--coral); -webkit-text-stroke-color: var(--coral); }
        .process-step.is-lit .dot { background: var(--coral); border-color: var(--coral); transform: scale(1.4); }
      `}</style>
    </section>
  );
}
