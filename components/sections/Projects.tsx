'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects, site } from '@/lib/data';
import { prefersReducedMotion } from '@/lib/motion';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';
import Icon from '@/components/ui/Icon';
import ProjectVisual from '@/components/ui/ProjectVisual';
import { useInView } from '@/components/ui/useInView';

gsap.registerPlugin(ScrollTrigger);

function Card({ p, i }: { p: (typeof projects)[number]; i: number }) {
  const card = useRef<HTMLLIElement>(null);
  useInView(card, { threshold: 0.05, margin: '0px' });
  return (
    <li ref={card} data-card className="w-full shrink-0 lg:w-[min(60vw,54rem,calc((100svh-17rem)*1.6))]">
      <Link href={`/work/${p.slug}`} className="group block" data-cursor="View" aria-label={`${p.title}: read case study`}>
        <div className="clip-reveal relative aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-subtle">
          <div className="clip-inner absolute inset-0">
            <div data-parallax className="absolute inset-y-0 -inset-x-[8%]">
              <div className="absolute inset-0 transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.06]">
                <ProjectVisual project={p} sizes="(min-width: 1024px) 60vw, 100vw" />
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
          <span className="absolute top-5 left-5 flex items-center gap-2 rounded-full bg-bg/85 px-3 py-1.5 font-mono text-[11px] text-fg backdrop-blur-md">
            <span className="text-muted">~/projects/</span>{p.slug}
          </span>
          <span className="absolute top-5 right-5 flex items-center gap-1.5 rounded-full bg-bg/85 px-3 py-1.5 font-mono text-[11px] text-fg backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-[#3ecf8e]" /> build passing
          </span>
        </div>
        <div className="mt-7 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <h3 className="text-[clamp(2rem,3.4vw,3.2rem)] leading-none font-medium">
              <span className="link-line pb-1">{p.title}</span>
            </h3>
            <p className="mt-3 text-lg text-muted">{p.tagline}</p>
          </div>
          <span aria-hidden="true" className="mt-1 grid size-12 shrink-0 place-items-center rounded-full border border-line-strong transition-all duration-700 ease-out-expo group-hover:rotate-45 group-hover:border-coral group-hover:bg-coral group-hover:text-ink">
            <Icon name="arrowUpRight" size={18} />
          </span>
        </div>
        <ul className="mt-5 flex flex-wrap gap-2">{p.tech.slice(0, 4).map((t) => <li key={t} className="tag">{t}</li>)}</ul>
      </Link>
    </li>
  );
}

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  // Desktop: pin the gallery and turn vertical scroll into horizontal travel
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;
      const move = gsap.to(el, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: pin.current, pin: true, scrub: 1, start: 'top top', end: () => `+=${distance()}`, invalidateOnRefresh: true,
          onUpdate: (self) => { if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`; },
        },
      });
      gsap.utils.toArray<HTMLElement>('[data-parallax]', el).forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, {
          xPercent: 6, ease: 'none',
          scrollTrigger: { trigger: img, containerAnimation: move, start: 'left right', end: 'right left', scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="projects" ref={root} className="section pb-0 lg:pb-0" aria-labelledby="projects-title">
      <div className="container-x flex flex-wrap items-end justify-between gap-8">
        <SectionHeading index="02" label="Selected work" id="projects-title" title={['Things I’ve', '*engineered.*']} className="mb-0!" />
        <Reveal as="p" index={2} className="max-w-sm text-lg leading-relaxed text-muted">
          Backends, AI pipelines and full-stack systems. Each one starts from the data model and the failure modes.
        </Reveal>
      </div>

      <div ref={pin} className="relative mt-16 md:mt-24 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:overflow-hidden">
        <ul ref={track}
          className="container-x flex flex-col gap-20 lg:m-0 lg:w-max lg:max-w-none lg:flex-row lg:items-start lg:gap-14 lg:pr-[10vw] lg:pl-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))]">
          {projects.map((p, i) => <Card key={p.slug} p={p} i={i} />)}
          <li className="flex shrink-0 lg:w-[26rem] lg:self-stretch">
            <a href={site.socials.github} target="_blank" rel="noopener" data-cursor="GitHub"
              className="group flex w-full flex-col justify-between gap-10 rounded-[1.25rem] border border-line p-8 transition-colors duration-700 hover:border-coral lg:aspect-auto">
              <Icon name="github" size={36} />
              <div>
                <p className="font-serif text-4xl italic">More on GitHub</p>
                <p className="mt-3 text-muted">Experiments, libraries and everything in between.</p>
                <span className="mt-8 inline-flex items-center gap-2 text-sm"><span className="link-line">Browse repositories</span> <Icon name="arrowUpRight" size={14} /></span>
              </div>
            </a>
          </li>
        </ul>
        {/* Travel progress (desktop) */}
        <div aria-hidden="true" className="container-x mt-12 hidden items-center gap-4 font-mono text-[11px] text-muted lg:flex">
          <span>git log --projects</span>
          <span className="relative h-px flex-1 bg-line"><span ref={bar} className="absolute inset-0 origin-left bg-coral" style={{ transform: 'scaleX(0)' }} /></span>
          <span>{String(projects.length).padStart(2, '0')} repos</span>
        </div>
      </div>
    </section>
  );
}
