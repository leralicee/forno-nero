'use client';

import { FormEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RESERVATIONS, SITE } from '@/lib/content';
import { EMBER_EASE } from '@/lib/motion';

type Status = 'idle' | 'sending' | 'done';

const FIELD =
  'w-full border-b border-cenere/20 bg-transparent px-0 py-3 font-body text-cenere placeholder:text-cenere/30 transition-colors duration-300 focus:border-ember focus:outline-none';

export default function Reservations() {
  const [status, setStatus] = useState<Status>('idle');

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status !== 'idle') return;
    setStatus('sending');
    window.setTimeout(() => setStatus('done'), 900);
  };

  return (
    <section id="reservations" className="bg-nero px-5 pt-section sm:px-10">
      <div className="max-w-5xl">
        <h2 className="font-display text-[clamp(3rem,9vw,8.5rem)] font-light leading-[0.95] text-cenere">
          Sit by
          <span className="italic text-ember text-glow-ember"> the fire.</span>
        </h2>
        <p className="mt-6 max-w-md font-body text-base leading-relaxed text-cenere/60">
          {RESERVATIONS.blurb}
        </p>
      </div>

      <div className="mt-14 grid max-w-5xl grid-cols-1 gap-14 pb-section lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {status === 'done' ? (
              <motion.div
                key="ok"
                role="status"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EMBER_EASE }}
              >
                <p className="font-display text-[clamp(1.8rem,4vw,3rem)] italic text-fiamma-core text-glow-ember">
                  {RESERVATIONS.success}
                </p>
                <p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-cenere/50">
                  fifteen minutes past your hour, then it goes to the night
                </p>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={onSubmit}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 gap-7 sm:grid-cols-2"
              >
                <div className="sm:col-span-2">
                  <label htmlFor="r-name" className="mb-1 block font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cenere/50">
                    Name
                  </label>
                  <input id="r-name" name="name" type="text" required autoComplete="name" placeholder="Your name" className={FIELD} />
                </div>
                <div>
                  <label htmlFor="r-date" className="mb-1 block font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cenere/50">
                    Date
                  </label>
                  <input id="r-date" name="date" type="date" required className={FIELD} />
                </div>
                <div>
                  <label htmlFor="r-time" className="mb-1 block font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cenere/50">
                    Time
                  </label>
                  <input id="r-time" name="time" type="time" required min="18:00" max="23:00" className={FIELD} />
                </div>
                <div>
                  <label htmlFor="r-party" className="mb-1 block font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cenere/50">
                    Party
                  </label>
                  <select id="r-party" name="party" required defaultValue="2" className={`${FIELD} cursor-pointer`}>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n} className="bg-nero text-cenere">
                        {n} {n === 1 ? 'guest' : 'guests'}
                      </option>
                    ))}
                    <option value="7+" className="bg-nero text-cenere">
                      7 or more
                    </option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="inline-flex items-center gap-3 rounded-full bg-ember px-9 py-4 font-mono text-[0.68rem] font-bold uppercase tracking-[0.2em] text-nero transition-transform duration-300 ease-ember hover:scale-[1.04] disabled:cursor-wait motion-safe:animate-coal-pulse"
                  >
                    {status === 'sending' ? 'lighting…' : 'prenota'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-4 lg:col-start-9">
          <span className="mb-4 block font-mono text-[0.62rem] uppercase tracking-[0.22em] text-ember">
            Ore
          </span>
          <ul className="space-y-2.5">
            {SITE.hours.map((h) => (
              <li key={h.day} className="flex justify-between gap-4 border-b border-cenere/10 pb-2.5 font-body text-sm text-cenere/65">
                <span>{h.day}</span>
                <span className="text-cenere/40">{h.time}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 font-body text-sm text-cenere/50">{SITE.address}</p>
        </aside>
      </div>

      <div className="-mx-5 overflow-hidden border-t border-cenere/10 py-6 sm:-mx-10">
        <div className="marquee-track flex w-max whitespace-nowrap motion-reduce:animate-none">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="px-6 font-display text-[clamp(1.6rem,4vw,3.2rem)] font-light italic text-cenere/25"
            >
              {SITE.closing} —
            </span>
          ))}
        </div>
      </div>

      <p className="py-6 text-center font-mono text-[0.6rem] uppercase tracking-[0.22em] text-cenere/30">
        © {new Date().getFullYear()} {SITE.name} · Napoli
      </p>
    </section>
  );
}
