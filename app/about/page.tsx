import type { Metadata } from 'next';
import { AboutPageClient } from '@/components/AboutPageClient';

export const metadata: Metadata = {
  title: 'About | Kinar Aurasae',
  description: 'About Kinar Aurasae — Designer & Web Developer',
};

export default function AboutPage() {
  return <AboutPageClient />;
}
