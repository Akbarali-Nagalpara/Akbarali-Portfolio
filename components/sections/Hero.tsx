'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { about, site } from '@/lib/data';
import { bootDelay, isFinePointer, prefersReducedMotion } from '@/lib/motion';
import Magnetic from '@/components/ui/Magnetic';
import Icon from '@/components/ui/Icon';
import SplitText from '@/components/ui/SplitText';
import Counter from '@/components/ui/Counter';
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

/** Circular text that slowly rotates around an arrow. */
function Badge() {
  const text = 'Available for work · Available for work · ';
  return (
    <Link href="/#contact" aria-label="Available for new projects: get in touch" data-cursor="Say hi"
      className="group relative grid size-32 place-items-center rounded-full bg-bg/80 backdrop-blur-md md:size-36">
      <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 size-full" aria-hidden="true">
        <defs><path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
        <text className="fill-fg font-mono text-[7px] tracking-[.18em] uppercase"><textPath href="#badge-circle">{text}</textPath></text>
      </svg>
      <span className="grid size-12 place-items-center rounded-full bg-coral text-ink transition-transform duration-700 ease-out-expo group-hover:rotate-45 group-hover:scale-110">
        <Icon name="arrowUpRight" size={20} />
      </span>
    </Link>
  );
}

/** Types the text once, after the intro. */
function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) { setN(text.length); return; }
    let i = 0, iv = 0;
    const start = window.setTimeout(() => {
      iv = window.setInterval(() => { i++; setN(i); if (i >= text.length) clearInterval(iv); }, 38);
    }, bootDelay() * 1000 + 250);
    return () => { clearTimeout(start); clearInterval(iv); };
  }, [text]);
  return <span className="text-fg"><span className="sr-only">{text}</span><span aria-hidden="true">{text.slice(0, n)}</span><span aria-hidden="true" className="caret" /></span>;
}

/** Glass chip with a live-updating latency sparkline. */
function LiveChip() {
  const [pts, setPts] = useState<number[]>(() => Array.from({ length: 18 }, (_, i) => 38 + Math.sin(i * 0.9) * 6));
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const iv = setInterval(() => setPts((p) => [...p.slice(1), Math.max(24, Math.min(56, p[p.length - 1]! + (Math.random() - 0.5) * 14))]), 900);
    return () => clearInterval(iv);
  }, []);
  const last = Math.round(pts[pts.length - 1]!);
  // Rounded so server and client render identical markup (no hydration mismatch)
  const path = pts.map((v, i) => `${i ? 'L' : 'M'}${((i / (pts.length - 1)) * 100).toFixed(1)},${(30 - ((v - 20) / 40) * 26).toFixed(1)}`).join(' ');
  return (
    <div className="w-48 rounded-2xl border border-white/10 bg-ink/55 p-3.5 font-mono text-[10px] text-paper shadow-[0_20px_50px_-20px_rgba(0,0,0,.7)] backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-paper/60"><span className="pulse-dot scale-75" /> api.latency.p95</span>
        <span className="tabular-nums text-paper">{last}ms</span>
      </div>
      <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="mt-2.5 h-9 w-full" aria-hidden="true">
        <defs>
          <linearGradient id="spark" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f95c4b" stopOpacity=".45" /><stop offset="1" stopColor="#f95c4b" stopOpacity="0" /></linearGradient>
        </defs>
        <path d={`${path} L100,32 L0,32 Z`} fill="url(#spark)" className="transition-[d] duration-700 ease-out" />
        <path d={path} fill="none" stroke="#f95c4b" strokeWidth="1.4" vectorEffect="non-scaling-stroke" className="transition-[d] duration-700 ease-out" />
      </svg>
      <div className="mt-2 flex justify-between text-paper/50"><span>uptime 99.99%</span><span>1.2k rps</span></div>
    </div>
  );
}

/** Portrait that tilts toward the pointer with a moving glare highlight. */
function TiltPortrait() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinePointer() || prefersReducedMotion()) return;
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3' });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * 16); rx((0.5 - py) * 16);
      el.style.setProperty('--gx', `${px * 100}%`); el.style.setProperty('--gy', `${py * 100}%`);
    };
    const leave = () => { rx(0); ry(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);
  return (
    <div className="[perspective:900px]">
      <div ref={ref} className="group/p relative [transform-style:preserve-3d]">
        <div className="clip-load relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-subtle" style={{ ['--d' as string]: '0.3s' }}>
          <Image src="/profile.jpg" alt={`Portrait of ${site.name}`} fill priority sizes="(min-width: 1024px) 288px, 70vw"
            className="scale-[1.04] object-cover object-[50%_25%] grayscale-[25%] transition-[filter,transform] duration-1000 ease-out-expo group-hover/p:scale-100 group-hover/p:grayscale-0" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover/p:opacity-100"
            style={{ background: 'radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgba(255,255,255,.75), transparent 55%)' }} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[1.25rem] ring-1 ring-white/10 ring-inset" />
        </div>
      </div>
    </div>
  );
}

const d = (s: number) => ({ ['--d' as string]: `${s}s` }) as CSSProperties;

export default function Hero() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = section.current!;
    const ctx = gsap.context(() => {
      // Scroll-out: layers leave at different speeds (depth); scrub lag keeps it silky
      const st = { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.6 };
      gsap.to('[data-hero-title]', { yPercent: -24, scale: 0.96, opacity: 0.1, transformOrigin: 'left top', ease: 'none', scrollTrigger: st });
      gsap.to('[data-hero-photo]', { yPercent: -14, ease: 'none', scrollTrigger: st });
      gsap.to('[data-hero-band]', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { ...st, start: 'top+=10% top' } });
      gsap.to('[data-hero-orb]', { yPercent: 40, ease: 'none', scrollTrigger: st });
    }, el);

    // Pointer parallax: each layer drifts by its own depth
    if (!isFinePointer()) return () => ctx.revert();
    const layers = gsap.utils.toArray<HTMLElement>('[data-depth]', el).map((n) => ({
      depth: Number(n.dataset.depth),
      x: gsap.quickTo(n, 'x', { duration: 1.2, ease: 'power3' }),
      y: gsap.quickTo(n, 'y', { duration: 1.2, ease: 'power3' }),
    }));
    const move = (e: PointerEvent) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      layers.forEach((l) => { l.x(nx * l.depth); l.y(ny * l.depth); });
    };
    el.addEventListener('pointermove', move);
    return () => { el.removeEventListener('pointermove', move); ctx.revert(); };
  }, []);

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-28 pb-12 md:pt-32 md:pb-14">
      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <HeroField />
        <div data-hero-orb className="absolute -top-40 right-[-10%] h-[42rem] w-[42rem]">
          <div data-depth="-60" className="absolute inset-0"><div className="orb orb-drift inset-0" /></div>
        </div>
        <div className="orb bottom-[-20%] left-[-15%] h-[30rem] w-[30rem] opacity-50" />
      </div>

      <div className="container-x flex flex-1 flex-col">
        {/* Meta row */}
        <div className="fade-load flex flex-wrap items-center justify-between gap-4 text-sm text-muted" style={d(0)}>
          <span className="inline-flex items-center gap-2.5 rounded-full border border-line px-3.5 py-1.5 font-mono text-xs">
            <span className="pulse-dot" /> <span className="text-fg">status</span>: <span className="text-[#3ecf8e]">200 OK</span>
            <span className="text-muted/60">·</span> open to work
          </span>
          <span className="font-mono text-xs">
            <span className="text-accent-text">~/akbarali</span> <span className="text-muted/60">$</span> <Typed text="whoami --role" />
            <span className="ml-3 hidden text-muted/70 sm:inline">// {site.location} · <LocalClock /> IST</span>
          </span>
        </div>

        {/* Headline, with the portrait tucked into the open space on its right (lg+) */}
        <div className="relative mt-10 md:mt-12">
          <div data-hero-title>
           <div data-depth="-14">
            <SplitText as="h1" id="hero-title" onLoad delay={0.05} lines={site.headline}
              className="hero-caret hero-shine text-[clamp(3.4rem,min(10vw,17svh),10rem)] leading-[0.88] font-medium tracking-[-0.06em] md:[&>span:nth-child(2)]:pl-[14%]" />
           </div>
          </div>
          <div data-hero-photo className="relative mt-12 w-[min(17rem,70vw)] lg:absolute lg:top-1 lg:right-0 lg:mt-0 lg:w-[min(18rem,21vw)]">
            <div data-depth="22"><TiltPortrait /></div>
            <div data-depth="40" className="absolute -top-12 -left-28 hidden xl:block"><div className="fade-load" style={d(0.75)}><LiveChip /></div></div>
            <div data-depth="34" className="absolute -right-16 -bottom-10 lg:right-auto lg:-bottom-12 lg:-left-16"><div className="fade-load" style={d(0.6)}><Badge /></div></div>
          </div>
        </div>

        {/* Lower band: intro + CTAs · stats */}
        <div data-hero-band className="mt-16 grid items-end gap-12 md:mt-auto md:grid-cols-12 md:gap-8 md:pt-14">
          <div className="md:col-span-7 lg:col-span-6">
            <p className="fade-load mb-4 font-mono text-xs text-muted/70" style={d(0.35)}>/** {site.role} */</p>
            <p className="fade-load max-w-xl text-lg leading-relaxed text-muted md:text-xl" style={d(0.4)}>
              I’m <span className="text-fg">{site.name}</span>, a backend engineer designing clean APIs, solid data models and
              distributed systems with <span className="text-fg">Java, Spring Boot, Kafka</span> and <span className="text-fg">PostgreSQL</span>.
            </p>
            <div className="fade-load mt-8 flex flex-wrap items-center gap-3" style={d(0.5)}>
              <Magnetic><Link href="/#projects" className="btn btn-primary">See selected work <Icon name="arrowDown" size={16} /></Link></Magnetic>
              <Magnetic><a href={site.socials.github} target="_blank" rel="noopener" className="btn btn-ghost"><Icon name="github" size={16} /> GitHub</a></Magnetic>
            </div>
          </div>

          <dl className="fade-load grid grid-cols-3 gap-6 border-t border-line pt-6 md:col-span-5 md:col-start-8 lg:col-span-5 lg:col-start-8" style={d(0.6)}>
            {about.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mt-1 font-mono text-xs text-muted">{s.label.toLowerCase().replace(/ /g, '_')}</dt>
                <dd className="font-display text-4xl font-medium tracking-[-0.05em] md:text-5xl"><Counter value={s.value} /><span className="text-accent-text">{s.suffix}</span></dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

    </section>
  );
}
