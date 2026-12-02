'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '@/lib/data';
import { isFinePointer, prefersReducedMotion } from '@/lib/motion';
import SplitText from '@/components/ui/SplitText';
import Magnetic from '@/components/ui/Magnetic';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import { useInView } from '@/components/ui/useInView';

gsap.registerPlugin(ScrollTrigger);

type Tok = [string, string?];
/** The HTTP request shown in the card, printed one line at a time. */
const request: Tok[][] = [
  [['POST', 'tok-k'], [' /hire ', 'text-fg'], ['HTTP/1.1', 'tok-p']],
  [['Host', 'tok-n'], [': akbarali.dev', 'tok-p']],
  [['Content-Type', 'tok-n'], [': application/json', 'tok-p']],
  [],
  [['{', 'tok-p']],
  [['  "project"', 'tok-k'], [': ', 'tok-p'], ['"your idea"', 'tok-s'], [',', 'tok-p']],
  [['  "stack"', 'tok-k'], [': ', 'tok-p'], ['"Java · Spring Boot"', 'tok-s'], [',', 'tok-p']],
  [['  "timeline"', 'tok-k'], [': ', 'tok-p'], ['"flexible"', 'tok-s']],
  [['}', 'tok-p']],
];

/** Request panel: lines print in sequence on view, then the response slides in. */
function HttpPanel() {
  const ref = useRef<HTMLDivElement>(null);
  useInView(ref, { threshold: 0.4 });
  return (
    <div ref={ref} className="http-panel relative overflow-hidden rounded-2xl border border-line bg-bg/60 font-mono text-[12.5px] leading-6 backdrop-blur-md">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3 text-[11px] text-muted">
        <div className="dots" aria-hidden="true"><i /><i /><i /></div>
        contact.http
        <span className="ml-auto flex items-center gap-1.5"><span className="http-live size-1.5 rounded-full bg-muted/40" /> <span className="http-state" /></span>
      </div>
      <pre className="overflow-x-auto px-4 py-4 [scrollbar-width:none]" aria-label="Example HTTP request to hire Akbarali">
        {request.map((line, i) => (
          <div key={i} className="http-line flex" style={{ ['--l' as string]: i }}>
            <span className="w-6 shrink-0 select-none text-muted/40">{i + 1}</span>
            <code className="whitespace-pre">{line.length ? line.map(([t, c], j) => <span key={j} className={c}>{t}</span>) : ' '}</code>
          </div>
        ))}
      </pre>
      <div className="http-response flex items-center gap-3 border-t border-line bg-subtle/50 px-4 py-3 text-[11px]">
        <span className="rounded-md bg-[#3ecf8e]/15 px-2 py-0.5 font-semibold text-[#3ecf8e]">202 Accepted</span>
        <span className="text-muted">reply in &lt; 24h</span>
        <span className="ml-auto text-muted/70 tabular-nums">38 ms</span>
      </div>
    </div>
  );
}

/** Closing call to action as a floating card: travelling border light, cursor spotlight and a scroll-driven entrance. */
export default function FinalCTA() {
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = card.current!;
    const ctx = gsap.context(() => {
      // Entrance: card rises out of a slight 3D tilt as it scrolls in
      gsap.fromTo(el, { rotationX: 14, y: 120, scale: 0.9, opacity: 0.3 }, {
        rotationX: 0, y: 0, scale: 1, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: wrap.current, start: 'top bottom', end: 'top 30%', scrub: 0.8 },
      });
    });

    // Spotlight follows the pointer inside the card (CSS vars, no re-render)
    if (!isFinePointer()) return () => ctx.revert();
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', `${e.clientX - r.left}px`);
      el.style.setProperty('--sy', `${e.clientY - r.top}px`);
    };
    el.addEventListener('pointermove', move);
    return () => { el.removeEventListener('pointermove', move); ctx.revert(); };
  }, []);

  const copy = () => {
    navigator.clipboard?.writeText(site.email).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); });
  };

  return (
    <section id="contact" className="section" aria-labelledby="cta-title">
      <div ref={wrap} className="container-x [perspective:1400px]">
        <div ref={card} className="cta-card group/card relative rounded-[2rem] p-px will-change-transform">
          {/* Travelling border light */}
          <span aria-hidden="true" className="cta-beam pointer-events-none absolute inset-0 rounded-[2rem]" />

          <div className="relative overflow-hidden rounded-[calc(2rem-1px)] bg-elevated">
            {/* Ambient layers */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="bg-lines absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,#000,transparent_75%)]" />
              <div className="orb orb-drift -top-1/2 -right-1/4 h-[36rem] w-[36rem] opacity-70" />
              <div className="cta-spot absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100" />
            </div>

            <div className="relative grid gap-14 p-7 sm:p-10 md:p-14 lg:grid-cols-12 lg:gap-10 lg:p-16">
              {/* Copy */}
              <div className="flex flex-col lg:col-span-7">
                <Reveal as="p" className="eyebrow"><span className="text-fg">07.</span> contact</Reveal>
                <SplitText id="cta-title" lines={['Have a project', 'in mind? *Let’s*', '*build it.*']}
                  className="mt-7 text-[clamp(2.6rem,6vw,5.6rem)] leading-[0.92] font-medium tracking-[-0.055em]" />
                <Reveal as="p" index={2} className="mt-8 max-w-md text-lg leading-relaxed text-muted">
                  A backend to design, an API to scale or a product to ship: my inbox is open.
                </Reveal>

                <Reveal index={3} className="mt-10 flex flex-wrap items-center gap-3">
                  <Magnetic>
                    <a href={`mailto:${site.email}`} data-cursor="Write" className="btn btn-primary">
                      <Icon name="mail" size={16} /> Start a project <Icon name="arrowUpRight" size={15} className="nudge" />
                    </a>
                  </Magnetic>
                  <button type="button" onClick={copy}
                    className="btn btn-ghost font-mono text-[13px]!" aria-live="polite">
                    {copied ? <><Icon name="check" size={15} /> copied</> : <>copy email</>}
                  </button>
                </Reveal>

                <Reveal index={4} className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-12 text-sm text-muted">
                  <span className="flex items-center gap-2"><span className="pulse-dot" /> Available for new projects</span>
                  <a href={site.socials.linkedin} target="_blank" rel="noopener" className="link-line hover:text-fg">LinkedIn</a>
                  <a href={site.socials.github} target="_blank" rel="noopener" className="link-line hover:text-fg">GitHub</a>
                </Reveal>
              </div>

              {/* Request panel */}
              <Reveal index={2} className="lg:col-span-5 lg:self-center">
                <div className="cta-float">
                  <HttpPanel />
                </div>
                <p className="mt-4 text-center font-mono text-[11px] text-muted/70">// or just say hi: {site.email}</p>
              </Reveal>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        /* Border light: a conic gradient whose angle rotates, masked to a 1px ring */
        @property --beam { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
        .cta-card { background: var(--border); }
        .cta-beam {
          padding: 1px;
          background: conic-gradient(from var(--beam), transparent 0deg, transparent 250deg, var(--coral) 320deg, #ffd2cb 340deg, transparent 360deg);
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude;
          animation: beam 6s linear infinite;
        }
        .group\\/card:hover .cta-beam { animation-duration: 2.5s; }
        @keyframes beam { to { --beam: 360deg; } }

        .cta-spot { background: radial-gradient(520px circle at var(--sx, 50%) var(--sy, 50%), var(--accent-soft), transparent 60%); }
        .cta-float { animation: cta-float 7s ease-in-out infinite; }
        @keyframes cta-float { 0%, 100% { transform: translate3d(0, 0, 0) rotate(-.6deg); } 50% { transform: translate3d(0, -10px, 0) rotate(.6deg); } }

        /* HTTP panel: lines print on view, then the response arrives */
        .http-line { opacity: 0; transform: translate3d(-6px, 0, 0); transition: opacity .3s, transform .5s cubic-bezier(.16,1,.3,1); transition-delay: calc(var(--l) * 110ms + 200ms); }
        .http-panel.is-in .http-line { opacity: 1; transform: none; }
        .http-response { transform: translate3d(0, 100%, 0); opacity: 0; transition: transform .7s cubic-bezier(.16,1,.3,1) 1.4s, opacity .4s 1.4s; }
        .http-panel.is-in .http-response { transform: none; opacity: 1; }
        .http-state::after { content: 'ready'; }
        .http-panel.is-in .http-state::after { content: 'sent'; }
        .http-panel.is-in .http-live { background: #3ecf8e; transition: background-color .3s 1.4s; }

        @media (prefers-reduced-motion: reduce) {
          .cta-beam, .cta-float { animation: none; }
          .http-line, .http-response { opacity: 1; transform: none; transition: none; }
        }
      `}</style>
    </section>
  );
}
