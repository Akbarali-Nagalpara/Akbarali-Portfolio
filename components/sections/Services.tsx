'use client';

import { useRef, type CSSProperties } from 'react';
import { services } from '@/lib/data';
import SectionHeading from '@/components/ui/SectionHeading';
import Bento from '@/components/ui/Bento';
import Reveal from '@/components/ui/Reveal';
import { useInView } from '@/components/ui/useInView';
import CodeEditor from './CodeEditor';

/* ── Mini visuals (SVG + CSS, tinted by the card) ───────────────────────── */

/** Client → Gateway → Service, with request packets flowing and a status that settles. */
function ApiFlow() {
  const nodes = [{ x: 40, l: 'client' }, { x: 200, l: 'gateway' }, { x: 360, l: 'service' }];
  return (
    <svg viewBox="0 0 400 150" className="h-full w-full" aria-hidden="true">
      <path d="M40 75 H360" className="stroke-[color:var(--border-strong)]" strokeWidth="1" strokeDasharray="4 6" fill="none" />
      {[0, 1, 2].map((k) => <circle key={k} r="4" className="fill-[color:var(--tint)] svc-packet" style={{ ['--k' as string]: k } as CSSProperties} cy="75" cx="40" />)}
      {nodes.map((n) => (
        <g key={n.l}>
          <rect x={n.x - 34} y="52" width="68" height="46" rx="12" className="fill-[color:var(--bg)] stroke-[color:var(--border-strong)]" />
          <text x={n.x} y="80" textAnchor="middle" className="fill-[color:var(--text)] font-mono text-[11px]">{n.l}</text>
        </g>
      ))}
      <g className="svc-status">
        <rect x="290" y="112" width="104" height="24" rx="12" className="fill-[color:color-mix(in_oklab,var(--mint)_18%,transparent)]" />
        <text x="342" y="128" textAnchor="middle" className="fill-[color:var(--mint)] font-mono text-[11px]">201 Created</text>
      </g>
      <text x="6" y="22" className="fill-[color:var(--text-muted)] font-mono text-[10px]">POST /v1/orders · Idempotency-Key</text>
    </svg>
  );
}

/** Event-driven topology: services around a Kafka hub, events pulsing along the links. */
function Topology() {
  const pts = Array.from({ length: 6 }, (_, k) => {
    const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
    return { x: 200 + Math.cos(a) * 130, y: 78 + Math.sin(a) * 58 };
  });
  return (
    <svg viewBox="0 0 400 156" className="h-full w-full" aria-hidden="true">
      {pts.map((p, k) => (
        <g key={k}>
          <line x1="200" y1="78" x2={p.x.toFixed(1)} y2={p.y.toFixed(1)} className="stroke-[color:var(--border-strong)]" />
          <line x1="200" y1="78" x2={p.x.toFixed(1)} y2={p.y.toFixed(1)} className="svc-pulse stroke-[color:var(--tint)]" strokeWidth="2" style={{ ['--k' as string]: k } as CSSProperties} />
          <circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="9" className="fill-[color:var(--bg)] stroke-[color:var(--border-strong)]" />
          <circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="3.5" className="fill-[color:var(--tint)] svc-blink" style={{ ['--k' as string]: k } as CSSProperties} />
        </g>
      ))}
      <circle cx="200" cy="78" r="26" className="fill-[color:color-mix(in_oklab,var(--tint)_22%,var(--bg))] stroke-[color:var(--tint)]" />
      <circle cx="200" cy="78" r="26" className="svc-ring fill-none stroke-[color:var(--tint)]" />
      <text x="200" y="82" textAnchor="middle" className="fill-[color:var(--text)] font-mono text-[11px]">kafka</text>
    </svg>
  );
}

/** Two tables with a relation; rows light up like an index scan. */
function Schema() {
  const Table = ({ x, name, rows }: { x: number; name: string; rows: string[] }) => (
    <g>
      <rect x={x} y="14" width="150" height={30 + rows.length * 24} rx="12" className="fill-[color:var(--bg)] stroke-[color:var(--border-strong)]" />
      <text x={x + 14} y="34" className="fill-[color:var(--tint)] font-mono text-[11px]">{name}</text>
      {rows.map((r, k) => (
        <g key={r}>
          <rect x={x + 6} y={42 + k * 24} width="138" height="20" rx="6" className="svc-row fill-[color:var(--tint)]" style={{ ['--k' as string]: k + (x > 100 ? 4 : 0) } as CSSProperties} />
          <text x={x + 14} y={56 + k * 24} className="fill-[color:var(--text-muted)] font-mono text-[10.5px]">{r}</text>
        </g>
      ))}
    </g>
  );
  return (
    <svg viewBox="0 0 400 150" className="h-full w-full" aria-hidden="true">
      <Table x={20} name="users" rows={['id  uuid  PK', 'email  text', 'created_at']} />
      <Table x={230} name="orders" rows={['id  uuid  PK', 'user_id  FK', 'total  numeric', 'status  enum']} />
      <path d="M170 90 C 200 90, 200 102, 230 102" className="svc-draw fill-none stroke-[color:var(--tint)]" strokeWidth="1.5" />
      <circle cx="230" cy="102" r="3" className="fill-[color:var(--tint)]" />
    </svg>
  );
}

/** Prompt → embeddings → pgvector → LLM, with a gradient flowing through the pipeline. */
function Pipeline() {
  const steps = ['prompt', 'embed', 'pgvector', 'LLM'];
  return (
    <svg viewBox="0 0 400 150" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="flow" x1="0" x2="1">
          <stop offset="0" stopColor="var(--tint)" stopOpacity="0" /><stop offset=".5" stopColor="var(--tint)" /><stop offset="1" stopColor="var(--tint)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="30" y="73" width="340" height="4" rx="2" className="fill-[color:var(--border)]" />
      <rect x="30" y="73" width="120" height="4" rx="2" fill="url(#flow)" className="svc-flow" />
      {steps.map((s, k) => {
        const x = 30 + k * (340 / 3);
        return (
          <g key={s}>
            <circle cx={x} cy="75" r="16" className="fill-[color:var(--bg)] stroke-[color:var(--border-strong)]" />
            <circle cx={x} cy="75" r="5" className="svc-blink fill-[color:var(--tint)]" style={{ ['--k' as string]: k } as CSSProperties} />
            <text x={x} y="115" textAnchor="middle" className="fill-[color:var(--text)] font-mono text-[11px]">{s}</text>
          </g>
        );
      })}
      <text x="6" y="22" className="fill-[color:var(--text-muted)] font-mono text-[10px]">RAG · LangChain · Gemini / Ollama</text>
    </svg>
  );
}

const visuals = [ApiFlow, Topology, Schema, Pipeline];
const tints = ['coral', 'violet', 'sky', 'amber'] as const;
const spans = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7'];

export default function Services() {
  const grid = useRef<HTMLDivElement>(null);
  useInView(grid, { threshold: 0.05 });

  return (
    <section id="services" className="section relative isolate" aria-labelledby="services-title">
      <div aria-hidden="true" className="wash tint-violet top-0 -left-1/4 h-[50rem] w-[50rem]" />
      <div className="container-x">
        <SectionHeading index="02" label="Services" id="services-title" title={['Backends built', 'for *real traffic.*']}
          intro="From the first schema to production monitoring: this is where I add the most value." />

        <div ref={grid} className="svc-grid grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          {services.map((s, k) => {
            const Visual = visuals[k]!;
            return (
              <div key={s.title} className={`bento-in ${spans[k]}`} style={{ ['--i' as string]: k } as CSSProperties}>
                <Bento tint={tints[k]} className="group flex h-full flex-col">
                  <div className="relative h-48 border-b border-line bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--tint)_10%,transparent),transparent_70%)] px-4 py-3">
                    <Visual />
                  </div>
                  <div className="flex flex-1 flex-col p-6 md:p-7">
                    <p className="flex items-center gap-3 font-mono text-xs">
                      <span className="rounded-md bg-[color:color-mix(in_oklab,var(--tint)_16%,transparent)] px-2 py-0.5 font-semibold text-tint">{s.method}</span>
                      <span className="text-muted">{s.path}</span>
                      <span className="ml-auto text-muted/70">{s.ms}ms</span>
                    </p>
                    <h3 className="mt-4 text-2xl font-medium tracking-[-0.03em] md:text-3xl">{s.title}</h3>
                    <p className="mt-3 max-w-lg leading-relaxed text-muted">{s.text}</p>
                    <ul className="mt-auto flex flex-wrap gap-2 pt-6">{s.tags.map((t) => <li key={t} className="tag">{t}</li>)}</ul>
                  </div>
                </Bento>
              </div>
            );
          })}
        </div>

        {/* How I write code */}
        <Reveal className="mt-4">
          <Bento tint="mint" className="grid items-center gap-10 p-6 md:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[10px] tracking-[.16em] text-muted uppercase"><span className="text-tint">//</span> in the editor</p>
              <h3 className="mt-5 text-3xl font-medium tracking-[-0.03em] md:text-4xl">Code that is <span className="accent">safe to retry</span>, easy to read and ready for production.</h3>
              <p className="mt-4 leading-relaxed text-muted">Idempotent endpoints, layered services and config that survives real infrastructure. Switch tabs or press Run.</p>
            </div>
            <div className="lg:col-span-7"><CodeEditor /></div>
          </Bento>
        </Reveal>
      </div>

      <style>{`
        .svc-packet { animation: svc-packet 2.4s cubic-bezier(.65,0,.35,1) infinite; animation-delay: calc(var(--k) * .8s); opacity: 0; }
        @keyframes svc-packet { 0% { transform: translateX(0); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateX(320px); opacity: 0; } }
        .svc-status { animation: svc-status 2.4s ease infinite; }
        @keyframes svc-status { 0%, 60% { opacity: 0; transform: translateY(4px); } 75%, 100% { opacity: 1; transform: none; } }
        .svc-pulse { stroke-dasharray: 14 200; stroke-dashoffset: 0; animation: svc-pulse 2.2s linear infinite; animation-delay: calc(var(--k) * -.37s); }
        @keyframes svc-pulse { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -214; } }
        .svc-blink { animation: svc-blink 2.2s ease-in-out infinite; animation-delay: calc(var(--k) * .3s); }
        @keyframes svc-blink { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
        .svc-ring { transform-origin: 200px 78px; animation: svc-ring 2.2s ease-out infinite; }
        @keyframes svc-ring { from { transform: scale(1); opacity: .8; } to { transform: scale(1.9); opacity: 0; } }
        .svc-row { opacity: 0; animation: svc-row 3.6s ease infinite; animation-delay: calc(var(--k) * .35s); }
        @keyframes svc-row { 0%, 100% { opacity: 0; } 8%, 20% { opacity: .16; } 30% { opacity: 0; } }
        .svc-draw { stroke-dasharray: 90; stroke-dashoffset: 90; transition: stroke-dashoffset 1.4s cubic-bezier(.16,1,.3,1) .6s; }
        .is-in .svc-draw { stroke-dashoffset: 0; }
        .svc-flow { animation: svc-flow 2.6s cubic-bezier(.65,0,.35,1) infinite; }
        @keyframes svc-flow { from { transform: translateX(-120px); } to { transform: translateX(340px); } }
        @media (prefers-reduced-motion: reduce) {
          .svc-packet, .svc-status, .svc-pulse, .svc-blink, .svc-ring, .svc-row, .svc-flow { animation: none; }
          .svc-packet { opacity: 0; } .svc-status { opacity: 1; } .svc-draw { stroke-dashoffset: 0; transition: none; }
        }
      `}</style>
    </section>
  );
}
