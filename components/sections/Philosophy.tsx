'use client';

import { useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useGsapContext } from '@/hooks/useGsapContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import SiteImage from '@/components/SiteImage';
import FlourDust from '@/components/FlourDust';
import { PHILOSOPHY } from '@/lib/content';

export default function Philosophy() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  useGsapContext(sectionRef, () => {
    gsap.utils.toArray<HTMLElement>('[data-principle]').forEach((row) => {
      const word = row.querySelector<HTMLElement>('[data-word]');
      if (!word) return;
      gsap.fromTo(
        word,
        { '--fill': 0 },
        {
          '--fill': 1,
          ease: 'none',
          scrollTrigger: {
            trigger: row,
            start: 'top 86%',
            end: 'top 52%',
            scrub: 1,
          },
        },
      );
    });
  });

  return (
    <section ref={sectionRef} id="philosophy" className="relative overflow-hidden bg-nero">
      <FlourDust targetRef={sectionRef} />

      <div className="px-5 py-section sm:px-10">
        {PHILOSOPHY.map((principle, i) => (
          <article
            key={principle.word}
            data-principle
            className="grid grid-cols-1 items-center gap-6 border-t border-cenere/10 py-10 first:border-t-0 sm:py-12 lg:grid-cols-12 lg:gap-8"
          >
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.24em] text-ember lg:col-span-1">
              {String(i + 1).padStart(2, '0')} · {principle.en}
            </span>

            <h3
              data-word
              className="word-fill font-display text-[clamp(3.25rem,7.5vw,7rem)] font-light italic leading-[0.95] lg:col-span-5"
              style={reduced ? ({ '--fill': 1 } as React.CSSProperties) : undefined}
            >
              {principle.word}
            </h3>

            <p className="max-w-sm font-body text-sm leading-relaxed text-cenere/70 lg:col-span-4">
              {principle.body}
            </p>

            <div className="relative aspect-[4/5] w-40 overflow-hidden sm:w-44 lg:col-span-2 lg:w-full lg:max-w-[11rem] lg:justify-self-end">
              <SiteImage
                image={principle.image}
                className="h-full w-full"
                sizes="(max-width:1024px) 40vw, 12vw"
              />
              <div aria-hidden className="absolute inset-0 bg-nero/20" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
