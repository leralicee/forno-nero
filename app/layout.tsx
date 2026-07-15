import type { Metadata, Viewport } from 'next';
import { cormorant, inter } from '@/lib/fonts';
import GrainOverlay from '@/components/GrainOverlay';
import EmberCursor from '@/components/EmberCursor';
import SmoothScroll from '@/components/SmoothScroll';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://fornonero.example'),
  title: 'Forno Nero — Nato dal fuoco',
  description:
    'An artisan pizzeria born of fire. Naples, eleven hundred degrees, obsidian stone and molten ember. Wheat, water, salt, time, and fire — nothing else has ever been needed.',
  keywords: [
    'pizzeria',
    'wood-fired pizza',
    'Naples',
    'artisan',
    'Forno Nero',
    'Neapolitan',
  ],
  openGraph: {
    title: 'Forno Nero — Nato dal fuoco',
    description:
      'An artisan pizzeria born of fire. Naples, eleven hundred degrees.',
    type: 'website',
    locale: 'en_GB',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0A0807',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="bg-nero font-body text-cenere antialiased">
        <SmoothScroll />
        {children}
        <EmberCursor />
        <GrainOverlay />
      </body>
    </html>
  );
}
