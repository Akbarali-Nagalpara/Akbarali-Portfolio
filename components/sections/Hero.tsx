'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site, stack } from '@/lib/data';
import { bootDelay, isFinePointer, prefersReducedMotion } from '@/lib/motion';
import Magnetic from '@/components/ui/Magnetic';
import Icon from '@/components/ui/Icon';
import SplitText from '@/components/ui/SplitText';
import HeroField from '@/components/ui/HeroField';

gsap.registerPlugin(ScrollTrigger);

/** Live local time in the site owner's timezone (client-only to avoid hydration mismatch). */
function LocalClock() {
  const [t, setT] = useState('--:--');
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: site.timezone, hour: '2-digit', minute: '2-digit' });
    const tick = () => setT(f.format(new Date()));
    tick();
    const iv = setInterval(tick, 15_000);
    return () => clearInterval(iv);
  }, []);
  return <span className="tabular-nums">{t}</span>;
}

const TYPE_MS = 38;
const typeStart = () => bootDelay() * 1000 + 250;

/** Types the text once, after the intro. */
function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) { setN(text.length); return; }
    let i = 0, iv = 0;
    const start = window.setTimeout(() => {
      iv = window.setInterval(() => { i++; setN(i); if (i >= text.length) clearInterval(iv); }, TYPE_MS);
    }, typeStart());
    return () => { clearTimeout(start); clearInterval(iv); };
  }, [text]);
  const done = n >= text.length;
  return (
    <span className="text-fg">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, n)}</span>
      {!done && <span aria-hidden="true" className="caret" />}
    </span>
  );
}

/** Cycles through roles with a masked slide + blur, starting once the command has typed out. */
function RoleRotator({ roles, after }: { roles: string[]; after: string }) {
  const [{ i, prev }, setRole] = useState({ i: 0, prev: -1 });
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion()) { setShown(true); return; }
    let iv = 0;
    const start = window.setTimeout(() => {
      setShown(true);
      iv = window.setInterval(() => setRole((r) => ({ i: (r.i + 1) % roles.length, prev: r.i })), 2600);
    }, typeStart() + after.length * TYPE_MS + 200);
    return () => { clearTimeout(start); clearInterval(iv); };
  }, [roles.length, after]);

  return (
    <span className={`role-line ${shown ? 'is-shown' : ''}`}>
      <span className="text-mint" aria-hidden="true">→</span>{' '}
      <span className="sr-only">{roles.join(', ')}</span>
      <span className="roles" aria-hidden="true">
        {roles.map((r, k) => (
          <span key={r} className={k === i ? 'is-on' : k === prev ? 'is-out' : undefined}>{r}</span>
        ))}
      </span>
      <span aria-hidden="true" className="caret" />
    </span>
  );
}

/** A small rolling request log; decorative, matches the globe's simulated traffic. */
const ROUTES = [
  ['GET', '/v1/orders'], ['POST', '/v1/payments'], ['GET', '/v1/users/me'], ['PUT', '/v1/cart'],
  ['GET', '/v1/catalog'], ['POST', '/v1/auth/token'], ['DELETE', '/v1/sessions'], ['GET', '/v1/health'],
] as const;
type Line = { id: number; m: string; p: string; s: number; ms: number };
const seed: Line[] = [
  { id: 2, m: 'POST', p: '/v1/payments', s: 201, ms: 42 },
  { id: 1, m: 'GET', p: '/v1/orders', s: 200, ms: 18 },
  { id: 0, m: 'GET', p: '/v1/health', s: 200, ms: 3 },
];

function TrafficLog() {
  const [lines, setLines] = useState<Line[]>(seed);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let id = 3;
    const iv = setInterval(() => {
      const [m, p] = ROUTES[Math.floor(Math.random() * ROUTES.length)];
      const s = m === 'POST' ? 201 : m === 'DELETE' ? 204 : 200;
      const ms = Math.round(4 + Math.random() * 46);
      setLines((l) => [{ id: id++, m, p, s, ms }, ...l].slice(0, 3));
    }, 1700);
    return () => clearInterval(iv);
  }, []);
  return (
    <ul className="space-y-1.5 font-mono text-[11px]">
      {lines.map((l, k) => (
        <li key={l.id} className="log-line flex items-center gap-2" style={{ opacity: 1 - k * 0.28 }}>
          <span className={`w-11 ${l.m === 'GET' ? 'text-sky' : l.m === 'POST' ? 'text-mint' : 'text-amber'}`}>{l.m}</span>
          <span className="flex-1 truncate text-fg/90">{l.p}</span>
          <span className="text-mint">{l.s}</span>
          <span className="w-9 text-right tabular-nums text-muted">{l.ms}ms</span>
        </li>
      ))}
    </ul>
  );
}

function StackIcon({ name, className = '' }: { name: string; className?: string }) {
  const s = stack.find((x) => x.title === name);
  return s ? <svg viewBox="0 0 24 24" className={`fill-current ${className}`} aria-hidden="true"><path d={s.path} /></svg> : null;
}

// three.js is loaded only on the client, after first paint, so it never blocks LCP
const SystemGlobe = dynamic(() => import('@/components/three/SystemGlobe'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center"><div className="size-2/3 rounded-full bg-[radial-gradient(closest-side,rgba(139,123,255,.25),transparent)]" /></div>,
});

const d = (s: number) => ({ ['--d' as string]: `${s}s` }) as CSSProperties;
const featured = ['Java', 'Spring Boot', 'Kafka', 'Redis', 'PostgreSQL', 'Docker'];
const pipeline = ['Kafka', 'Redis', 'PostgreSQL'];
const CMD = 'whoami --role';

export default function Hero() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = section.current!;
    const ctx = gsap.context(() => {
      // Scroll-out: copy lifts, fades and softens; the globe sinks and grows slightly
      const st = { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.6 };
      gsap.to('[data-hero-copy]', { yPercent: -18, opacity: 0, filter: 'blur(6px)', ease: 'none', scrollTrigger: st });
      gsap.to('[data-hero-globe]', { yPercent: 12, scale: 1.08, ease: 'none', scrollTrigger: st });
      gsap.to('[data-hero-cue]', { opacity: 0, y: 20, ease: 'none', scrollTrigger: { ...st, end: '20% top' } });
    }, el);

    if (!isFinePointer()) return () => ctx.revert();
    const layers = gsap.utils.toArray<HTMLElement>('[data-depth]', el).map((n) => ({
      depth: Number(n.dataset.depth),
      x: gsap.quickTo(n, 'x', { duration: 1.2, ease: 'power3' }),
      y: gsap.quickTo(n, 'y', { duration: 1.2, ease: 'power3' }),
    }));
    // Spotlight position eases toward the pointer for a soft, trailing glow
    const spot = { x: innerWidth * 0.7, y: innerHeight * 0.4 };
    const setSpot = () => { el.style.setProperty('--hx', `${spot.x}px`); el.style.setProperty('--hy', `${spot.y}px`); };
    const move = (e: PointerEvent) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      layers.forEach((l) => { l.x(nx * l.depth); l.y(ny * l.depth); });
      const r = el.getBoundingClientRect();
      gsap.to(spot, { x: e.clientX - r.left, y: e.clientY - r.top, duration: 0.9, ease: 'power3', overwrite: true, onUpdate: setSpot });
    };
    el.addEventListener('pointermove', move);
    return () => { el.removeEventListener('pointermove', move); gsap.killTweensOf(spot); ctx.revert(); };
  }, []);

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className="hero relative isolate flex min-h-[100svh] items-center overflow-hidden pt-28 pb-24 md:pt-32">
      {/* Ambient background: aurora, perspective grid, dot field, pointer spotlight */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div data-depth="-40" className="hero-aurora"><i /><i /><i /></div>
        <div className="hero-grid" />
        <HeroField />
        <div className="hero-spot" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-bg to-transparent" />
      </div>

      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-6">
        {/* Copy */}
        <div data-hero-copy className="relative z-[1] lg:col-span-7">
          <div className="fade-load flex flex-wrap items-center gap-3 font-mono text-xs text-muted" style={d(0)}>
            <span className="glow-pill inline-flex items-center gap-2.5 px-3.5 py-1.5">
              <span className="pulse-dot" /> <span className="text-fg">status</span>: <span className="text-mint">200 OK</span>
              <span className="text-muted/60">·</span> open to work
            </span>
            <span className="hidden items-center gap-2 rounded-full border border-line bg-elevated/60 px-3.5 py-1.5 backdrop-blur-md sm:inline-flex">
              {site.location} · <LocalClock /> IST
            </span>
          </div>

          <div className="fade-load mt-8 space-y-1 font-mono text-sm" style={d(0.05)}>
            <p><span className="text-accent-text">~/akbarali</span> <span className="text-muted/60">$</span> <Typed text={CMD} /></p>
            <p className="h-5"><RoleRotator roles={site.roles} after={CMD} /></p>
          </div>

          <div data-depth="-10">
            <SplitText as="h1" id="hero-title" onLoad delay={0.05} lines={site.headline}
              className="hero-title hero-shine mt-5 text-[clamp(3.2rem,min(8.2vw,15svh),8.4rem)] leading-[0.9] font-medium tracking-[-0.06em]" />
          </div>

          <p className="fade-load mt-8 max-w-xl text-lg leading-relaxed text-muted md:text-xl" style={d(0.4)}>
            I’m <span className="text-fg">{site.name}</span>, a backend engineer designing clean APIs, solid data models and
            distributed systems that keep working when traffic spikes.
          </p>

          <div className="fade-load mt-9 flex flex-wrap items-center gap-3" style={d(0.5)}>
            <Magnetic><Link href="/#projects" className="btn btn-primary btn-shine">See selected work <Icon name="arrowDown" size={16} /></Link></Magnetic>
            <Magnetic><Link href="/#contact" className="btn btn-ghost backdrop-blur-md">Let’s talk <Icon name="arrowUpRight" size={16} className="nudge" /></Link></Magnetic>
          </div>

          {/* Core stack chips: each pops in on its own beat */}
          <ul className="mt-12 flex flex-wrap items-center gap-2" aria-label="Core stack">
            {featured.map((name, i) => (
              <li key={name} style={{ ['--i' as string]: i } as CSSProperties}
                className="chip-in group flex items-center gap-2 rounded-full border border-line bg-elevated/50 py-1.5 pr-3.5 pl-2 text-sm text-muted backdrop-blur-md transition-[color,border-color,transform] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:border-line-strong hover:text-fg">
                <StackIcon name={name} className="size-4 transition-colors duration-300 group-hover:fill-coral" />
                {name}
              </li>
            ))}
          </ul>
        </div>

        {/* 3D system globe with floating glass cards */}
        <div data-hero-globe className="relative lg:col-span-5">
          <div className="fade-load relative mx-auto aspect-square w-full max-w-[34rem] lg:-mr-10 lg:max-w-none lg:w-[115%]" style={d(0.2)}>
            <div aria-hidden="true" className="globe-halo" />
            <SystemGlobe className="absolute inset-0" />

            {/* Request log */}
            <div data-depth="22" className="absolute -left-2 top-[8%] hidden w-64 sm:block lg:-left-10">
              <div className="fade-load" style={d(0.9)}>
                <div className="glass float-a p-3.5">
                  <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[.14em] text-muted">
                    <span className="flex items-center gap-1.5"><span className="pulse-dot scale-75" /> traffic.log</span>
                    <span className="text-muted/70">sample</span>
                  </div>
                  <TrafficLog />
                </div>
              </div>
            </div>

            {/* Event pipeline */}
            <div data-depth="34" className="absolute -right-2 bottom-[12%] hidden sm:block lg:right-6">
              <div className="fade-load" style={d(1.05)}>
                <div className="glass float-b px-4 py-3">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[.14em] text-muted">event pipeline</p>
                  <div className="flex items-center gap-2">
                    {pipeline.map((n, k) => (
                      <span key={n} className="contents">
                        <span title={n} className="grid size-8 place-items-center rounded-lg border border-line bg-subtle/70 text-fg">
                          <StackIcon name={n} className="size-4" />
                        </span>
                        {k < pipeline.length - 1 && <span className="pipe w-8" style={{ ['--i' as string]: k } as CSSProperties} />}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Currently */}
            <div data-depth="14" className="absolute bottom-[2%] left-[6%] hidden md:block">
              <div className="fade-load" style={d(1.2)}>
                <a href={site.company.url} target="_blank" rel="noreferrer" className="glass float-c group flex items-center gap-3 py-2 pr-4 pl-2 text-sm">
                  <span className="grid size-8 place-items-center rounded-full bg-coral font-mono text-[11px] font-semibold text-ink">{site.monogram}</span>
                  <span className="leading-tight">
                    <span className="block font-mono text-[10px] uppercase tracking-[.14em] text-muted">currently</span>
                    <span className="text-fg">Building at {site.company.name}</span>
                  </span>
                  <Icon name="arrowUpRight" size={14} className="text-muted transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg" />
                </a>
              </div>
            </div>
          </div>
          <p className="fade-load mt-2 text-center font-mono text-[11px] text-muted/70 lg:-mr-16" style={d(0.7)}>// drag to spin · live request traffic</p>
        </div>
      </div>

      {/* Scroll cue */}
      <div data-hero-cue aria-hidden="true" className="absolute inset-x-0 bottom-6 hidden justify-center md:flex">
        <div className="fade-load flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[.2em] text-muted" style={d(1.3)}>
          scroll
          <span className="relative h-10 w-px overflow-hidden bg-line"><span className="scroll-drip absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent to-coral" /></span>
        </div>
      </div>
    </section>
  );
}
