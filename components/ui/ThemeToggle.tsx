'use client';

import Icon from './Icon';

/** Toggles data-theme on <html>. Initial theme is set by an inline script in layout (no flash). */
export function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* private mode */ }
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
  if (doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(apply);
  else apply();
}

export default function ThemeToggle({ className = '' }: { className?: string }) {
  return (
    <button type="button" onClick={toggleTheme} aria-label="Toggle colour theme"
      className={`group relative grid size-10 place-items-center overflow-hidden rounded-full border border-line text-muted transition-colors duration-500 hover:border-line-strong hover:text-fg ${className}`}>
      <span className="block transition-transform duration-700 ease-out-expo group-hover:rotate-[360deg]">
        <Icon name="moon" size={16} className="block dark:hidden" />
        <Icon name="sun" size={16} className="hidden dark:block" />
      </span>
    </button>
  );
}
