'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { about, site } from '@/lib/data';
import { prefersReducedMotion } from '@/lib/motion';
import Reveal from '@/components/ui/Reveal';
import Icon from '@/components/ui/Icon';

gsap.registerPlugin(ScrollTrigger);

const profile: [string, string | string[] | boolean][] = [
  ['name', site.name],
  ['role', site.company.role],
  ['location', site.location],
  ['stack', ['Java', 'Spring Boot', 'Kafka', 'Redis', 'PostgreSQL']],
  ['openToWork', true],
];

const statement =
  'I design APIs, databases and distributed systems that stay *reliable* and *fast* under real load, and I care most about the parts nobody sees until they break.';

/** A big statement whose words light up one by one as it scrolls through the viewport. */
function ScrubStatement() {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-word]', { opacity: 0.14 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const parts = statement.split(' ');
  return (
    <p ref={ref} className="font-display text-[clamp(2rem,4.6vw,4.2rem)] leading-[1.08] font-medium tracking-[-0.045em]">
      {parts.map((w, i) => {
        const accent = w.startsWith('*');
        const clean = w.replace(/\*/g, '');
        return (
          <span key={i}>
            <span data-word className={accent ? 'accent' : undefined}>{clean}</span>{' '}
          </span>
        );
      })}
    </p>
  );
}

export default function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container-x">
        <Reveal as="p" className="eyebrow"><span className="text-fg">05.</span> about</Reveal>
        <h2 id="about-title" className="sr-only">About {site.name}</h2>

        <div className="mt-10 max-w-6xl"><ScrubStatement /></div>

        <div className="mt-24 grid gap-12 md:mt-32 lg:grid-cols-12">
          {/* Currently */}
          <Reveal className="lg:col-span-4">
            <a href={site.company.url} target="_blank" rel="noopener" data-cursor="Visit"
              className="spot group card block overflow-hidden p-8"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
              }}>
              <p className="eyebrow">Currently</p>
              <p className="mt-10 font-serif text-5xl italic">{site.company.name}</p>
              <p className="mt-3 text-muted">{site.company.role}</p>
              <div className="mt-10 flex items-center justify-between border-t border-line pt-5 text-sm">
                <span className="link-line">{site.company.url.replace('https://', '')}</span>
                <Icon name="arrowUpRight" size={16} className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
              </div>
            </a>
          </Reveal>

          {/* Story */}
          <div className="lg:col-span-7 lg:col-start-6">
            {about.story.map((p, i) => (
              <Reveal as="p" key={p.slice(0, 20)} index={i} className="mb-6 text-xl leading-relaxed text-muted md:text-2xl md:leading-relaxed">{p}</Reveal>
            ))}
            <Reveal index={2} className="window ink mt-10">
              <div className="flex items-center gap-3 border-b border-line px-5 py-3 font-mono text-[11px] text-muted">
                <div className="dots" aria-hidden="true"><i /><i /><i /></div> profile.json
              </div>
              <pre className="overflow-x-auto px-5 py-5 font-mono text-[13px] leading-6 [scrollbar-width:none]">
                <code>
                  <span className="tok-p">{'{'}</span>{'\n'}
                  {profile.map(([k, v], i) => (
                    <span key={k}>
                      {'  '}<span className="tok-k">&quot;{k}&quot;</span><span className="tok-p">: </span>
                      {Array.isArray(v)
                        ? <><span className="tok-p">[</span>{v.map((x, j) => <span key={x}><span className="tok-s">&quot;{x}&quot;</span>{j < v.length - 1 && <span className="tok-p">, </span>}</span>)}<span className="tok-p">]</span></>
                        : typeof v === 'boolean' ? <span className="tok-n">{String(v)}</span> : <span className="tok-s">&quot;{v}&quot;</span>}
                      {i < profile.length - 1 && <span className="tok-p">,</span>}{'\n'}
                    </span>
                  ))}
                  <span className="tok-p">{'}'}</span><span className="caret" />
                </code>
              </pre>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
