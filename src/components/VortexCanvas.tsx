import { useEffect, useRef } from 'react';
import { useTheme } from '../lib/theme';

type Vortex = { x: number; y: number; g: number; age: number; side: 1 | -1 };
type P = { x: number; y: number; px: number; py: number; life: number; dye: boolean };

/**
 * A light-weight Kármán vortex street: potential flow around a cylinder plus
 * alternately-shed point vortices, visualised with advected tracer particles.
 * The cylinder oscillates gently across the flow, a nod to vortex-induced vibration.
 * Illustrative only — not a CFD solution.
 */
export default function VortexCanvas({ cx = 0.3, className = '' }: { cx?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const css = getComputedStyle(document.documentElement);
    const accent = css.getPropertyValue('--accent').trim().split(/\s+/).join(',');
    const surface = css.getPropertyValue('--surface').trim().split(/\s+/).join(',');

    let w = 0, h = 0, R = 30, X0 = 0, Y0 = 0, dpr = 1;
    let vortices: Vortex[] = [];
    let ps: P[] = [];
    let t = 0, nextShed = 0, side: 1 | -1 = 1, yOsc = 0;
    const U = 1;

    let emitSide = 1;
    const spawn = (p: P, anywhere = false) => {
      if (p.dye) {
        // released into the shear layers just behind the separation points
        emitSide = -emitSide;
        const a = (Math.random() - 0.5) * 0.5;
        p.x = X0 + R * (0.15 + Math.random() * 0.35);
        p.y = Y0 + yOsc + emitSide * R * (1.04 + a * 0.12);
        p.life = 900 + Math.random() * 300;
      } else {
        p.x = anywhere ? Math.random() * w : -10 - Math.random() * 40;
        p.y = Math.random() * h;
        p.life = 400 + Math.random() * 500;
      }
      p.px = p.x; p.py = p.y;
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.max(18, Math.min(h * 0.075, 38));
      X0 = w * cx; Y0 = h * 0.5;
      const nBg = Math.round(Math.min(380, (w * h) / 1400));
      const nDye = Math.round(Math.min(2600, w * 4));
      ps = [
        ...Array.from({ length: nBg }, () => { const p = { dye: false } as P; spawn(p, true); return p; }),
        ...Array.from({ length: nDye }, () => { const p = { dye: true } as P; spawn(p); p.life = Math.random() * 1100; return p; }),
      ];
      vortices = [];
    };

    const vel = (x: number, y: number) => {
      const dx = x - X0, dy = y - (Y0 + yOsc);
      const r2 = dx * dx + dy * dy;
      const R2 = R * R;
      let u = U, v = 0;
      if (r2 > R2 * 0.5) {
        const r4 = r2 * r2;
        u = U * (1 - (R2 * (dx * dx - dy * dy)) / r4);
        v = -U * ((2 * R2 * dx * dy) / r4);
      }
      for (const k of vortices) {
        const ex = x - k.x, ey = y - k.y;
        const d2 = ex * ex + ey * ey + (R * 0.55) ** 2;
        const f = k.g / (2 * Math.PI * d2);
        u += -f * ey; v += f * ex;
      }
      return [u, v];
    };

    const step = (dt: number) => {
      t += dt;
      // Shedding period from a Strouhal-like relation: f = St·U/D with St ≈ 0.2
      const period = (2 * R) / (0.2 * U);
      if (t >= nextShed) {
        vortices.push({ x: X0 + R * 1.25, y: Y0 + yOsc + side * R * 0.45, g: 0, age: 0, side });
        side = side === 1 ? -1 : 1;
        nextShed = t + period / 2;
      }
      yOsc = Math.sin((2 * Math.PI * t) / period) * R * 0.09;
      for (const k of vortices) {
        k.age += dt;
        const target = 7.5 * U * R;
        k.g = (k.side === 1 ? 1 : -1) * Math.min(target, (k.age / 30) * target) * Math.exp(-k.age / 1400);
        k.x += 0.8 * U * dt;
        k.y += ((Y0 + k.side * R * 0.6) - k.y) * 0.02 * dt;
      }
      vortices = vortices.filter((k) => k.x < w + R * 4);
      for (const p of ps) {
        p.px = p.x; p.py = p.y;
        const [u1, v1] = vel(p.x, p.y);
        const [u2, v2] = vel(p.x + u1 * dt * 0.5, p.y + v1 * dt * 0.5);
        p.x += u2 * dt; p.y += v2 * dt;
        p.life -= dt;
        const dx = p.x - X0, dy = p.y - (Y0 + yOsc);
        if (p.x > w + 10 || p.y < -10 || p.y > h + 10 || p.life <= 0 || dx * dx + dy * dy < R * R) spawn(p);
      }
    };

    const draw = (fade: number) => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${fade})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${accent},${theme === 'dark' ? 0.28 : 0.2})`;
      ctx.beginPath();
      for (const p of ps) {
        if (p.dye || Math.abs(p.x - p.px) > 20) continue;
        ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.lineWidth = 1.15;
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(${accent},${theme === 'dark' ? 0.42 : 0.34})`;
      ctx.beginPath();
      for (const p of ps) {
        if (!p.dye || Math.abs(p.x - p.px) > 20) continue;
        ctx.moveTo(p.px, p.py); ctx.lineTo(p.x + 0.01, p.y);
      }
      ctx.stroke();
      // cylinder
      ctx.beginPath();
      ctx.arc(X0, Y0 + yOsc, R, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${surface})`;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = `rgba(${accent},0.9)`;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(X0, Y0 + yOsc, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${accent},0.9)`;
      ctx.fill();
    };

    resize();
    let raf = 0, running = true, last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(2.2, (now - last) / 16.67) * 0.9;
      last = now;
      step(dt); draw(0.1);
      if (running) raf = requestAnimationFrame(loop);
    };

    if (reduce) {
      for (let i = 0; i < 700; i++) { step(1); if (i > 640) draw(0.04); }
    } else {
      for (let i = 0; i < 700; i++) step(1); // start with a developed wake
      raf = requestAnimationFrame(loop);
    }

    const io = new IntersectionObserver(([e]) => {
      if (reduce) return;
      if (e.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
      else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); }
    });
    io.observe(canvas);
    // Re-initialise only when the canvas really changes size (mobile URL bars fire spurious resizes).
    let lastW = w, lastH = h, timer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const r = canvas.getBoundingClientRect();
        if (Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 40) return;
        lastW = r.width; lastH = r.height;
        resize();
        for (let i = 0; i < 700; i++) { step(1); if (reduce && i > 640) draw(0.04); }
      }, 150);
    });
    ro.observe(canvas);
    return () => { running = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); clearTimeout(timer); };
  }, [theme, cx]);

  return <canvas ref={ref} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
