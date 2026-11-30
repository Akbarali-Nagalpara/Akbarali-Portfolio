# Akbarali Nagalpara: Portfolio (Next.js)

Dark, tech-focused portfolio with one neon-green accent and heavy (but compositor-only) motion.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Lenis · GSAP + ScrollTrigger · Framer Motion

## Setup

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production build
```

Requires Node 20+.

## Editing content

Everything lives in **`lib/data.ts`**: name, role, headline, socials, promises, tech stack,
services, the 4 projects, process steps, about text + stats and FAQ. No component changes needed.

- Photo: `public/profile.jpg`
- Project screenshots: `public/projects/*.png` (a project without `image` gets a generated cover)
- Résumé: drop a `public/resume.pdf`
- Set `site.url` to your production domain (used for metadata).
- Accent colour: `--accent` in `app/globals.css` (dark + light theme blocks).

## Structure

```
app/
  layout.tsx           fonts (next/font: Geist, Inter, Geist Mono), theme script, providers
  template.tsx         route transition (green curtain + fade; skipped on first load)
  page.tsx             home: composes the sections in order
  work/[slug]/page.tsx case-study pages (statically generated)
components/
  providers/SmoothScroll.tsx   Lenis driven by gsap.ticker → ScrollTrigger stays in sync
  sections/  Header · Hero · CodeEditor · PromiseStrip · Marquee · Services · Projects
             Process · About · FAQ · FinalCTA · Footer
  ui/        Reveal · Magnetic · TiltCard · Counter · Cursor · Mascot · ThemeToggle · Icon …
lib/data.ts   all content
lib/motion.ts reduced-motion / pointer helpers
```

## Motion & performance notes

- Only `transform` and `opacity` are animated. One exception: the FAQ accordion animates
  `height` (a few lines of text, unavoidable for content that pushes the layout below it).
- Hero entrance is pure CSS, so it plays on first paint without waiting for hydration (good LCP).
- Scroll reveals use one IntersectionObserver per element; `will-change` is added only
  while the transition runs and removed on `transitionend`.
- Pointer effects (magnetic, tilt, spotlight, cursor) are rAF-throttled and disabled on touch.
  The cursor loop parks itself when idle.
- Marquee is a CSS animation; hover eases `playbackRate` to 0.2 via the Web Animations API, and it
  pauses when off-screen.
- Project-image parallax and the mascot run only on desktop (`gsap.matchMedia`).
- `prefers-reduced-motion`: Lenis off, parallax/tilt/mascot/cursor off, reveals become plain fades.
- Images via `next/image` (AVIF/WebP, lazy, fixed aspect ratios → CLS ≈ 0).
