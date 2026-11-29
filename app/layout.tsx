import type { Metadata } from 'next';
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { BulgeFilterProvider } from '@/components/BulgeFilterProvider';
import { PageTransitionProvider } from '@/components/PageTransitionProvider';
import { CustomCursor } from '@/components/CustomCursor';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700', '800'],
  variable: '--font-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'Kinar Aurasae | Portfolio',
  description: 'Swiss Editorial & Kinetic Studio Portfolio',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${instrumentSerif.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-full flex-col selection:bg-white/20 selection:text-white">
        <CustomCursor />
        <BulgeFilterProvider />
        <SmoothScrollProvider>
          <PageTransitionProvider>{children}</PageTransitionProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
