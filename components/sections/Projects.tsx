'use client';

import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects, site } from '@/lib/data';
import { isFinePointer, prefersReducedMotion } from '@/lib/motion';
import SectionHeading from '@/components/ui/SectionHeading';
import Icon from '@/components/ui/Icon';
import Magnetic from '@/components/ui/Magnetic';
import ProjectVisual from '@/components/ui/ProjectVisual';

gsap.registerPlugin(ScrollTrigger);

/** Screenshot in a browser frame that tilts toward the pointer. */
function BrowserFrame({ p }: { p: (typeof projects)[number] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinePointer() || prefersReducedMotion()) return;
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3' });
    const host = el.parentElement!;
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      rx((0.5 - (e.clientY - r.top) / r.height) * 8);
    };
    const leave = () => { rx(0); ry(0); };
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    return () => { host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); };
  }, []);
  const host = p.link.replace(/^https?:\/\//, '');
  return (
    <div className="[perspective:1400px]">
      <div ref={ref} className="relative overflow-hidden rounded-2xl border border-line bg-bg shadow-[0_40px_80px_-30px_color-mix(in_oklab,var(--tint)_55%,transparent)] [transform-style:preserve-3d]">
        <div className="flex items-center gap-3 border-b border-line bg-elevated px-4 py-2.5">
          <div className="dots" aria-hidden="true"><i /><i /><i /></div>
          <span className="flex min-w-0 flex-1 items-center gap-2 truncate rounded-md bg-subtle px-3 py-1 font-mono text-[11px] text-muted">
            <svg viewBox="0 0 24 24" className="size-3 shrink-0 fill-none stroke-current" strokeWidth="2" aria-hidden="true"><path d="M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z" /></svg>
            <span className="truncate">{host}</span>
          </span>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden">
          <div className="absolute inset-0 transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.04]">
            <ProjectVisual project={p} sizes="(min-width: 1024px) 700px, 100vw" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Stacked project cards: each card pins near the top while the next one slides over it;
 * the covered card scales back and dims, giving a deck-of-cards depth effect.
 */
export default function Projects() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const cards = gsap.utils.toArray<HTMLElement>('[data-stack-card]', list.current);
    // Deck effect only where cards are pinned (lg+); phones get a plain list
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      cards.forEach((card, k) => {
        const next = cards[k + 1];
        if (!next) return;
        gsap.to(card.querySelector('[data-stack-inner]'), {
          scale: 0.9, opacity: 0.35, filter: 'blur(2px)', ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top+=120', scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="projects" className="section relative isolate" aria-labelledby="projects-title">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading index="03" label="Selected work" id="projects-title" title={['Things I’ve', '*engineered.*']} className="mb-0!" />
          <p className="max-w-sm text-lg leading-relaxed text-muted">Backends, AI pipelines and full-stack systems. Each one starts from the data model and the failure modes.</p>
        </div>

        <ol ref={list} className="mt-16 md:mt-24">
          {projects.map((p, k) => (
            <li key={p.slug} data-stack-card className="mb-6 last:mb-0 lg:sticky lg:mb-8 lg:top-[var(--stack-top)]" style={{ ['--stack-top' as string]: `calc(6rem + ${k * 1.25}rem)` } as CSSProperties}>
              <div data-stack-inner className={`bento tint-${p.accent} no-lift group origin-top p-5 will-change-transform md:p-8 lg:p-10`}>
                <div aria-hidden="true" className="wash -top-1/3 -right-1/4 h-[36rem] w-[36rem]" />
                <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                  {/* Copy */}
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-3 font-mono text-xs">
                      <span className="rounded-full bg-[color:color-mix(in_oklab,var(--tint)_16%,transparent)] px-2.5 py-1 text-tint">{String(k + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
                      <span className="text-muted">{p.tagline}</span>
                    </div>
                    <h3 className="mt-6 text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[0.95] font-medium tracking-[-0.05em]">{p.title}</h3>
                    <ul className="mt-6 space-y-2.5">
                      {p.highlights.map((h) => (
                        <li key={h} className="flex gap-3 text-sm text-muted">
                          <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-tint" />{h}
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-6 flex flex-wrap gap-2">{p.tech.map((t) => <li key={t} className="tag">{t}</li>)}</ul>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Magnetic>
                        <Link href={`/work/${p.slug}`} className="btn btn-primary btn-sm">Case study <Icon name="arrowUpRight" size={14} className="nudge" /></Link>
                      </Magnetic>
                      <a href={p.link} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
                        {p.link.includes('github') ? <><Icon name="github" size={14} /> Source</> : <>{p.linkLabel}</>}
                      </a>
                    </div>
                  </div>
                  {/* Visual */}
                  <Link href={`/work/${p.slug}`} data-cursor="View" className="block lg:col-span-7" aria-label={`${p.title}: read case study`}>
                    <BrowserFrame p={p} />
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex justify-center">
          <a href={site.socials.github} target="_blank" rel="noopener" className="btn btn-ghost"><Icon name="github" size={16} /> More on GitHub</a>
        </div>
      </div>
    </section>
  );
}
