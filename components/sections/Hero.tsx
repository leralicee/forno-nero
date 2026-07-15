'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from '@/lib/gsap';
import { useGsapContext } from '@/hooks/useGsapContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useFireAudio } from '@/hooks/useFireAudio';
import HeroInferno, { createTorchState } from '@/components/HeroInferno';
import { EMBER_EASE } from '@/lib/motion';
import { HERO, SITE } from '@/lib/content';

const TOP_LETTERS = HERO.titleTop.split('');
const BOTTOM_LETTERS = HERO.titleBottom.split('');
const LETTER_COUNT = TOP_LETTERS.length + BOTTOM_LETTERS.length;

const CHAR_RGB: [number, number, number] = [70, 45, 32];
const ASH_RGB: [number, number, number] = [237, 230, 220];
const CORE_RGB: [number, number, number] = [255, 232, 194];

function mixRgb(a: [number, number, number], b: [number, number, number], t: number) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `${r},${g},${bl}`;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

function OvenHours() {
  const [hours, setHours] = useState<string | null>(null);

  useEffect(() => {
    const epoch = new Date(SITE.ovenLitSince).getTime();
    const tick = () =>
      setHours(Math.floor((Date.now() - epoch) / 3600000).toLocaleString('it-IT'));
    tick();
    const interval = window.setInterval(tick, 60000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="text-right font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.22em] text-cenere/60">
      <span className="block">{HERO.counterLabel}</span>
      <span className="block text-lg tracking-[0.08em] text-ember">
        {hours ?? '———'} <span className="text-[0.62rem] text-cenere/60">{HERO.counterUnit}</span>
      </span>
    </div>
  );
}

function Backdrop({ opacity }: { opacity: string }) {
  return (
    <div aria-hidden className="absolute inset-0">
      <img src={HERO.image.src} alt="" className={`h-full w-full object-cover ${opacity}`} />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 70% at 50% 100%, rgba(90,26,9,0.35), transparent 60%), linear-gradient(to top, rgba(10,8,7,0.9), rgba(10,8,7,0.55) 45%, rgba(10,8,7,0.75))',
        }}
      />
    </div>
  );
}

interface HeroProps {
  ignited: boolean;
}

export default function Hero({ ignited }: HeroProps) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [inView, setInView] = useState(true);
  const [moved, setMoved] = useState(false);
  const { on: soundOn, toggle: toggleSound } = useFireAudio();

  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const torchRef = useRef(createTorchState());
  const igniteAtRef = useRef(0);
  const inViewRef = useRef(true);
  const movedRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    setMobile(window.innerWidth < 768);
  }, []);

  useEffect(() => {
    if (ignited && igniteAtRef.current === 0) {
      igniteAtRef.current = performance.now() + 250;
    }
  }, [ignited]);

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(([entry]) => {
      inViewRef.current = entry.isIntersecting;
      setInView(entry.isIntersecting);
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;

    const torch = torchRef.current;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const pointer = { x: 0.5, y: 0.55, has: false, last: -1e9 };
    const heats = new Float32Array(LETTER_COUNT);
    const written = new Float32Array(LETTER_COUNT).fill(-1);
    let centers: ({ x: number; y: number } | null)[] = [];
    let titleY = 0.58;
    let prevX = torch.x;
    let prevY = torch.y;
    let frame = 0;
    let needMeasure = true;
    let last = performance.now();
    let raf = 0;

    const measure = () => {
      let sumY = 0;
      let n = 0;
      centers = letterRefs.current.map((el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const c = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        sumY += c.y;
        n++;
        return c;
      });
      if (n > 0) titleY = sumY / n / window.innerHeight;
    };

    const paintLetter = (i: number, h: number) => {
      const el = letterRefs.current[i];
      if (!el) return;
      if (i < TOP_LETTERS.length) {
        const fill =
          h < 0.55
            ? mixRgb(CHAR_RGB, ASH_RGB, h / 0.55)
            : mixRgb(ASH_RGB, CORE_RGB, (h - 0.55) / 0.45);
        el.style.color = `rgb(${fill})`;
      } else {
        el.style.color = `rgba(${mixRgb(ASH_RGB, CORE_RGB, h)},${(0.06 + h * 0.94).toFixed(3)})`;
        el.style.setProperty(
          '-webkit-text-stroke',
          `1.5px rgba(232,93,4,${(0.06 + 0.38 * (1 - h)).toFixed(3)})`,
        );
      }
      el.style.textShadow =
        h > 0.03
          ? `0 0 ${Math.round(8 + 54 * h)}px rgba(232,93,4,${(0.12 + 0.66 * h).toFixed(3)})`
          : 'none';
      el.style.transform = `translateY(${(-5.5 * h).toFixed(2)}px)`;
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!inViewRef.current) return;

      frame++;
      if (needMeasure || frame % 45 === 1) {
        measure();
        needMeasure = false;
      }

      const igniteAt = igniteAtRef.current;
      const introP = igniteAt > 0 ? Math.min((now - igniteAt) / 2600, 1) : -1;
      const pointerFresh = pointer.has && now - pointer.last < 2500;

      let tx: number;
      let ty: number;
      let rate: number;
      if (introP >= 0 && introP < 1 && !(introP > 0.75 && pointerFresh)) {
        const s = smoothstep(0, 1, Math.max(introP, 0));
        tx = -0.15 + s * 1.3;
        ty = titleY;
        rate = 0.16;
      } else if (pointerFresh) {
        tx = pointer.x;
        ty = pointer.y;
        rate = 0.09;
      } else {
        const t = now * 0.001;
        tx = 0.5 + 0.34 * Math.sin(t * 0.26 + 1.2) * Math.sin(t * 0.07 + 0.4) * 1.6;
        ty = 0.47 + 0.16 * Math.sin(t * 0.19 + 2.1) + 0.05 * Math.sin(t * 0.53);
        rate = 0.035;
      }

      const k = 1 - Math.pow(1 - rate, dt * 60);
      torch.x += (tx - torch.x) * k;
      torch.y += (ty - torch.y) * k;

      const instV = Math.hypot(torch.x - prevX, torch.y - prevY) / Math.max(dt, 0.001);
      prevX = torch.x;
      prevY = torch.y;
      const vk = 1 - Math.pow(0.9, dt * 60);
      torch.vel += (Math.min(instV * 0.55, 1.25) - torch.vel) * vk;

      if (introP >= 0 && introP < 1) {
        const envelope = smoothstep(0, 0.16, introP) * (1 - smoothstep(0.3, 0.95, introP));
        torch.flash = Math.max(torch.flash - torch.flash * 3 * dt, envelope * 0.95);
      } else {
        torch.flash = Math.max(0, torch.flash - torch.flash * 3 * dt - 0.002);
      }

      torch.waveT = Math.min(torch.waveT + dt * 1.15, 1);

      if (fine && titleRef.current) {
        const rx = (torch.y - 0.5) * -6;
        const ry = (torch.x - 0.5) * 7;
        titleRef.current.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const px = torch.x * vw;
      const py = torch.y * vh;
      const rPx = Math.min(vw, vh) * 0.36;
      const flashBoost = torch.flash * 0.85;

      for (let i = 0; i < LETTER_COUNT; i++) {
        const c = centers[i];
        if (!c) continue;
        const d = Math.hypot(c.x - px, c.y - py);
        let target = Math.max(0, 1 - d / rPx);
        target *= target;
        target = Math.min(1, target + flashBoost);
        const h = heats[i];
        const hk = 1 - Math.pow(1 - (target > h ? 0.22 : 0.052), dt * 60);
        const nh = h + (target - h) * hk;
        heats[i] = nh;
        if (Math.abs(nh - written[i]) > 0.0045) {
          written[i] = nh;
          paintLetter(i, nh);
        }
      }
    };

    const markMoved = () => {
      if (!movedRef.current) {
        movedRef.current = true;
        setMoved(true);
      }
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth;
      pointer.y = e.clientY / window.innerHeight;
      pointer.has = true;
      pointer.last = performance.now();
      markMoved();
    };

    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('a,button')) return;
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      torch.burstId++;
      torch.burstX = x;
      torch.burstY = y;
      torch.waveX = x;
      torch.waveY = y;
      torch.waveT = 0;
      torch.flash = Math.max(torch.flash, 0.16);
      pointer.x = x;
      pointer.y = y;
      pointer.has = true;
      pointer.last = performance.now();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rk = Math.min(vw, vh) * 0.5;
      centers.forEach((c, i) => {
        if (!c) return;
        const d = Math.hypot(c.x - x * vw, c.y - y * vh);
        if (d < rk) heats[i] = Math.min(1, heats[i] + 0.55 * (1 - d / rk));
      });
      markMoved();
    };

    const onResize = () => {
      needMeasure = true;
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerdown', onDown);
    window.addEventListener('resize', onResize);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced]);

  useGsapContext(sectionRef, () => {
    gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          torchRef.current.dim = self.progress;
        },
      },
    }).to(contentRef.current, { yPercent: -14, opacity: 0.1, ease: 'none' }, 0);
  });

  if (reduced) {
    return (
      <section id="hero" className="relative flex h-[100svh] flex-col justify-between overflow-hidden bg-nero">
        <Backdrop opacity="opacity-35" />
        <div className="relative z-raised flex items-start justify-between px-5 pt-6 sm:px-10">
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cenere/60">
            {HERO.kicker}
          </span>
          <OvenHours />
        </div>
        <div className="relative z-raised px-3 sm:px-6">
          <h1 className="-mb-[0.16em] select-none leading-[0.78]">
            <span className="block font-display text-[clamp(5rem,21vw,20rem)] font-medium uppercase tracking-[-0.02em] text-cenere">
              {HERO.titleTop}
            </span>
            <span className="block pl-[10vw] font-display text-[clamp(5rem,21vw,20rem)] font-light uppercase italic tracking-[-0.02em] text-cenere text-glow-ember">
              {HERO.titleBottom}
            </span>
          </h1>
        </div>
        <div className="relative z-raised flex items-end justify-end px-5 pb-6 sm:px-10">
          <a
            href="#philosophy"
            className="flex min-h-11 items-center font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cenere/50"
          >
            {HERO.scrollHint}
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative h-[100svh] touch-pan-y overflow-hidden bg-nero"
    >
      <Backdrop opacity="opacity-20" />

      {mounted && <HeroInferno torch={torchRef.current} mobile={mobile} paused={!inView} />}

      <div ref={contentRef} className="relative z-raised flex h-full flex-col justify-between">
        <div className="flex items-start justify-between px-5 pt-6 sm:px-10">
          <motion.span
            className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cenere/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: ignited ? 1 : 0 }}
            transition={{ duration: 0.8, delay: 1.6 }}
          >
            {HERO.kicker}
          </motion.span>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: ignited ? 1 : 0 }}
            transition={{ duration: 0.8, delay: 1.75 }}
          >
            <OvenHours />
          </motion.div>
        </div>

        <div className="px-3 sm:px-6">
          <div
            ref={titleRef}
            className="will-change-transform"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <h1 className="-mb-[0.16em] select-none leading-[0.78]">
              <span className="block" aria-label={HERO.titleTop}>
                {TOP_LETTERS.map((letter, i) => (
                  <motion.span
                    key={i}
                    aria-hidden
                    className="inline-block font-display text-[clamp(5rem,21vw,20rem)] font-medium uppercase tracking-[-0.02em]"
                    initial={{ opacity: 0, y: '16%' }}
                    animate={ignited ? { opacity: 1, y: '0%' } : {}}
                    transition={{ duration: 0.9, delay: 0.28 + i * 0.05, ease: EMBER_EASE }}
                  >
                    <span
                      ref={(el) => {
                        letterRefs.current[i] = el;
                      }}
                      className="inline-block will-change-transform"
                      style={{ color: 'rgb(70,45,32)' }}
                    >
                      {letter}
                    </span>
                  </motion.span>
                ))}
              </span>
              <span className="block pl-[10vw]" aria-label={HERO.titleBottom}>
                {BOTTOM_LETTERS.map((letter, i) => (
                  <motion.span
                    key={i}
                    aria-hidden
                    className="inline-block font-display text-[clamp(5rem,21vw,20rem)] font-light uppercase italic tracking-[-0.02em]"
                    initial={{ opacity: 0, y: '16%' }}
                    animate={ignited ? { opacity: 1, y: '0%' } : {}}
                    transition={{
                      duration: 0.9,
                      delay: 0.28 + (TOP_LETTERS.length + i) * 0.05,
                      ease: EMBER_EASE,
                    }}
                  >
                    <span
                      ref={(el) => {
                        letterRefs.current[TOP_LETTERS.length + i] = el;
                      }}
                      className="inline-block will-change-transform"
                      style={{
                        color: 'rgba(237,230,220,0.06)',
                        WebkitTextStroke: '1.5px rgba(232,93,4,0.44)',
                      }}
                    >
                      {letter}
                    </span>
                  </motion.span>
                ))}
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-end justify-between px-5 pb-6 sm:px-10">
          <motion.button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            className="flex min-h-11 items-center gap-2.5 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cenere/50 transition-colors duration-200 hover:text-cenere focus-visible:text-cenere"
            initial={{ opacity: 0 }}
            animate={{ opacity: ignited ? 1 : 0 }}
            transition={{ duration: 0.8, delay: 2.5 }}
          >
            <span
              aria-hidden
              className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                soundOn ? 'bg-ember shadow-ember-soft' : 'bg-cenere/30'
              }`}
            />
            {HERO.sound.label}: {soundOn ? HERO.sound.on : HERO.sound.off}
          </motion.button>

          <motion.a
            href="#philosophy"
            className="flex min-h-11 items-center font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cenere/50 transition-colors duration-200 hover:text-cenere focus-visible:text-cenere"
            initial={{ opacity: 0 }}
            animate={{ opacity: ignited ? 1 : 0 }}
            transition={{ duration: 0.8, delay: 2.5 }}
          >
            {HERO.scrollHint}
          </motion.a>
        </div>
      </div>

      <AnimatePresence>
        {ignited && !moved && (
          <motion.span
            className="pointer-events-none absolute bottom-28 left-1/2 z-raised -translate-x-1/2 font-mono text-[0.62rem] uppercase tracking-[0.3em] text-ember/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.9, 0.35] }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
            transition={{ delay: 2.6, duration: 2.2, repeat: Infinity, repeatType: 'mirror' }}
          >
            {HERO.hint}
          </motion.span>
        )}
      </AnimatePresence>
    </section>
  );
}
