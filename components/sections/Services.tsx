import { promises, services } from '@/lib/data';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';
import CodeEditor from './CodeEditor';

/**
 * Services as large numbered rows on the right; the live code editor stays pinned on
 * the left while they scroll past. Principles close the section as a three-column strip.
 */
export default function Services() {
  return (
    <section id="services" className="section" aria-labelledby="services-title">
      <div className="container-x">
        <SectionHeading index="01" label="Services" id="services-title" title={['Backends built', 'for *real traffic.*']}
          intro="From the first schema to production monitoring: this is where I add the most value." />

        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal className="lg:sticky lg:top-28">
              <CodeEditor />
              <p className="mt-4 font-mono text-xs text-muted/70">// a taste of how I write code. switch tabs or press Run</p>
            </Reveal>
          </div>

          <ol className="border-b border-line lg:col-span-7">
            {services.map((s, i) => (
              <Reveal as="li" key={s.title} className="group relative">
                <span aria-hidden="true" className="draw-x absolute inset-x-0 top-0 h-px bg-line-strong" />
                {/* Hover wash rising from the bottom */}
                <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-subtle/70 transition-transform duration-700 ease-out-expo group-hover:scale-y-100" />
                <div className="relative grid gap-4 py-10 md:grid-cols-[4rem_1fr_auto] md:gap-6 md:px-4 md:py-12">
                  <span className="font-mono text-sm text-accent-text">0{i + 1}</span>
                  <div>
                    <p className="mb-4 flex items-center gap-3 font-mono text-xs">
                      <span className={`rounded-md px-2 py-0.5 font-semibold ${s.method === 'GET' ? 'bg-subtle text-fg' : 'bg-accent-soft text-accent-text'}`}>{s.method}</span>
                      <span className="text-muted">{s.path}</span>
                    </p>
                    <h3 className="text-3xl font-medium transition-transform duration-700 ease-out-expo group-hover:translate-x-2 md:text-[2.6rem] md:leading-[1.05]">{s.title}</h3>
                    <p className="mt-4 max-w-lg leading-relaxed text-muted">{s.text}</p>
                    <ul className="mt-6 flex flex-wrap gap-2">{s.tags.map((t) => <li key={t} className="tag">{t}</li>)}</ul>
                  </div>
                  {/* Response: idle → slides to the status line on hover */}
                  <span aria-hidden="true" className="relative hidden h-6 w-36 overflow-hidden text-right font-mono text-xs md:block">
                    <span className="absolute inset-0 text-muted/60 transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">awaiting…</span>
                    <span className="absolute inset-0 translate-y-full transition-transform duration-500 ease-out-expo group-hover:translate-y-0">
                      <span className="text-[#3ecf8e]">{s.status}</span> <span className="text-muted">{s.ms}ms</span>
                    </span>
                  </span>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* Principles */}
        <div className="mt-28 grid gap-10 md:mt-36 md:grid-cols-3 md:gap-8">
          {promises.map((p, i) => (
            <Reveal key={p.title} index={i} className="relative pt-8">
              <span aria-hidden="true" className="draw-x absolute inset-x-0 top-0 h-px bg-line-strong" style={{ ['--i' as string]: i }} />
              <p className="flex items-center gap-2 font-mono text-xs"><span className="grid size-5 place-items-center rounded-full bg-[#3ecf8e]/15 text-[#3ecf8e]">✓</span><span className="text-muted">test(&apos;{p.title.toLowerCase().replace(/ /g, '_')}&apos;)</span><span className="text-muted/50">· {[12, 8, 15][i]}ms</span></p>
              <h3 className="mt-6 text-2xl font-medium tracking-[-0.03em]">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
