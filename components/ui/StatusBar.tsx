'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { openPalette } from './CommandPalette';

/** File name shown for each home-page section id */
const files: Record<string, string> = {
  top: 'index.tsx', overview: 'overview.tsx', services: 'services.ts', projects: 'projects/', process: 'git.log',
  about: 'profile.json', faq: 'faq.md', contact: 'contact.http',
};

/**
 * Slim editor status bar (md+): branch, the "file" for the section in view and a
 * scroll readout. Text updates only; the meter is transform-only.
 */
export default function StatusBar() {
  const pathname = usePathname();
  const [file, setFile] = useState('index.tsx');
  const ln = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setFile(pathname === '/' ? 'index.tsx' : pathname.startsWith('/work/') ? `work/${pathname.split('/')[2]}.mdx` : 'not-found.tsx');
    const els = Object.keys(files).map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setFile(files[e.target.id] ?? 'index.tsx'); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    els.forEach((el) => io.observe(el));

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? scrollY / max : 0;
        if (ln.current) ln.current.textContent = `Ln ${Math.round(scrollY / 18) + 1}, ${Math.round(p * 100)}%`;
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      });
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); };
  }, [pathname]);

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] hidden h-7 items-center border-t border-line bg-bg/75 font-mono text-[11px] text-muted backdrop-blur-xl md:flex">
      <span className="flex h-full items-center gap-1.5 bg-coral px-3 font-medium text-ink">⎇ main</span>
      <span className="flex items-center gap-1.5 px-3"><span className="size-1.5 rounded-full bg-[#3ecf8e]" /> 0 errors</span>
      <span className="px-3 text-fg" aria-live="polite">{file}</span>
      <span className="relative ml-auto mr-3 hidden h-px w-28 bg-line lg:block">
        <span ref={bar} className="absolute inset-0 origin-left bg-coral" style={{ transform: 'scaleX(0)' }} />
      </span>
      <span ref={ln} className="ml-auto px-3 tabular-nums lg:ml-0">Ln 1, 0%</span>
      <span className="hidden px-3 lg:inline">UTF-8</span>
      <span className="hidden px-3 lg:inline">TypeScript JSX</span>
      <button type="button" onClick={openPalette} className="h-full px-3 transition-colors hover:bg-subtle hover:text-fg">⌘K</button>
    </div>
  );
}
