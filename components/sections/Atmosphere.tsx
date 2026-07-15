'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import SiteImage from '@/components/SiteImage';
import { ATMOSPHERE } from '@/lib/content';
import { EMBER_EASE } from '@/lib/motion';

export default function Atmosphere() {
  const reduced = useReducedMotion();
  const wideRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wideRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-10%', '10%']);

  return (
    <section id="atmosphere" className="bg-nero">
      <div ref={wideRef} className="relative h-[82svh] overflow-hidden">
        <motion.div style={{ y: reduced ? 0 : y }} className="absolute inset-0 -top-[10%] h-[120%]">
          <SiteImage image={ATMOSPHERE.wide} className="h-full w-full" sizes="100vw" />
        </motion.div>
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-nero via-transparent to-nero/60"
        />
        <motion.p
          className="absolute bottom-[10vh] left-5 max-w-2xl font-display text-[clamp(1.6rem,4vw,3.4rem)] font-light italic leading-tight text-cenere sm:left-10"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 1, ease: EMBER_EASE }}
        >
          {ATMOSPHERE.caption}
        </motion.p>
      </div>

      <div className="grid grid-cols-3 gap-1 px-1 pb-1 pt-1">
        {ATMOSPHERE.triptych.map((image, i) => (
          <motion.div
            key={image.src}
            className="relative aspect-[3/4] overflow-hidden"
            initial={{ opacity: 0, y: 34 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.9, ease: EMBER_EASE, delay: i * 0.12 }}
          >
            <SiteImage image={image} className="h-full w-full" sizes="33vw" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
