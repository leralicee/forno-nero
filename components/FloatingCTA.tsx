'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EMBER_EASE } from '@/lib/motion';

export default function FloatingCTA() {
  const [pastHero, setPastHero] = useState(false);
  const [atReservations, setAtReservations] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const target = document.getElementById('reservations');
    let observer: IntersectionObserver | undefined;
    if (target) {
      observer = new IntersectionObserver(
        ([entry]) => setAtReservations(entry.isIntersecting),
        { threshold: 0.2 },
      );
      observer.observe(target);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, []);

  const show = pastHero && !atReservations;

  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href="#reservations"
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.9 }}
          transition={{ duration: 0.4, ease: EMBER_EASE }}
          className="fixed bottom-6 left-1/2 z-nav -translate-x-1/2 rounded-full bg-ember px-7 py-3.5 font-body text-xs font-medium uppercase tracking-[0.2em] text-nero shadow-ember motion-safe:animate-coal-pulse sm:left-auto sm:right-6 sm:translate-x-0"
        >
          <span className="flex items-center gap-2.5">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-nero/70" />
            Book a Table
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
