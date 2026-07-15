import type { Variants } from 'framer-motion';

export const EMBER_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const ASH_EASE: [number, number, number, number] = [0.7, 0, 0.84, 0];

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EMBER_EASE } },
};

export const REVEAL_VIEWPORT = { once: true, margin: '-80px' } as const;
