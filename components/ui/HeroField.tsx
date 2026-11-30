'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

type Dot = { x: number; y: number; ox: number; oy: number; vx: number; vy: number; glow: number };

const GAP = 30;        // grid spacing (px)
const RADIUS = 170;    // cursor influence radius (px)
const PUSH = 18;       // max displacement (px)

/**
 * Interactive dot grid behind the hero. Dots near the pointer glow coral and are pushed
 * aside on a spring; a click sends out a ripple. The loop only runs while something is
 * moving and the hero is on screen, so it costs nothing when idle.
 */
export default function HeroField() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const host = cv.parentElement!;
    // The background layer is pointer-events:none, so listen on the hero section itself
    const target: HTMLElement = cv.closest('section') ?? host;
    const reduce = prefersReducedMotion();
    let dots: Dot[] = [];
    let w = 0, h = 0, dpr = 1, raf = 0, running = false, visible = true;
    let mx = -9999, my = -9999;
    let ripples: { x: number; y: number; r: number }[] = [];
    let base = 'rgba(243,240,235,.13)';
    const coral = [249, 92, 75];

    const readTheme = () => {
      base = document.documentElement.dataset.theme === 'light' ? 'rgba(11,10,9,.16)' : 'rgba(243,240,235,.13)';
    };

    const build = () => {
      const r = host.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      cv.style.width = `${w}px`; cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      const offX = (w % GAP) / 2, offY = (h % GAP) / 2;
      for (let y = offY; y <= h; y += GAP) for (let x = offX; x <= w; x += GAP) dots.push({ x, y, ox: x, oy: y, vx: 0, vy: 0, glow: 0 });
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = base;
      ctx.beginPath();
      for (const d of dots) if (d.glow < 0.05) { ctx.moveTo(d.x + 1.1, d.y); ctx.arc(d.x, d.y, 1.1, 0, Math.PI * 2); }
      ctx.fill();
      for (const d of dots) {
        if (d.glow < 0.05) continue;
        ctx.fillStyle = `rgba(${coral[0]},${coral[1]},${coral[2]},${0.15 + d.glow * 0.85})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.1 + d.glow * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = () => {
      let active = false;
      ripples = ripples.filter((rp) => (rp.r += 14) < Math.max(w, h) * 1.2);
      for (const d of dots) {
        const dx = d.ox - mx, dy = d.oy - my;
        const dist = Math.hypot(dx, dy);
        let tx = d.ox, ty = d.oy, g = 0;
        if (dist < RADIUS) {
          const f = 1 - dist / RADIUS;
          const e = f * f;
          tx += (dx / (dist || 1)) * PUSH * e;
          ty += (dy / (dist || 1)) * PUSH * e;
          g = e;
        }
        for (const rp of ripples) {
          const rd = Math.hypot(d.ox - rp.x, d.oy - rp.y);
          const band = 1 - Math.abs(rd - rp.r) / 60;
          if (band > 0) {
            g = Math.max(g, band * 0.9);
            tx += ((d.ox - rp.x) / (rd || 1)) * 8 * band;
            ty += ((d.oy - rp.y) / (rd || 1)) * 8 * band;
          }
        }
        // spring toward target
        d.vx = (d.vx + (tx - d.x) * 0.14) * 0.72;
        d.vy = (d.vy + (ty - d.y) * 0.14) * 0.72;
        d.x += d.vx; d.y += d.vy;
        d.glow += (g - d.glow) * 0.16;
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.02 || Math.abs(g - d.glow) > 0.01) active = true;
      }
      draw();
      if ((active || ripples.length) && visible) raf = requestAnimationFrame(step);
      else running = false;
    };

    const kick = () => { if (!running && visible && !reduce) { running = true; raf = requestAnimationFrame(step); } };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
      kick();
    };
    const onLeave = () => { mx = my = -9999; kick(); };
    const onDown = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 0 });
      kick();
    };

    readTheme();
    build();
    const ro = new ResizeObserver(build);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) kick(); });
    io.observe(host);
    const mo = new MutationObserver(() => { readTheme(); draw(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (!reduce) {
      target.addEventListener('pointermove', onMove);
      target.addEventListener('pointerleave', onLeave);
      target.addEventListener('pointerdown', onDown);
    }
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect();
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerleave', onLeave);
      target.removeEventListener('pointerdown', onDown);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="hero-field pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_90%_80%_at_50%_40%,#000_40%,transparent_100%)]" />;
}
