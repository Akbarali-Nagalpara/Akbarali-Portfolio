'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { nav, site } from '@/lib/data';
import Magnetic from '@/components/ui/Magnetic';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Icon from '@/components/ui/Icon';
import { openPalette } from '@/components/ui/CommandPalette';
import { useLenis } from '@/components/providers/SmoothScroll';

const ease = [0.76, 0, 0.24, 1] as const;

/** Rolling label: the text slides up and a copy slides in from below on hover. */
function Roll({ children }: { children: string }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">{children}</span>
      <span aria-hidden="true" className="absolute inset-0 translate-y-full transition-transform duration-500 ease-out-expo group-hover:translate-y-0">{children}</span>
    </span>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const progress = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();

  // Hide on scroll down, reveal on scroll up; progress line is transform-only
  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 24);
        if (Math.abs(y - last) > 6) { setHidden(y > last && y > 400); last = y; }
        const max = document.documentElement.scrollHeight - innerHeight;
        if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, []);

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => { lenis?.start(); window.removeEventListener('keydown', onKey); };
  }, [open, lenis]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-out-expo ${hidden && !open ? '-translate-y-[120%]' : ''}`}>
        <span ref={progress} aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-coral" style={{ transform: 'scaleX(0)' }} />
        <nav aria-label="Primary" className="container-x flex h-20 items-center justify-between gap-4">
          <Link href="/" className="group relative z-[2] flex items-center gap-3" aria-label={`${site.name}, home`}>
            <span className="relative grid size-10 place-items-center overflow-hidden rounded-full bg-fg font-display text-sm font-semibold tracking-tight text-bg">
              <span className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-[180%]">{site.monogram}</span>
              <span aria-hidden="true" className="absolute inset-0 grid translate-y-full place-items-center rounded-full bg-coral text-ink transition-transform duration-500 ease-out-expo group-hover:translate-y-0">
                <Icon name="arrowUpRight" size={16} />
              </span>
            </span>
            <span className="hidden text-sm leading-tight sm:block">
              <span className="block font-medium">{site.name}</span>
              <span className="block text-muted">{site.role.split('·')[0]}</span>
            </span>
          </Link>

          <ul className={`hidden items-center gap-1 rounded-full border p-1.5 transition-[background-color,border-color,box-shadow] duration-500 lg:flex ${
            scrolled ? 'border-line bg-elevated/70 shadow-[var(--shadow-soft)] backdrop-blur-xl' : 'border-transparent'}`}>
            {nav.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="group block rounded-full px-4 py-2 text-sm text-muted transition-colors duration-300 hover:bg-subtle hover:text-fg">
                  <Roll>{l.label}</Roll>
                </Link>
              </li>
            ))}
          </ul>

          <div className="relative z-[2] flex items-center gap-2">
            <button type="button" onClick={openPalette} aria-label="Open command palette"
              className="hidden size-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-fg md:grid">
              <Icon name="search" size={16} />
            </button>
            <ThemeToggle />
            <Magnetic className="hidden sm:inline-flex">
              <Link href="/#contact" className="btn btn-primary btn-sm">Let&apos;s talk <Icon name="arrowUpRight" size={14} className="nudge" /></Link>
            </Magnetic>
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}
              className="grid size-10 place-items-center rounded-full border border-line bg-bg lg:hidden">
              <Icon name={open ? 'close' : 'menu'} size={18} />
            </button>
          </div>
        </nav>
      </header>

      {/* Fullscreen mobile menu: panel wipes down, links rise one by one */}
      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" key="menu" className="fixed inset-0 z-[45] flex flex-col bg-bg lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease }}>
            <nav aria-label="Mobile" className="container-x flex flex-1 flex-col justify-center pt-20">
              <p className="eyebrow mb-6">Menu</p>
              <ul>
                {nav.map((l, i) => (
                  <li key={l.href} className="overflow-hidden border-b border-line">
                    <motion.div initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ duration: 0.8, ease, delay: 0.25 + i * 0.06 }}>
                      <Link href={l.href} onClick={() => setOpen(false)} className="flex items-baseline justify-between py-4 font-display text-5xl font-medium tracking-[-0.05em]">
                        {l.label}<span className="font-mono text-xs text-muted">0{i + 1}</span>
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
              <motion.div className="mt-10 flex flex-wrap gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.6 }}>
                <Link href="/#contact" onClick={() => setOpen(false)} className="btn btn-primary">Let&apos;s talk <Icon name="arrowUpRight" size={16} /></Link>
                <button type="button" onClick={() => { setOpen(false); openPalette(); }} className="btn btn-ghost">Search</button>
              </motion.div>
            </nav>
            <p className="container-x pb-8 text-sm text-muted">{site.email}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
