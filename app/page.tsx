'use client';

import { useCallback, useState } from 'react';
import { ScrollTrigger } from '@/lib/gsap';
import Preloader from '@/components/Preloader';
import FloatingCTA from '@/components/FloatingCTA';
import Hero from '@/components/sections/Hero';
import Philosophy from '@/components/sections/Philosophy';
import OvenGate from '@/components/sections/OvenGate';
import Menu from '@/components/sections/Menu';
import Atmosphere from '@/components/sections/Atmosphere';
import Reservations from '@/components/sections/Reservations';

export default function Page() {
  const [ignited, setIgnited] = useState(false);

  const onPreloaderComplete = useCallback(() => {
    setIgnited(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
    window.setTimeout(() => ScrollTrigger.refresh(), 400);
  }, []);

  return (
    <>
      <Preloader onComplete={onPreloaderComplete} />
      <main>
        <Hero ignited={ignited} />
        <Philosophy />
        <OvenGate />
        <Menu />
        <Atmosphere />
        <Reservations />
      </main>
      <FloatingCTA />
    </>
  );
}
