import Image from 'next/image';
import type { Project } from '@/lib/data';

/** Project image, or a generated typographic cover when no screenshot exists. */
export default function ProjectVisual({ project, sizes, priority = false }: { project: Project; sizes: string; priority?: boolean }) {
  if (project.image) {
    return (
      <Image src={project.image} alt={project.imageAlt ?? project.title} fill sizes={sizes} priority={priority}
        className="object-cover" />
    );
  }
  return (
    <div className="ink absolute inset-0 grid place-items-center overflow-hidden" role="img" aria-label={`${project.title} cover`}>
      <div aria-hidden="true" className="orb inset-[-20%] opacity-90" />
      <div aria-hidden="true" className="bg-lines absolute inset-0 opacity-60" />
      <div className="relative text-center">
        <span className="block font-display text-[clamp(3rem,8vw,7rem)] leading-none font-medium tracking-[-0.06em]">
          {project.title.replace(/([A-Z][a-z]+)$/, '')}<span className="accent">{project.title.match(/([A-Z][a-z]+)$/)?.[1]}</span>
        </span>
        <span className="mt-4 block font-mono text-xs tracking-[.16em] text-muted uppercase">{project.tagline}</span>
      </div>
    </div>
  );
}
