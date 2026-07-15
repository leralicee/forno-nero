'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SiteImage from '@/components/SiteImage';
import { MENU } from '@/lib/content';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EMBER_EASE } from '@/lib/motion';

function CursorDish({ activeIndex }: { activeIndex: number | null }) {
  const reduced = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    setFine(window.matchMedia('(pointer: fine)').matches && !reduced);
  }, [reduced]);

  useEffect(() => {
    if (!fine) return;
    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let raf = 0;
    let running = false;

    const paint = () => {
      pos.x += (target.x - pos.x) * 0.12;
      pos.y += (target.y - pos.y) * 0.12;
      const settled = Math.abs(target.x - pos.x) < 0.2 && Math.abs(target.y - pos.y) < 0.2;
      running = !settled;
      if (running) raf = requestAnimationFrame(paint);
      if (frameRef.current) {
        frameRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -60%) rotate(${(pos.x - target.x) * 0.02}deg)`;
      }
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!running) {
        running = true;
        paint();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [fine]);

  if (!fine) return null;

  return (
    <div
      ref={frameRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-overlay h-[19rem] w-[19rem] will-change-transform"
      style={{ opacity: activeIndex === null ? 0 : 1, transition: 'opacity 0.35s ease' }}
    >
      {MENU.map((item, i) => (
        <div
          key={item.name}
          className="absolute inset-0"
          style={{ opacity: activeIndex === i ? 1 : 0, transition: 'opacity 0.25s ease' }}
        >
          <SiteImage image={item.image} className="h-full w-full shadow-2xl" sizes="304px" />
        </div>
      ))}
    </div>
  );
}

export default function Menu() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <section id="menu" className="relative bg-cenere px-5 py-section text-nero sm:px-10">
      <div className="mb-14 flex items-end justify-between border-b-2 border-nero pb-5">
        <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-medium uppercase leading-none">
          La Carta
        </h2>
        <span className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-nero/50">
          forno a legna · 485°C
        </span>
      </div>

      <ol onPointerLeave={() => setHovered(null)}>
        {MENU.map((item, i) => (
          <li key={item.name} className="border-b border-nero/15">
            <button
              type="button"
              onPointerEnter={() => setHovered(i)}
              onFocus={() => setHovered(i)}
              onClick={() => setExpanded(expanded === i ? null : i)}
              aria-expanded={expanded === i}
              className="group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-baseline gap-x-4 py-6 text-left sm:gap-x-8 sm:py-7"
            >
              <span className="font-mono text-xs text-sienna">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[clamp(1.9rem,4.8vw,4.2rem)] font-medium uppercase leading-[1.02] tracking-[-0.01em] transition-all duration-300 group-hover:italic group-hover:text-ember">
                  {item.name}
                  <sup className="ml-3 align-super font-mono text-[0.4em] font-bold tracking-normal text-ember">
                    €{item.price}
                  </sup>
                </span>
                <span className="mt-1.5 block font-mono text-[0.68rem] uppercase tracking-[0.14em] text-nero/45">
                  {item.descriptor} — {item.ingredients}
                </span>
              </span>
              <span
                aria-hidden
                className="font-display text-2xl text-nero/30 transition-transform duration-300 group-hover:rotate-45 group-hover:text-ember"
              >
                +
              </span>
            </button>

            <AnimatePresence initial={false}>
              {expanded === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.55, ease: EMBER_EASE }}
                  className="overflow-hidden"
                >
                  <div className="pb-8 pl-8 sm:pl-16">
                    <SiteImage
                      image={item.image}
                      className="aspect-square w-full max-w-xs"
                      sizes="320px"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ol>

      <p className="mt-10 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-nero/40">
        impasto 72h · san marzano dop · 90 secondi nel fuoco
      </p>

      <CursorDish activeIndex={expanded === null ? hovered : null} />
    </section>
  );
}
