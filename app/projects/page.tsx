import type { Metadata } from 'next';
import { ProjectsPageClient } from '@/components/ProjectsPageClient';
import { getProjects } from '@/lib/projectsStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Projects | Kinar Aurasae',
  description: 'Projects showcase — Kinar Aurasae',
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  return <ProjectsPageClient initialProjects={projects} />;
}
