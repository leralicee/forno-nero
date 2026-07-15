'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion as useFmReducedMotion } from 'framer-motion';
import { EMBER_EASE, ASH_EASE } from '@/lib/motion';

interface PreloaderProps {
  onComplete: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const prefersReduced = useFmReducedMotion();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const duration = prefersReduced ? 350 : 1600;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);

      setProgress(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setVisible(false);
    };
    raf = requestAnimationFrame(tick);
    const hardStop = window.setTimeout(() => setVisible(false), duration + 400);

    const skip = () => setVisible(false);
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hardStop);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = '';
      onComplete();
    }
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-nero"
          initial={{ opacity: 1 }}
          exit={
            prefersReduced
              ? { opacity: 0, transition: { duration: 0.3 } }
              : {
                  clipPath: 'inset(0 0 100% 0)',
                  transition: { duration: 0.9, ease: ASH_EASE },
                }
          }
        >
          <motion.div
            aria-hidden
            className="absolute h-24 w-24 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,232,194,0.9), rgba(232,93,4,0.5) 40%, transparent 70%)',
            }}
            initial={{ scale: 0.1, opacity: 0 }}
            animate={{ scale: [0.1, 1.4, 1], opacity: [0, 1, 0.0] }}
            transition={{ duration: prefersReduced ? 0.3 : 1.1, ease: EMBER_EASE }}
          />

          <motion.h1
            className="relative font-display text-[clamp(2.5rem,9vw,6rem)] font-light tracking-[0.3em] text-cenere"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: prefersReduced ? 0 : 0.25, duration: 0.6 }}
          >
            <span className="pl-[0.3em]">FORNO NERO</span>
            {!prefersReduced && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-0 pl-[0.3em] text-glow-ember"
                style={{
                  color: '#E85D04',
                  WebkitMaskImage:
                    'linear-gradient(90deg, transparent 0%, #000 12%, #000 18%, transparent 30%)',
                  maskImage:
                    'linear-gradient(90deg, transparent 0%, #000 12%, #000 18%, transparent 30%)',
                  WebkitMaskSize: '300% 100%',
                  maskSize: '300% 100%',
                }}
                initial={{ WebkitMaskPosition: '120% 0', maskPosition: '120% 0' } as never}
                animate={{ WebkitMaskPosition: '-120% 0', maskPosition: '-120% 0' } as never}
                transition={{ delay: 0.3, duration: 1.1, ease: 'easeInOut' }}
              >
                FORNO NERO
              </motion.span>
            )}
          </motion.h1>

          <div className="mt-10 flex w-[min(70vw,22rem)] flex-col items-center gap-3">
            <div className="h-px w-full bg-cenere/15">
              <div
                className="h-full bg-ember shadow-ember-soft transition-[width] duration-150 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="label-micro tabular-nums text-cenere/40">
              {String(progress).padStart(3, '0')}°
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
