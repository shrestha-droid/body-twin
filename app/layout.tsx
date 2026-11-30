import type { Metadata, Viewport } from 'next';
import { Figtree, Fraunces, IBM_Plex_Mono, Noto_Sans_Devanagari } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-display',
});

const figtree = Figtree({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-ui',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-mono',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  display: 'swap',
  variable: '--font-hi',
});

export const metadata: Metadata = {
  title: 'Body Twin — understand your lab report',
  description:
    'Upload a blood test report and see it on a 3D body, explained in plain English or Hindi. Not a diagnosis.',
};

export const viewport: Viewport = {
  themeColor: '#070B10',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${figtree.variable} ${ibmPlexMono.variable} ${notoDevanagari.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
