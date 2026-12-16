import type { Metadata } from 'next';
import { CubeWalkClient } from '@/components/CubeWalkClient';
import { getProjects } from '@/lib/projectsStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '3D Cube Room | Kinar Aurasae',
  description: 'Interactive 3D cube room prototype — Kinar Aurasae',
};

export default async function CubePage() {
  const projects = await getProjects();
  return <CubeWalkClient projects={projects} />;
}
