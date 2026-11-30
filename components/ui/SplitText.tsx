'use client';

import { useRef, type CSSProperties, type ElementType } from 'react';
import { useInView } from './useInView';

type Props = {
  /** One string per line. Wrap words in *asterisks* for the serif-italic accent. */
  lines: string[] | string;
  as?: ElementType;
  className?: string;
  id?: string;
  /** Play on page load (after the preloader) instead of on scroll. */
  onLoad?: boolean;
  /** Extra delay in seconds. */
  delay?: number;
};

/** Parse "stay *fast*" into [{t:'stay',a:false},{t:'fast',a:true}] keeping accent spans across words. */
function words(line: string) {
  const out: { t: string; a: boolean }[] = [];
  line.split(/(\*[^*]+\*)/g).filter(Boolean).forEach((chunk) => {
    const a = chunk.startsWith('*') && chunk.endsWith('*');
    (a ? chunk.slice(1, -1) : chunk).split(/\s+/).filter(Boolean).forEach((t) => out.push({ t, a }));
  });
  return out;
}

/**
 * Display text where every word rises from behind its own mask. The real text is
 * server-rendered (readable without JS, no layout shift); motion is CSS-only.
 */
export default function SplitText({ lines, as: Tag = 'h2', className = '', id, onLoad = false, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useInView(ref, { enabled: !onLoad });
  const list = Array.isArray(lines) ? lines : [lines];
  let wi = 0;

  return (
    <Tag ref={ref} id={id} className={`${onLoad ? 'split-load' : 'split'} ${className}`} style={{ ['--d' as string]: `${delay}s` } as CSSProperties}>
      {list.map((line, li) => (
        <span key={li} className="block">
          {words(line).map(({ t, a }, i) => {
            const n = wi++;
            return (
              <span key={i}>
                <span className="w"><span className={a ? 'accent' : undefined} style={{ ['--wi' as string]: n } as CSSProperties}>{t}</span></span>
                {' '}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
