'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
}

export default function EmberCursor() {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduced) return;

    if (!window.matchMedia('(pointer: fine)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    document.body.dataset.emberCursor = 'on';

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: width / 2, y: height / 2, px: width / 2, py: height / 2 };
    let active = false;
    const particles: Particle[] = [];
    const MAX = 240;

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      active = true;
    };
    const onLeave = () => {
      active = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerout', onLeave, { passive: true });

    const spawn = (count: number, speed: number) => {
      for (let i = 0; i < count && particles.length < MAX; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spread = Math.random() * 0.6 + speed * 0.04;
        const max = 38 + Math.random() * 34;
        particles.push({
          x: pointer.x + (Math.random() - 0.5) * 6,
          y: pointer.y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * spread,
          vy: Math.sin(angle) * spread - (0.5 + Math.random() * 0.8),
          life: 0,
          max,
          size: 1 + Math.random() * 2.2,
        });
      }
    };

    let raf = 0;
    let paused = false;
    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) loop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const loop = () => {
      if (paused) return;
      raf = requestAnimationFrame(loop);

      ctx.clearRect(0, 0, width, height);

      const dx = pointer.x - pointer.px;
      const dy = pointer.y - pointer.py;
      const speed = Math.min(Math.hypot(dx, dy), 60);
      pointer.px += dx * 0.2;
      pointer.py += dy * 0.2;

      if (active) spawn(Math.round(1 + speed * 0.12), speed);

      ctx.globalCompositeOperation = 'lighter';

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        p.vy += 0.012;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;

        const t = p.life / p.max;
        if (t >= 1) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = (1 - t) * 0.9;
        let r: number, g: number, b: number;
        if (t < 0.25) {
          r = 255; g = 232; b = 194;
        } else if (t < 0.6) {
          r = 232; g = 93; b = 4;
        } else {
          r = 140; g = 59; b = 27;
        }
        const radius = p.size * (1 - t * 0.4);
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 4);
        glow.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (active) {
        const core = ctx.createRadialGradient(
          pointer.x, pointer.y, 0, pointer.x, pointer.y, 26,
        );
        core.addColorStop(0, 'rgba(255,232,194,0.5)');
        core.addColorStop(0.35, 'rgba(232,93,4,0.32)');
        core.addColorStop(1, 'rgba(232,93,4,0)');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
    };

    loop();
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerout', onLeave);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      delete document.body.dataset.emberCursor;
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-cursor"
    />
  );
}
