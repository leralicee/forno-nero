'use client';

import { useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useGsapContext } from '@/hooks/useGsapContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import SiteImage from '@/components/SiteImage';
import { OVEN } from '@/lib/content';

export default function OvenGate() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const tempRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGsapContext(sectionRef, () => {
    const mask = maskRef.current;
    if (!mask) return;

    gsap.set(mask, { clipPath: 'circle(5.5% at 50% 54%)' });

    gsap.to(mask, {
      clipPath: 'circle(78% at 50% 50%)',
      ease: 'none',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8,
        onUpdate: (self) => {
          const temp = Math.round(OVEN.tempFrom + (OVEN.tempTo - OVEN.tempFrom) * self.progress);
          if (tempRef.current) tempRef.current.textContent = `${temp}°`;
          if (labelRef.current) {
            labelRef.current.style.opacity = self.progress > 0.85 ? '0' : '1';
          }
        },
      },
    });
  });

  if (reduced) {
    return (
      <section id="oven" className="relative bg-nero">
        <div className="relative mx-auto aspect-square max-h-[90svh] w-full max-w-4xl">
          <SiteImage image={OVEN.image} className="h-full w-full" sizes="100vw" />
        </div>
        <p className="pb-16 text-center font-mono text-sm uppercase tracking-[0.22em] text-ember">
          {OVEN.tempTo}° — {OVEN.label}
        </p>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="oven" className="relative h-[320vh] bg-nero">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        <div ref={maskRef} className="absolute inset-0 will-change-[clip-path]">
          <SiteImage image={OVEN.image} className="h-full w-full" sizes="100vw" />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-10 z-base flex flex-col items-center gap-2">
          <span
            ref={tempRef}
            className="font-mono text-[clamp(2.5rem,7vw,5.5rem)] font-bold tabular-nums text-cenere text-glow-ember"
          >
            24°
          </span>
          <span
            ref={labelRef}
            className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-cenere/50 transition-opacity duration-500"
          >
            {OVEN.label}
          </span>
        </div>
      </div>
    </section>
  );
}
