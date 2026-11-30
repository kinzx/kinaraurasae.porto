import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginPageClient } from '@/components/LoginPageClient';
import { getServerSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Login | Kinar Aurasae',
  description: 'Admin login — Kinar Aurasae Portfolio',
};

export default async function LoginPage() {
  const session = await getServerSession();
  if (session) {
    redirect('/dashboard');
  }
  return <LoginPageClient />;
}
