'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { about, projects, promises, site, stack } from '@/lib/data';
import { prefersReducedMotion } from '@/lib/motion';
import Bento from '@/components/ui/Bento';
import Counter from '@/components/ui/Counter';
import Icon from '@/components/ui/Icon';
import SectionHeading from '@/components/ui/SectionHeading';
import { useInView } from '@/components/ui/useInView';

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties;

/** Small mono label used at the top of each card. */
const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="font-mono text-[10px] tracking-[.16em] text-muted uppercase"><span className="text-tint">//</span> {children}</p>
);

/** Live-updating p95 latency with a sparkline (values rounded so SSR and client match). */
function LiveLatency() {
  const [pts, setPts] = useState<number[]>(() => Array.from({ length: 28 }, (_, k) => 38 + Math.sin(k * 0.7) * 7));
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const iv = setInterval(() => setPts((p) => [...p.slice(1), Math.max(22, Math.min(58, p[p.length - 1]! + (Math.random() - 0.5) * 12))]), 800);
    return () => clearInterval(iv);
  }, []);
  const line = pts.map((v, k) => `${k ? 'L' : 'M'}${((k / (pts.length - 1)) * 100).toFixed(1)},${(44 - ((v - 18) / 44) * 40).toFixed(1)}`).join(' ');
  return (
    <>
      <div className="mt-5 flex items-end justify-between">
        <p className="font-display text-5xl font-medium tracking-[-0.05em] tabular-nums">{Math.round(pts[pts.length - 1]!)}<span className="text-2xl text-muted">ms</span></p>
        <span className="mb-1.5 flex items-center gap-1.5 rounded-full bg-mint/15 px-2.5 py-1 font-mono text-[10px] text-mint"><span className="pulse-dot scale-75" /> healthy</span>
      </div>
      <svg viewBox="0 0 100 46" preserveAspectRatio="none" className="mt-4 h-20 w-full" aria-hidden="true">
        <defs><linearGradient id="lat" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--tint)" stopOpacity=".4" /><stop offset="1" stopColor="var(--tint)" stopOpacity="0" /></linearGradient></defs>
        <path d={`${line} L100,46 L0,46 Z`} fill="url(#lat)" />
        <path d={line} fill="none" stroke="var(--tint)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[10px] text-muted">
        <span>uptime <b className="block text-sm font-medium text-fg">99.99%</b></span>
        <span>throughput <b className="block text-sm font-medium text-fg">1.2k rps</b></span>
        <span>errors <b className="block text-sm font-medium text-fg">0.01%</b></span>
      </div>
    </>
  );
}

const json: [string, string][] = [
  ['name', site.name], ['role', 'Backend Engineer'], ['focus', 'APIs · distributed systems'], ['openToWork', 'true'],
];

/** Terminal that types a curl command once in view, then prints the JSON response line by line. */
function Terminal() {
  const ref = useRef<HTMLDivElement>(null);
  const cmd = 'curl -s api.akbarali.dev/me | jq';
  const [n, setN] = useState(0);
  const [lines, setLines] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) { setN(cmd.length); setLines(json.length + 2); return; }
    let iv = 0, iv2 = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      let k = 0;
      iv = window.setInterval(() => {
        k++; setN(k);
        if (k >= cmd.length) {
          clearInterval(iv);
          let l = 0;
          iv2 = window.setInterval(() => { l++; setLines(l); if (l >= json.length + 2) clearInterval(iv2); }, 140);
        }
      }, 32);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); clearInterval(iv); clearInterval(iv2); };
  }, []);
  const out = ['{', ...json.map(([k, v], j) => `  "${k}": ${v === 'true' ? v : `"${v}"`}${j < json.length - 1 ? ',' : ''}`), '}'];
  return (
    <div ref={ref} className="mt-5 rounded-xl border border-line bg-ink/80 p-4 font-mono text-[12.5px] leading-6 text-paper">
      <p><span className="text-mint">➜</span> <span className="text-sky">~</span> <span className="sr-only">{cmd}</span><span aria-hidden="true">{cmd.slice(0, n)}</span>{n < cmd.length && <span className="caret" />}</p>
      <div aria-hidden="true">
        {out.slice(0, lines).map((l, k) => {
          const m = l.match(/^(\s*)"([^"]+)": (.*)$/);
          return (
            <p key={k} className="whitespace-pre">
              {m ? <>{m[1]}<span className="text-coral">&quot;{m[2]}&quot;</span>: <span className={m[3]!.startsWith('"') ? 'text-amber' : 'text-violet'}>{m[3]}</span></> : <span className="text-paper/60">{l}</span>}
            </p>
          );
        })}
        {lines >= out.length && <p><span className="text-mint">➜</span> <span className="text-sky">~</span> <span className="caret" /></p>}
      </div>
    </div>
  );
}

/** "At a glance" bento grid: profile, numbers, current work, stack, live metrics, terminal, principles. */
export default function Overview() {
  const grid = useRef<HTMLDivElement>(null);
  useInView(grid, { threshold: 0.05 });
  const crizavoise = projects.find((p) => p.slug === 'crizavoise');

  return (
    <section id="overview" className="section relative isolate" aria-labelledby="overview-title">
      <div aria-hidden="true" className="wash tint-sky top-1/4 left-1/2 h-[50rem] w-[70rem] -translate-x-1/2" />
      <div className="container-x">
        <SectionHeading index="01" label="At a glance" id="overview-title" title={['The engineer', 'behind the *systems.*']} />

        <div ref={grid} className="grid auto-rows-[minmax(0,auto)] gap-4 md:grid-cols-6 lg:grid-cols-12">
          {/* Profile */}
          <div className="bento-in md:col-span-3 lg:col-span-4 lg:row-span-2" style={i(0)}>
            <Bento tint="coral" className="group flex h-full flex-col p-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.1rem] lg:aspect-auto lg:flex-1">
                <Image src="/profile.jpg" alt={`Portrait of ${site.name}`} fill sizes="(min-width: 1024px) 400px, 90vw"
                  className="object-cover object-[50%_25%] transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.05]" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <span className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 font-mono text-[10px] text-white backdrop-blur-md">
                  <span className="pulse-dot scale-75" /> open to work
                </span>
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <p className="font-display text-2xl font-medium tracking-[-0.03em]">{site.name}</p>
                  <p className="mt-1 text-sm text-white/70">{site.role}</p>
                </div>
              </div>
              <div className="flex items-center justify-between px-2 pt-4 pb-1 text-sm text-muted">
                <span className="flex items-center gap-2"><Icon name="layers" size={14} /> {site.location}</span>
                <a href={site.socials.github} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:text-fg"><Icon name="github" size={14} /> GitHub</a>
              </div>
            </Bento>
          </div>

          {/* Numbers */}
          <div className="bento-in md:col-span-3 lg:col-span-4" style={i(1)}>
            <Bento tint="violet" className="h-full p-6">
              <Label>by the numbers</Label>
              <dl className="mt-6 grid grid-cols-3 gap-3">
                {about.stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse">
                    <dt className="mt-1 text-xs text-muted">{s.label}</dt>
                    <dd className="font-display text-4xl font-medium tracking-[-0.05em]"><Counter value={s.value} /><span className="text-tint">{s.suffix}</span></dd>
                  </div>
                ))}
              </dl>
            </Bento>
          </div>

          {/* Now building */}
          <div className="bento-in md:col-span-6 lg:col-span-4" style={i(2)}>
            <Bento as="a" href={site.company.url} target="_blank" rel="noopener" tint="amber" className="group block h-full p-6" data-cursor="Visit">
              <div className="flex items-start justify-between">
                <Label>now building</Label>
                <Icon name="arrowUpRight" size={16} className="text-muted transition-transform duration-500 ease-out-expo group-hover:rotate-45 group-hover:text-fg" />
              </div>
              <p className="mt-5 font-serif text-4xl italic">{site.company.name}</p>
              <p className="mt-1 text-sm text-muted">{site.company.role}</p>
              {crizavoise && (
                <div className="mt-5 rounded-xl border border-line bg-bg/40 p-3 text-sm">
                  <p className="flex items-center justify-between"><span className="text-fg">{crizavoise.title}</span><span className="font-mono text-[10px] text-tint">shipping</span></p>
                  <span className="mt-2.5 block h-1 overflow-hidden rounded-full bg-subtle"><span className="ship-bar block h-full w-3/4 rounded-full bg-tint" /></span>
                </div>
              )}
            </Bento>
          </div>

          {/* Stack */}
          <div className="bento-in md:col-span-6 lg:col-span-5" style={i(3)}>
            <Bento tint="sky" className="h-full p-6">
              <div className="flex items-center justify-between"><Label>stack</Label><span className="font-mono text-[10px] text-muted">{stack.length} tools</span></div>
              <ul className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-6">
                {stack.slice(0, 18).map((s, k) => (
                  <li key={s.title} className="stack-tile group/t relative" style={i(k)}>
                    <span className="grid aspect-square place-items-center rounded-xl border border-line bg-bg/40 text-muted transition-[color,border-color,background-color,transform] duration-300 group-hover/t:-translate-y-1 group-hover/t:border-[color:var(--tint)] group-hover/t:bg-[color:color-mix(in_oklab,var(--tint)_12%,transparent)] group-hover/t:text-fg">
                      <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true"><path d={s.path} /></svg>
                    </span>
                    <span className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 scale-90 whitespace-nowrap rounded-md bg-fg px-2 py-1 font-mono text-[10px] text-bg opacity-0 transition-[opacity,transform] duration-200 group-hover/t:scale-100 group-hover/t:opacity-100">{s.title}</span>
                    <span className="sr-only">{s.title}</span>
                  </li>
                ))}
              </ul>
            </Bento>
          </div>

          {/* Live metrics */}
          <div className="bento-in md:col-span-6 lg:col-span-3" style={i(4)}>
            <Bento tint="mint" className="h-full p-6">
              <Label>api.latency.p95</Label>
              <LiveLatency />
            </Bento>
          </div>

          {/* Terminal */}
          <div className="bento-in md:col-span-6 lg:col-span-7" style={i(5)}>
            <Bento tint="violet" className="h-full p-6">
              <div className="flex items-center justify-between"><Label>whoami</Label><div className="dots" aria-hidden="true"><i /><i /><i /></div></div>
              <Terminal />
            </Bento>
          </div>

          {/* Principles */}
          <div className="bento-in md:col-span-6 lg:col-span-5" style={i(6)}>
            <Bento tint="coral" className="h-full p-6">
              <div className="flex items-center justify-between"><Label>principles.test.ts</Label><span className="rounded-full bg-mint/15 px-2.5 py-0.5 font-mono text-[10px] text-mint">3 passed</span></div>
              <ul className="mt-5 space-y-4">
                {promises.map((p, k) => (
                  <li key={p.title} className="flex gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint/15 text-mint"><Icon name="check" size={12} /></span>
                    <div>
                      <p className="text-fg">{p.title} <span className="font-mono text-[10px] text-muted">{[12, 8, 15][k]}ms</span></p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted">{p.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Bento>
          </div>
        </div>
      </div>
      <style>{`
        .stack-tile { opacity: 0; transform: scale(.6); transition: opacity .4s, transform .6s cubic-bezier(.34,1.56,.64,1); transition-delay: calc(var(--i) * 30ms + 400ms); }
        .is-in .stack-tile { opacity: 1; transform: none; }
        .ship-bar { transform-origin: left; transform: scaleX(0); transition: transform 1.6s cubic-bezier(.16,1,.3,1) .6s; }
        .is-in .ship-bar { transform: scaleX(1); }
        @media (prefers-reduced-motion: reduce) { .stack-tile, .ship-bar { opacity: 1; transform: none; transition: none; } }
      `}</style>
    </section>
  );
}
