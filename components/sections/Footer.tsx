'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { nav, site } from '@/lib/data';
import { isFinePointer, prefersReducedMotion } from '@/lib/motion';
import Icon from '@/components/ui/Icon';
import { useInView } from '@/components/ui/useInView';
import { useLenis } from '@/components/providers/SmoothScroll';

gsap.registerPlugin(ScrollTrigger);

const ticker = ['Backend engineering', 'API design', 'System design', 'Spring Boot', 'Kafka', 'PostgreSQL', 'Open to work'];

/** Live HH:MM:SS in the owner's timezone (client-only, avoids hydration mismatch). */
function Clock() {
  const [t, setT] = useState('--:--:--');
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: site.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const tick = () => setT(f.format(new Date()));
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, []);
  return <span className="tabular-nums">{t}</span>;
}

/** Terminal line that types its command once the footer is in view, then prints the output. */
function TerminalLine() {
  const ref = useRef<HTMLParagraphElement>(null);
  const cmd = 'echo "thanks for scrolling"';
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) { setN(cmd.length); return; }
    let iv = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      let i = 0;
      iv = window.setInterval(() => { i++; setN(i); if (i >= cmd.length) clearInterval(iv); }, 28);
    }, { threshold: 1 });
    io.observe(el);
    return () => { io.disconnect(); clearInterval(iv); };
  }, []);
  const done = n >= cmd.length;
  return (
    <div className="font-mono text-xs sm:text-sm">
      <p ref={ref}>
        <span className="text-accent-text">~/akbarali</span> <span className="text-muted/60">$</span>{' '}
        <span className="sr-only">{cmd}</span>
        <span aria-hidden="true" className="text-fg">{cmd.slice(0, n)}</span>
        {!done && <span aria-hidden="true" className="caret" />}
      </p>
      <p aria-hidden={!done} className={`mt-1 text-muted transition-[opacity,transform] duration-300 ${done ? 'opacity-100' : 'translate-y-1 opacity-0'}`}>
        thanks for scrolling <span className="text-coral">✦</span><span className="caret" />
      </p>
    </div>
  );
}

/** Back-to-top button whose ring fills with page scroll progress. */
function BackToTop() {
  const ring = useRef<SVGCircleElement>(null);
  const lenis = useLenis();
  useEffect(() => {
    let raf = 0;
    const C = 2 * Math.PI * 27;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? scrollY / max : 0;
        if (ring.current) ring.current.style.strokeDashoffset = String(C * (1 - p));
      });
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); };
  }, []);
  const toTop = () => (lenis ? lenis.scrollTo(0, { duration: 1.2 }) : window.scrollTo({ top: 0, behavior: 'smooth' }));
  return (
    <button type="button" onClick={toTop} aria-label="Back to top" data-cursor="Top"
      className="group relative grid size-16 shrink-0 place-items-center rounded-full">
      <svg viewBox="0 0 60 60" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="30" cy="30" r="27" fill="none" stroke="var(--border-strong)" strokeWidth="1" />
        <circle ref={ring} cx="30" cy="30" r="27" fill="none" stroke="var(--coral)" strokeWidth="1.5" strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 27} strokeDashoffset={2 * Math.PI * 27} />
      </svg>
      <span className="absolute inset-[5px] scale-0 rounded-full bg-coral transition-transform duration-300 ease-out-expo group-hover:scale-100" />
      <span className="relative overflow-hidden transition-colors duration-300 group-hover:text-ink">
        <Icon name="arrowDown" size={18} className="rotate-180 transition-transform duration-300 ease-out-expo group-hover:-translate-y-[150%]" />
        <Icon name="arrowDown" size={18} className="absolute inset-0 translate-y-[150%] rotate-180 transition-transform duration-300 ease-out-expo group-hover:translate-y-0" />
      </span>
    </button>
  );
}

/** Rolling hover label used for footer links. */
function Roll({ children }: { children: string }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-300 ease-out-expo group-hover:-translate-y-full">{children}</span>
      <span aria-hidden="true" className="absolute inset-0 translate-y-full text-fg transition-transform duration-300 ease-out-expo group-hover:translate-y-0">{children}</span>
    </span>
  );
}

/**
 * Giant name: letters rise one after another, driven by scroll through the last stretch of the
 * page (so the motion is always in view and lands exactly at the bottom). Near the cursor they
 * lift and turn coral.
 */
function BigName() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const footer = el.closest('footer')!;
    const ctx = gsap.context(() => {
      // Trigger on the (untransformed) footer, ending at the very bottom of the page
      gsap.fromTo(el.children, { yPercent: 110, rotate: 10, opacity: 0 }, {
        yPercent: 0, rotate: 0, opacity: 1, ease: 'power2.out', stagger: 0.12,
        scrollTrigger: {
          trigger: footer, start: () => `bottom-=${el.offsetHeight + 40} bottom`, end: 'bottom bottom',
          scrub: 0.5, invalidateOnRefresh: true,
        },
      });
    }, el);

    if (!isFinePointer()) return () => ctx.revert();
    const letters = gsap.utils.toArray<HTMLElement>('[data-l]', el).map((n) => ({
      n, y: gsap.quickTo(n, 'yPercent', { duration: 0.45, ease: 'power3' }),
      s: gsap.quickTo(n, 'scaleY', { duration: 0.45, ease: 'power3' }),
    }));
    const move = (e: PointerEvent) => {
      letters.forEach(({ n, y, s }) => {
        const r = n.getBoundingClientRect();
        const f = Math.max(0, 1 - Math.abs(e.clientX - (r.left + r.width / 2)) / 260);
        y(-f * 14); s(1 + f * 0.12);
        n.style.color = f > 0.55 ? 'var(--coral)' : '';
      });
    };
    const leave = () => letters.forEach(({ n, y, s }) => { y(0); s(1); n.style.color = ''; });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); ctx.revert(); };
  }, []);
  return (
    <p ref={ref} aria-hidden="true"
      className="big-name flex select-none justify-center overflow-hidden pt-[4vw] font-display text-[clamp(4rem,25.8vw,23rem)] leading-[0.8] font-medium tracking-[-0.075em]">
      {site.shortName.split('').map((c, i) => (
        <span key={i} className="inline-block origin-bottom-left will-change-transform">
          <span data-l className="inline-block origin-bottom transition-colors duration-200">{c}</span>
        </span>
      ))}
    </p>
  );
}

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  useInView(grid, { threshold: 0.15 });

  // Parallax reveal: the footer content slides up from beneath as the page ends
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(inner.current, { yPercent: -18 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
      });
    });
    return () => ctx.revert();
  }, []);

  const copy = () => navigator.clipboard?.writeText(site.email).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });

  return (
    <footer ref={root} className="relative overflow-hidden">
      <div ref={inner} className="relative rounded-t-[2rem] border-t border-line bg-elevated will-change-transform">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[2rem]">
          <div className="orb -bottom-1/3 left-1/2 h-[40rem] w-[60rem] -translate-x-1/2 opacity-60" />
        </div>

        <div className="container-x relative">
          {/* Terminal + back to top */}
          <div className="flex items-center justify-between gap-6 border-b border-line py-10">
            <TerminalLine />
            <BackToTop />
          </div>

          {/* Link grid: items rise in quickly, one after another */}
          <div ref={grid} className="foot-grid grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            <div className="foot-item sm:col-span-2 lg:col-span-5" style={{ ['--i' as string]: 0 }}>
              <p className="font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05] italic">Got an idea?<br /><span className="text-accent-text">Let’s ship it.</span></p>
              <button type="button" onClick={copy} className="group mt-6 inline-flex items-center gap-3 text-lg" aria-live="polite">
                <span className="link-line">{site.email}</span>
                <span className={`grid size-8 place-items-center rounded-full border transition-colors duration-200 ${copied ? 'border-[#3ecf8e] text-[#3ecf8e]' : 'border-line-strong text-muted group-hover:border-coral group-hover:text-coral'}`}>
                  <Icon name={copied ? 'check' : 'plus'} size={14} />
                </span>
                <span className="sr-only">{copied ? 'Email copied' : 'Copy email'}</span>
              </button>
            </div>

            <nav aria-label="Footer" className="foot-item lg:col-span-2" style={{ ['--i' as string]: 1 }}>
              <p className="font-mono text-[10px] tracking-[.16em] text-muted uppercase"><span className="text-accent-text">//</span> navigate</p>
              <ul className="mt-5 space-y-2">
                {nav.map((l, i) => (
                  <li key={l.href}>
                    <Link href={l.href} className="group flex items-center gap-3 text-muted">
                      <span className="font-mono text-[10px] text-muted/50 transition-colors duration-200 group-hover:text-coral">0{i + 1}</span>
                      <Roll>{l.label}</Roll>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="foot-item lg:col-span-2" style={{ ['--i' as string]: 2 }}>
              <p className="font-mono text-[10px] tracking-[.16em] text-muted uppercase"><span className="text-accent-text">//</span> elsewhere</p>
              <ul className="mt-5 space-y-2">
                {[
                  { label: 'GitHub', href: site.socials.github, icon: 'github' as const },
                  { label: 'LinkedIn', href: site.socials.linkedin, icon: 'linkedin' as const },
                  { label: site.company.name, href: site.company.url, icon: 'arrowUpRight' as const },
                ].map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener" className="group flex items-center gap-3 text-muted">
                      <Icon name={s.icon} size={14} className="transition-[color,transform] duration-300 ease-out-expo group-hover:-rotate-12 group-hover:scale-110 group-hover:text-coral" />
                      <Roll>{s.label}</Roll>
                      <Icon name="arrowUpRight" size={12} className="-translate-x-1 opacity-0 transition-[opacity,transform] duration-300 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="foot-item lg:col-span-3" style={{ ['--i' as string]: 3 }}>
              <p className="font-mono text-[10px] tracking-[.16em] text-muted uppercase"><span className="text-accent-text">//</span> now</p>
              <div className="mt-5 rounded-2xl border border-line bg-bg/50 p-5 font-mono text-xs backdrop-blur-sm">
                <p className="flex items-center justify-between text-muted">local time <span className="text-fg"><Clock /> IST</span></p>
                <p className="mt-3 flex items-center justify-between text-muted">location <span className="text-fg">{site.location}</span></p>
                <p className="mt-3 flex items-center justify-between text-muted">status <span className="flex items-center gap-2 text-[#3ecf8e]"><span className="pulse-dot" /> available</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Fast ticker */}
        <div aria-hidden="true" className="relative overflow-hidden border-y border-line py-3.5">
          <div className="foot-ticker flex w-max font-mono text-xs tracking-[.14em] text-muted uppercase">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {ticker.map((t) => <span key={t} className="flex items-center gap-6 pr-6">{t}<span className="text-coral">✦</span></span>)}
              </div>
            ))}
          </div>
        </div>

        <div className="container-x relative">
          <BigName />
          <div className="flex flex-col items-center justify-between gap-3 border-t border-line py-6 font-mono text-[11px] text-muted sm:flex-row">
            <p>© {new Date().getFullYear()} {site.name}</p>
            <p className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#3ecf8e]" /> all systems operational</p>
            <p>built with Next.js · GSAP · Lenis</p>
          </div>
        </div>
      </div>

      <style>{`
        .foot-item { opacity: 0; transform: translate3d(0, 24px, 0); transition: opacity .5s ease, transform .7s cubic-bezier(.16,1,.3,1); transition-delay: calc(var(--i) * 60ms); }
        .foot-grid.is-in .foot-item { opacity: 1; transform: none; }
        .foot-ticker { animation: foot-ticker 18s linear infinite; }
        .foot-ticker:hover { animation-play-state: paused; }
        @keyframes foot-ticker { to { transform: translate3d(-50%, 0, 0); } }
        @media (prefers-reduced-motion: reduce) {
          .foot-item { opacity: 1; transform: none; animation: none; transition: none; }
          .foot-ticker { animation: none; }
        }
      `}</style>
    </footer>
  );
}
