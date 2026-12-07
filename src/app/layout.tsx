import type { Metadata, Viewport } from 'next';
import { Anton, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';

const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-anton',
});

const jetbrainsMono = JetBrains_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-mono',
});

const spaceGrotesk = Space_Grotesk({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'VICE HACKS 2026 // THE HEIST',
  description: 'A 24-hour hackathon in Leonida. Build, break, fix, ship, pitch.',
  openGraph: {
    title: 'VICE HACKS 2026 // THE HEIST',
    description: 'A 24-hour hackathon in Leonida. Join the heist.',
    images: ['/img/hero.webp'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#12101A',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
