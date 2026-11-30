import Reveal from './Reveal';
import SplitText from './SplitText';

/** "(01) Services" label, a word-by-word display heading and an optional intro line. */
export default function SectionHeading({ index, label, title, intro, id, center = false, className = '' }: {
  index: string; label: string; title: string | string[]; intro?: string; id?: string; center?: boolean; className?: string;
}) {
  return (
    <header className={`mb-16 md:mb-24 ${center ? 'mx-auto max-w-4xl text-center' : 'max-w-4xl'} ${className}`}>
      <Reveal as="p" className={`eyebrow ${center ? 'justify-center' : ''}`}>
        <span className="text-fg">{index}.</span> {label.toLowerCase()}
      </Reveal>
      <SplitText lines={title} id={id} className="mt-6 text-[clamp(2.6rem,6.4vw,5.5rem)] leading-[0.95] font-medium" />
      {intro && <Reveal as="p" index={3} className={`mt-8 max-w-xl text-lg leading-relaxed text-muted md:text-xl ${center ? 'mx-auto' : ''}`}>{intro}</Reveal>}
    </header>
  );
}
