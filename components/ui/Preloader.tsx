import { site } from '@/lib/data';

/**
 * First-visit intro: name rises letter by letter while a 0→100 counter runs, then the
 * panel wipes upward. Pure CSS, so it plays before hydration and never blocks JS.
 * An inline script in layout adds `html.booted` on repeat visits so it is skipped.
 */
export default function Preloader() {
  return (
    <div className="preloader ink" aria-hidden="true">
      <div className="text-center">
        <p className="preloader-name overflow-hidden font-display text-[clamp(2.2rem,6vw,4.5rem)] leading-[1.05] font-medium tracking-[-0.05em]">
          {site.name.split('').map((c, i) => (
            <span key={i} style={{ ['--i' as string]: i }}>{c === ' ' ? ' ' : c}</span>
          ))}
        </p>
        <p className="mt-3 font-serif text-xl text-muted italic">{site.role}</p>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-[clamp(1.25rem,4vw,3rem)] pb-[clamp(1.25rem,4vw,3rem)]">
        <div className="font-mono text-[11px] leading-6 text-muted sm:text-xs">
          {['$ npm run portfolio', '✓ postgres connected', '✓ redis cache warm', '✓ serving on :443'].map((l, i) => (
            <p key={l} className="preloader-line" style={{ ['--i' as string]: i }}>
              {l.startsWith('✓') ? <><span className="text-[#3ecf8e]">✓</span>{l.slice(1)}</> : <span className="text-fg">{l}</span>}
            </p>
          ))}
        </div>
        <span className="preloader-count font-display text-[clamp(3rem,8vw,6rem)] leading-none font-medium tabular-nums tracking-[-0.05em]" />
      </div>
      <span className="preloader-bar absolute inset-x-0 bottom-0 h-[3px] bg-coral" />
    </div>
  );
}
