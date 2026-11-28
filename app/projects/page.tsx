import type { Metadata } from 'next';
import { ProjectsPageClient } from '@/components/ProjectsPageClient';

export const metadata: Metadata = {
  title: 'Projects | Kinar Aurasae',
  description: 'Projects showcase — Kinar Aurasae',
};

export default function ProjectsPage() {
  return <ProjectsPageClient />;
}
