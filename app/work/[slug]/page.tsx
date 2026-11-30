import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { projects } from '@/lib/data';
import Reveal from '@/components/ui/Reveal';
import Icon from '@/components/ui/Icon';
import Magnetic from '@/components/ui/Magnetic';
import ProjectVisual from '@/components/ui/ProjectVisual';
import SplitText from '@/components/ui/SplitText';

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.description } : {};
}

export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i];
  if (!p) notFound();
  const next = projects[(i + 1) % projects.length]!;

  return (
    <article className="pt-36 pb-10 md:pt-44">
      <div className="container-x">
        <Reveal>
          <Link href="/#projects" className="group inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
            <Icon name="arrowRight" size={14} className="rotate-180 transition-transform duration-500 ease-out-expo group-hover:-translate-x-1" />
            <span className="link-line">All work</span>
          </Link>
        </Reveal>

        <div className="mt-12 grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal as="p" index={1} className="eyebrow"><span className="text-fg">{String(i + 1).padStart(2, '0')}.</span> case_study</Reveal>
            <SplitText as="h1" onLoad delay={0.1} lines={p.title} className="mt-6 text-[clamp(3.2rem,9vw,8rem)] leading-[0.9] font-medium tracking-[-0.06em]" />
          </div>
          <Reveal index={2} as="p" className="text-xl leading-relaxed text-muted lg:col-span-4">{p.tagline}</Reveal>
        </div>

        <div className="clip-load relative mt-16 aspect-[16/9] overflow-hidden rounded-[1.25rem] bg-subtle" style={{ ['--d' as string]: '.3s' }}>
          <ProjectVisual project={p} sizes="(min-width: 1344px) 1280px, 100vw" priority />
        </div>

        <div className="mt-20 grid gap-14 md:mt-28 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <p className="font-mono text-[10px] tracking-[.16em] text-muted uppercase">Stack</p>
            <ul className="mt-5 flex flex-wrap gap-2">{p.tech.map((t) => <li key={t} className="tag">{t}</li>)}</ul>
            <Magnetic className="mt-10">
              <a href={p.link} target="_blank" rel="noopener" className="btn btn-primary btn-sm">{p.linkLabel} <Icon name="arrowUpRight" size={15} className="nudge" /></a>
            </Magnetic>
          </Reveal>
          <div className="lg:col-span-8 lg:col-start-5">
            <Reveal as="p" className="font-display text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.2] font-medium tracking-[-0.035em]">{p.description}</Reveal>
            <ol className="mt-16 border-b border-line">
              {p.highlights.map((h, k) => (
                <Reveal as="li" key={h} index={k} className="relative grid grid-cols-[3rem_1fr] gap-4 py-7 text-lg">
                  <span aria-hidden="true" className="draw-x absolute inset-x-0 top-0 h-px bg-line-strong" />
                  <span className="font-mono text-sm text-accent-text">0{k + 1}</span>
                  <span className="text-muted">{h}</span>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>

        <Reveal className="mt-32">
          <Link href={`/work/${next.slug}`} className="group block border-t border-line pt-10" data-cursor="Next">
            <p className="eyebrow">Next project</p>
            <div className="mt-6 flex items-end justify-between gap-6">
              <p className="font-display text-[clamp(2.6rem,8vw,7rem)] leading-[0.9] font-medium tracking-[-0.06em] transition-transform duration-700 ease-out-expo group-hover:translate-x-3">
                {next.title}
              </p>
              <span className="mb-2 grid size-16 shrink-0 place-items-center rounded-full border border-line-strong transition-all duration-700 ease-out-expo group-hover:rotate-45 group-hover:border-coral group-hover:bg-coral group-hover:text-ink">
                <Icon name="arrowUpRight" size={22} />
              </span>
            </div>
          </Link>
        </Reveal>
      </div>
    </article>
  );
}
