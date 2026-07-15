# Forno Nero

> *Nato dal fuoco.* — An artisan pizzeria website. Ancient craft meets modern darkness: Naples, eleven hundred degrees, obsidian stone and molten ember.

A cinematic, mobile-first experience for an artisan wood-fired pizzeria.

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** — design tokens in `tailwind.config.ts`
- **Framer Motion** — component transitions, the floating CTA, the preloader
- **GSAP + ScrollTrigger** — all scroll-driven animation (horizontal scroll, burn-in numerals, ember line)
- **Three.js** via **@react-three/fiber** — hero ember field + the GLSL film-grain overlay
- 2D canvas — the ember-particle cursor and the flour-dust system

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint     # eslint
npm run typecheck
```

## Design tokens

| Token | Hex | Role |
|---|---|---|
| `nero` | `#0A0807` | void black, page base |
| `carbone` | `#16110E` | charcoal surfaces |
| `cenere` | `#EDE6DC` | ash white, primary text |
| `sienna` | `#8C3B1B` | burnt sienna, char/dividers |
| `ember` | `#E85D04` | **the signal colour** — glow, ignition, CTAs |
| `brace` | `#5A1A09` | deep coal-red, flame shadow |
| `fiamma` / `fiamma.core` | `#FFB347` / `#FFE8C2` | white-hot highlights |

Type: **Cormorant Garamond** (display, weight nudged by scroll proximity via the `--heat` CSS var) + **Inter** (body), both self-hosted through `next/font`.

## Sections

0. **Preloader** — ember ignites the wordmark, flame-wipe reveal (`components/Preloader.tsx`)
1. **Hero** — split title, Three.js ember field, parallax fire (`components/sections/Hero.tsx`)
2. **Philosophy** — vertical→horizontal scroll across 3 principles, heat-swell numerals
3. **Menu** — dark cards; hover/focus traces an ember border and reveals the price
4. **Process** — vertical timeline, ember line fills on scroll, numerals burn in
5. **Atmosphere** — bento masonry grid with per-tile parallax
6. **Reservations** — minimal dark form, coal-pulse submit, "Your table is lit." success

A persistent **Book a Table** CTA appears past the hero and retreats once Reservations is in view.

## Imagery

Photography lives in `public/images/` and is rendered through `components/SiteImage.tsx`,
which lazy-loads each shot and falls back to a quiet ember-toned panel if a file is missing.
Image paths and alt text are defined alongside the copy in `lib/content.ts`.

## Accessibility & motion

`prefers-reduced-motion` is honored everywhere: particle systems unmount, the horizontal
scroll-jack and timeline collapse to plain vertical layouts with opacity fades, the grain
freezes, and a global CSS safety net (`app/globals.css`) zeroes any remaining animation.
The ember cursor only activates on fine pointers; menu prices stay visible on touch and for
screen readers. Focus rings are ember and visible throughout.

## Architecture notes

- `hooks/useGsapContext.ts` — wraps the reduced-motion gate + scoped `gsap.context` lifecycle (used by Philosophy & Process).
- `hooks/useReducedMotion.ts` — the single motion gate; defaults to reduced until known.
- `lib/motion.ts` — shared easings (`EMBER_EASE`, `ASH_EASE`) + reveal variants.
- `lib/content.ts` — all copy and image references in one place.
- WebGL contexts initialize client-side only (mounted gate) to stay SSR-safe.
