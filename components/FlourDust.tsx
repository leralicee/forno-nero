'use client';

import { RefObject, useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface FlourDustProps {

  targetRef: RefObject<HTMLElement>;

  threshold?: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
}

export default function FlourDust({ targetRef, threshold = 16 }: FlourDustProps) {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    const target = targetRef.current;
    if (!canvas || !target) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const motes: Mote[] = [];
    const MAX = 160;

    const resize = () => {
      const r = target.getBoundingClientRect();
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      canvas.style.width = `${r.width}px`;
      canvas.style.height = `${r.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(target);

    let lastScroll = window.scrollY;
    let running = false;

    const spawn = (n: number) => {
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      for (let i = 0; i < n && motes.length < MAX; i++) {
        motes.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.5,
          vx: (Math.random() - 0.5) * 0.6,
          vy: 0.2 + Math.random() * 0.8,
          life: 0,
          max: 90 + Math.random() * 80,
          size: 0.6 + Math.random() * 1.6,
        });
      }
    };

    const loop = () => {
      if (motes.length === 0) {
        running = false;
        return;
      }
      running = true;
      requestAnimationFrame(loop);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.life++;
        m.vy += 0.004;
        m.x += m.vx + Math.sin(m.life * 0.05) * 0.2;
        m.y += m.vy;
        const t = m.life / m.max;
        if (t >= 1) {
          motes.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(t * Math.PI) * 0.4;
        ctx.beginPath();
        ctx.fillStyle = `rgba(237,230,220,${alpha})`;
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const onScroll = () => {
      const v = Math.abs(window.scrollY - lastScroll);
      lastScroll = window.scrollY;
      if (v > threshold) {
        spawn(Math.min(Math.round(v * 0.4), 24));
        if (!running) loop();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      ro.disconnect();
    };
  }, [reduced, targetRef, threshold]);

  if (reduced) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-raised"
    />
  );
}
