import type { Metadata } from 'next';
import { ContactPageClient } from '@/components/ContactPageClient';

export const metadata: Metadata = {
  title: 'Contact | Kinar Aurasae',
  description: 'Contact Kinar Aurasae — Designer & Web Developer',
};

export default function ContactPage() {
  return <ContactPageClient />;
}
