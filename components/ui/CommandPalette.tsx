'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { nav, projects, site } from '@/lib/data';
import { useLenis } from '@/components/providers/SmoothScroll';
import { toggleTheme } from './ThemeToggle';

type Cmd = { id: string; group: string; label: string; hint: string; run: () => void };

export const openPalette = () => window.dispatchEvent(new Event('palette:open'));

/** ⌘K / Ctrl+K (or "/") command palette: jump to sections, projects and actions. */
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();

  const go = useCallback((href: string) => {
    const hash = href.split('#')[1];
    if (hash && pathname === '/') {
      const el = document.getElementById(hash);
      if (el) {
        if (lenis) lenis.scrollTo(el, { offset: -80 });
        else el.scrollIntoView({ behavior: 'smooth' });
        history.replaceState(null, '', `#${hash}`);
        return;
      }
    }
    router.push(href);
  }, [pathname, lenis, router]);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 1800); };

  const commands = useMemo<Cmd[]>(() => [
    { id: 'home', group: 'Navigate', label: 'Home', hint: 'Top of page', run: () => go('/#top') },
    ...nav.map((n) => ({ id: n.href, group: 'Navigate', label: n.label, hint: 'Section', run: () => go(n.href) })),
    { id: 'contact', group: 'Navigate', label: 'Contact', hint: 'Section', run: () => go('/#contact') },
    ...projects.map((p) => ({ id: p.slug, group: 'Projects', label: p.title, hint: p.tagline, run: () => go(`/work/${p.slug}`) })),
    { id: 'email', group: 'Actions', label: 'Copy email address', hint: site.email, run: () => { navigator.clipboard?.writeText(site.email).then(() => flash('Email copied to clipboard')); } },
    { id: 'mail', group: 'Actions', label: 'Send an email', hint: 'Opens mail app', run: () => { window.location.href = `mailto:${site.email}`; } },
    { id: 'gh', group: 'Actions', label: 'Open GitHub', hint: 'github.com', run: () => window.open(site.socials.github, '_blank', 'noopener') },
    { id: 'li', group: 'Actions', label: 'Open LinkedIn', hint: 'linkedin.com', run: () => window.open(site.socials.linkedin, '_blank', 'noopener') },
    { id: 'theme', group: 'Actions', label: 'Toggle theme', hint: 'Light ⇄ Dark', run: toggleTheme },
  ], [go]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? commands.filter((c) => `${c.label} ${c.hint} ${c.group}`.toLowerCase().includes(s)) : commands;
  }, [q, commands]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('palette:open', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('palette:open', onOpen); };
  }, []);

  useEffect(() => {
    if (!open) return;
    setQ(''); setActive(0);
    lenis?.stop();
    const prev = document.activeElement as HTMLElement | null;
    requestAnimationFrame(() => input.current?.focus());
    return () => { lenis?.start(); prev?.focus?.(); };
  }, [open, lenis]);

  useEffect(() => { setActive(0); }, [q]);

  const run = (c?: Cmd) => { if (!c) return; setOpen(false); setTimeout(c.run, 60); };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % Math.max(results.length, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + results.length) % Math.max(results.length, 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(results[active]); }
  };

  let lastGroup = '';

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div key="palette" className="fixed inset-0 z-[250] flex items-start justify-center px-4 pt-[14vh]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="absolute inset-0 bg-ink/50 backdrop-blur-md" onClick={() => setOpen(false)} />
            <motion.div role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKeyDown}
              initial={{ opacity: 0, y: -16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="window relative w-full max-w-xl">
              <div className="flex items-center gap-3 border-b border-line px-4">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-muted" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" /></svg>
                <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sections, projects, actions…"
                  role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
                  className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted" />
                <kbd>esc</kbd>
              </div>
              <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2" data-lenis-prevent>
                {results.length === 0 && <li className="px-3 py-6 text-center font-mono text-xs text-muted">No results for “{q}”</li>}
                {results.map((c, i) => {
                  const header = c.group !== lastGroup ? (lastGroup = c.group) : null;
                  return (
                    <li key={c.id} role="presentation">
                      {header && <p className="px-3 pt-3 pb-1 font-mono text-[10px] tracking-[.14em] text-muted uppercase">{header}</p>}
                      <button id={`cmd-${c.id}`} role="option" aria-selected={i === active} type="button"
                        onMouseMove={() => setActive(i)} onClick={() => run(c)}
                        className={`relative flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left text-sm ${i === active ? 'text-fg' : 'text-fg/80'}`}>
                        {i === active && <motion.span layoutId="cmd-active" className="absolute inset-0 rounded-lg bg-subtle" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                        <span className="relative truncate">{c.label}</span>
                        <span className={`relative shrink-0 truncate text-xs text-muted`}>{c.hint}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 font-mono text-[10px] text-muted">
                <span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span className="ml-auto">{results.length} results</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.p key="toast" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
            className="ink fixed bottom-10 left-1/2 z-[260] -translate-x-1/2 rounded-full border border-line px-5 py-2.5 text-sm">{toast}</motion.p>
        )}
      </AnimatePresence>
    </>
  );
}
