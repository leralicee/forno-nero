import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        nero: '#0A0807',
        carbone: '#16110E',
        cenere: '#EDE6DC',
        sienna: '#8C3B1B',
        ember: '#E85D04',
        brace: '#5A1A09',
        fiamma: {
          DEFAULT: '#FFB347',
          core: '#FFE8C2',
        },
      },
      fontFamily: {

        display: ['var(--font-cormorant)', 'Georgia', 'serif'],
        body: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      fontSize: {

        'display-xl': ['clamp(3.5rem, 12vw, 11rem)', { lineHeight: '0.92', letterSpacing: '-0.02em' }],
        'display-l': ['clamp(2.5rem, 7vw, 6rem)', { lineHeight: '0.98', letterSpacing: '-0.01em' }],
        'display-m': ['clamp(1.75rem, 4vw, 3rem)', { lineHeight: '1.05' }],
        'body-l': ['clamp(1.05rem, 1.6vw, 1.35rem)', { lineHeight: '1.7' }],
        micro: ['0.72rem', { lineHeight: '1.4', letterSpacing: '0.25em' }],
      },
      letterSpacing: {
        ember: '0.25em',
      },
      spacing: {

        section: 'clamp(6rem, 14vh, 12.5rem)',
      },
      zIndex: {
        base: '10',
        raised: '20',
        overlay: '30',
        nav: '40',
        cursor: '50',
        grain: '60',
      },
      transitionTimingFunction: {
        ember: 'cubic-bezier(0.16, 1, 0.3, 1)',
        ash: 'cubic-bezier(0.7, 0, 0.84, 0)',
      },
      boxShadow: {
        ember: '0 0 0 1px rgba(232,93,4,0.4), 0 0 24px -2px rgba(232,93,4,0.55), 0 0 60px -10px rgba(232,93,4,0.35)',
        'ember-soft': '0 0 40px -8px rgba(232,93,4,0.35)',
      },
      keyframes: {
        'coal-pulse': {
          '0%, 100%': {
            boxShadow: '0 0 0 0 rgba(232,93,4,0.5), 0 0 18px -2px rgba(232,93,4,0.45)',
            transform: 'scale(1)',
          },
          '50%': {
            boxShadow: '0 0 0 8px rgba(232,93,4,0), 0 0 34px 2px rgba(232,93,4,0.6)',
            transform: 'scale(1.015)',
          },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '42%': { opacity: '0.78' },
          '46%': { opacity: '1' },
          '78%': { opacity: '0.86' },
          '82%': { opacity: '1' },
        },
        'ash-fall': {
          '0%': { transform: 'translateY(-10%)', opacity: '0' },
          '12%': { opacity: '0.5' },
          '100%': { transform: 'translateY(110vh)', opacity: '0' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(1.5rem)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'coal-pulse': 'coal-pulse 2.4s cubic-bezier(0.4,0,0.6,1) infinite',
        flicker: 'flicker 6s linear infinite',
        'fade-up': 'fade-up 0.8s cubic-bezier(0.16,1,0.3,1) both',
      },
    },
  },
  plugins: [],
};

export default config;
