import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { DashboardPageClient } from '@/components/DashboardPageClient';
import { getServerSession } from '@/lib/auth';
import { getProjects } from '@/lib/projectsStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Dashboard | Kinar Aurasae',
  description: 'Manage project posts — Kinar Aurasae Portfolio',
};

export default async function DashboardPage() {
  const session = await getServerSession();
  if (!session) {
    redirect('/login');
  }

  const projects = await getProjects();
  return <DashboardPageClient initialProjects={projects} username={session} />;
}
