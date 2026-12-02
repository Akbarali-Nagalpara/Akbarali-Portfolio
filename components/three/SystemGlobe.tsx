'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * "Distributed system" globe: service nodes on a sphere, mesh links between neighbours,
 * glowing request arcs travelling between named hubs, an atmosphere rim and an orbit ring.
 * Drag to spin (with inertia); the globe also leans toward the pointer. Rendering pauses
 * while off-screen, and runs a single static frame for reduced motion.
 */

const PALETTE = ['#f95c4b', '#8b7bff', '#3ecf8e', '#ffb547', '#5cc8ff'];
const HUBS = [
  { label: 'API Gateway', lat: 18, lon: -20, color: '#f95c4b' },
  { label: 'Kafka', lat: 42, lon: 55, color: '#8b7bff' },
  { label: 'Redis', lat: -12, lon: 85, color: '#ff6b6b' },
  { label: 'PostgreSQL', lat: -38, lon: 10, color: '#5cc8ff' },
  { label: 'Auth · JWT', lat: 55, lon: -95, color: '#3ecf8e' },
  { label: 'AI Service', lat: -30, lon: -110, color: '#ffb547' },
  { label: 'Workers', lat: 8, lon: 160, color: '#8b7bff' },
];
const R = 1.6;

const fromLatLon = (lat: number, lon: number, r = R) => {
  const phi = THREE.MathUtils.degToRad(90 - lat), theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
};

const pointVert = /* glsl */ `
  attribute float aSize; attribute vec3 aColor; attribute float aSeed;
  uniform float uTime; uniform float uPR;
  varying vec3 vColor; varying float vFace;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.7 + 0.3 * sin(uTime * 2.2 + aSeed * 6.2831);
    gl_PointSize = aSize * uPR * (7.0 / -mv.z) * tw;
    vec3 n = normalize((modelViewMatrix * vec4(position, 0.0)).xyz);
    vFace = smoothstep(-0.5, 0.45, n.z);
    vColor = aColor;
  }`;
const pointFrag = /* glsl */ `
  uniform float uLight;
  varying vec3 vColor; varying float vFace;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = pow(smoothstep(0.5, 0.0, d), 1.5);
    vec3 c = mix(vColor, vColor * 0.75, uLight);
    gl_FragColor = vec4(c, a * (0.18 + 0.82 * vFace));
  }`;

const lineVert = /* glsl */ `
  varying float vFace;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    vec3 n = normalize((modelViewMatrix * vec4(position, 0.0)).xyz);
    vFace = smoothstep(-0.4, 0.6, n.z);
  }`;
const lineFrag = /* glsl */ `
  uniform vec3 uColor; uniform float uOpacity;
  varying float vFace;
  void main() { gl_FragColor = vec4(uColor, uOpacity * (0.15 + 0.85 * vFace)); }`;

const arcVert = /* glsl */ `
  attribute float aT; varying float vT;
  void main() { vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const arcFrag = /* glsl */ `
  uniform vec3 uColor; uniform float uHead; uniform float uLen;
  varying float vT;
  void main() {
    float tail = smoothstep(uHead - uLen, uHead, vT) * step(vT, uHead);
    float base = 0.08 * step(vT, 1.0);
    gl_FragColor = vec4(uColor, max(tail, base * smoothstep(1.25, 1.0, uHead)));
  }`;

const atmoVert = /* glsl */ `
  varying vec3 vN; varying vec3 vP;
  void main() { vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const atmoFrag = /* glsl */ `
  uniform float uLight; varying vec3 vN; varying vec3 vP;
  void main() {
    // Rim only: zero facing the camera, strongest at the silhouette
    float rim = 1.0 - abs(dot(vN, vec3(0.0, 0.0, 1.0)));
    float i = pow(rim, 5.0) * 1.4;
    vec3 c = mix(vec3(0.976, 0.361, 0.294), vec3(0.545, 0.482, 1.0), smoothstep(-1.5, 1.5, vP.y));
    gl_FragColor = vec4(c, i * mix(0.9, 0.55, uLight));
  }`;

export default function SystemGlobe({ className = '' }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const el = host.current!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    const pr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pr);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    const globe = new THREE.Group();
    globe.rotation.set(0.32, 0, 0.12);
    scene.add(globe);

    const isLight = () => document.documentElement.dataset.theme === 'light';
    const uLight = { value: isLight() ? 1 : 0 };
    const blending = () => (isLight() ? THREE.NormalBlending : THREE.AdditiveBlending);

    // ── Nodes (fibonacci sphere) ──
    const N = 260;
    const pos: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), t = golden * i;
      pos.push(new THREE.Vector3(Math.cos(t) * rr * R, y * R, Math.sin(t) * rr * R));
    }
    const hubPos = HUBS.map((h) => fromLatLon(h.lat, h.lon));
    const all = [...pos, ...hubPos];
    const pGeo = new THREE.BufferGeometry().setFromPoints(all);
    const sizes = new Float32Array(all.length), colors = new Float32Array(all.length * 3), seeds = new Float32Array(all.length);
    const tmp = new THREE.Color();
    all.forEach((_, i) => {
      const hub = i >= N;
      sizes[i] = hub ? 30 : 6 + Math.random() * 5;
      tmp.set(hub ? HUBS[i - N]!.color : PALETTE[Math.random() < 0.7 ? 0 : 1 + Math.floor(Math.random() * 4)]!);
      if (!hub) tmp.lerp(new THREE.Color('#f3f0eb'), 0.45);
      colors.set([tmp.r, tmp.g, tmp.b], i * 3);
      seeds[i] = Math.random();
    });
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    pGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    const uTime = { value: 0 };
    const pMat = new THREE.ShaderMaterial({
      vertexShader: pointVert, fragmentShader: pointFrag, transparent: true, depthWrite: false, blending: blending(),
      uniforms: { uTime, uPR: { value: pr }, uLight },
    });
    globe.add(new THREE.Points(pGeo, pMat));

    // ── Mesh links: each node to its 2 nearest neighbours ──
    const seg: number[] = [];
    pos.forEach((a, i) => {
      pos.map((b, j) => ({ j, d: a.distanceToSquared(b) })).filter((x) => x.j !== i)
        .sort((x, y) => x.d - y.d).slice(0, 2)
        .forEach(({ j }) => { if (j > i) seg.push(a.x, a.y, a.z, pos[j]!.x, pos[j]!.y, pos[j]!.z); });
    });
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    const lMat = new THREE.ShaderMaterial({
      vertexShader: lineVert, fragmentShader: lineFrag, transparent: true, depthWrite: false, blending: blending(),
      uniforms: { uColor: { value: new THREE.Color('#b9b2ff') }, uOpacity: { value: 0.22 } },
    });
    globe.add(new THREE.LineSegments(lGeo, lMat));

    // ── Occluder: dims the far side for depth ──
    const occMat = new THREE.MeshBasicMaterial({ color: isLight() ? '#f3f0eb' : '#0b0a09', transparent: true, opacity: 0.55, depthWrite: false });
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 48), occMat));

    // ── Atmosphere rim ──
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: atmoVert, fragmentShader: atmoFrag, side: THREE.BackSide, transparent: true, depthWrite: false, blending: blending(),
      uniforms: { uLight },
    });
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.2, 48, 48), atmoMat);
    scene.add(atmo);

    // ── Orbit ring + satellite ──
    const ring = new THREE.Group();
    ring.rotation.set(1.15, 0.2, -0.35);
    scene.add(ring);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#8b7bff', transparent: true, opacity: 0.45, depthWrite: false });
    ring.add(new THREE.Mesh(new THREE.TorusGeometry(R * 1.42, 0.004, 8, 240), ringMat));
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), new THREE.MeshBasicMaterial({ color: '#ffb547' }));
    ring.add(sat);

    // ── Request arcs between hubs / nodes ──
    type Arc = { line: THREE.Line; mat: THREE.ShaderMaterial; curve: THREE.QuadraticBezierCurve3; head: THREE.Mesh; t: number; speed: number; wait: number };
    const SEGS = 64;
    const arcs: Arc[] = [];
    const makeCurve = () => {
      const a = Math.random() < 0.75 ? hubPos[Math.floor(Math.random() * hubPos.length)]! : pos[Math.floor(Math.random() * N)]!;
      let b = hubPos[Math.floor(Math.random() * hubPos.length)]!;
      if (b === a) b = pos[Math.floor(Math.random() * N)]!;
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.setLength(R * (1.25 + a.distanceTo(b) * 0.18));
      return new THREE.QuadraticBezierCurve3(a.clone(), mid, b.clone());
    };
    for (let i = 0; i < 12; i++) {
      const curve = makeCurve();
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(SEGS));
      geo.setAttribute('aT', new THREE.BufferAttribute(Float32Array.from({ length: SEGS + 1 }, (_, k) => k / SEGS), 1));
      const color = new THREE.Color(PALETTE[i % PALETTE.length]!);
      const mat = new THREE.ShaderMaterial({
        vertexShader: arcVert, fragmentShader: arcFrag, transparent: true, depthWrite: false, blending: blending(),
        uniforms: { uColor: { value: color }, uHead: { value: 0 }, uLen: { value: 0.35 } },
      });
      const line = new THREE.Line(geo, mat);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), new THREE.MeshBasicMaterial({ color, transparent: true }));
      globe.add(line, head);
      arcs.push({ line, mat, curve, head, t: Math.random() * 1.3, speed: 0.35 + Math.random() * 0.35, wait: 0 });
    }
    const resetArc = (a: Arc) => {
      a.curve = makeCurve();
      a.line.geometry.setFromPoints(a.curve.getPoints(SEGS));
      a.t = 0; a.wait = Math.random() * 1.2; a.speed = 0.35 + Math.random() * 0.35;
    };

    // ── Theme changes ──
    const applyTheme = () => {
      uLight.value = isLight() ? 1 : 0;
      const b = blending();
      [pMat, lMat, atmoMat, ...arcs.map((a) => a.mat)].forEach((m) => { m.blending = b; m.needsUpdate = true; });
      occMat.color.set(isLight() ? '#f3f0eb' : '#0b0a09');
      lMat.uniforms.uColor!.value.set(isLight() ? '#5b4fd6' : '#b9b2ff');
      lMat.uniforms.uOpacity!.value = isLight() ? 0.3 : 0.22;
    };
    const mo = new MutationObserver(() => { applyTheme(); if (reduce) renderer.render(scene, camera); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // ── Interaction: lean toward pointer, drag to spin with inertia ──
    let tiltX = 0, tiltY = 0, curX = 0, curY = 0, spin = 0.12, drag = false, lastX = 0, vel = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tiltX = ((e.clientY - r.top) / r.height - 0.5) * 0.5;
      tiltY = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
      if (drag) { const dx = e.clientX - lastX; lastX = e.clientX; vel = dx * 0.006; globe.rotation.y += vel; }
    };
    const onDown = (e: PointerEvent) => { drag = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; };
    const onUp = () => { drag = false; el.style.cursor = ''; };
    const onLeave = () => { tiltX = 0; tiltY = 0; };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('pointerleave', onLeave);

    // ── Size ──
    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // ── Loop ──
    let last = performance.now();
    const delta = () => { const now = performance.now(); const d = (now - last) / 1000; last = now; return d; };
    const v = new THREE.Vector3();
    let raf = 0, visible = true;
    const frame = () => {
      const dt = Math.min(delta(), 0.05);
      uTime.value += dt;
      if (!drag) { vel *= 0.95; globe.rotation.y += spin * dt + vel; }
      curX += (tiltX - curX) * 0.05; curY += (tiltY - curY) * 0.05;
      globe.rotation.x = 0.32 + curX;
      scene.rotation.y = curY;
      ring.rotation.z += dt * 0.05;
      const s = (uTime.value * 0.45) % (Math.PI * 2);
      sat.position.set(Math.cos(s) * R * 1.42, Math.sin(s) * R * 1.42, 0);

      for (const a of arcs) {
        if (a.wait > 0) { a.wait -= dt; a.mat.uniforms.uHead!.value = -1; a.head.visible = false; continue; }
        a.t += dt * a.speed;
        a.mat.uniforms.uHead!.value = a.t;
        a.head.visible = a.t <= 1;
        if (a.t <= 1) a.head.position.copy(a.curve.getPoint(a.t));
        if (a.t > 1.35) resetArc(a);
      }

      // Project hub labels onto the overlay
      globe.updateMatrixWorld();
      const { width, height } = el.getBoundingClientRect();
      hubPos.forEach((p, i) => {
        const lab = labels.current[i];
        if (!lab) return;
        v.copy(p).applyMatrix4(globe.matrixWorld);
        const facing = v.clone().normalize().z;
        v.project(camera);
        lab.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * width}px, ${(-v.y * 0.5 + 0.5) * height}px, 0)`;
        lab.style.opacity = String(Math.max(0, Math.min(1, (facing - 0.15) * 3)));
      });

      renderer.render(scene, camera);
      if (visible && !reduce) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) { delta(); raf = requestAnimationFrame(frame); }
    });
    io.observe(el);
    frame();

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); mo.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('pointerleave', onLeave);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={host} className={`cursor-grab select-none ${className || 'relative'}`} data-cursor="Drag" aria-hidden="true">
      {HUBS.map((h, i) => (
        <span key={h.label} ref={(n) => { labels.current[i] = n; }}
          className="pointer-events-none absolute top-0 left-0 z-[1] opacity-0 will-change-transform">
          <span className="-translate-x-1/2 translate-y-3 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-ink/60 px-2 py-0.5 font-mono text-[10px] text-paper backdrop-blur-md">
            <span className="size-1.5 rounded-full" style={{ background: h.color }} />{h.label}
          </span>
        </span>
      ))}
    </div>
  );
}
