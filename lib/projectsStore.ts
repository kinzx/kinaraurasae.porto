import fs from 'node:fs/promises';
import path from 'node:path';
import { INITIAL_PROJECTS, SIZE_PRESETS, type ShowcaseProject } from '@/lib/projectsData';

export { INITIAL_PROJECTS, SIZE_PRESETS, type ShowcaseProject };

const DATA_FILE = path.join(process.cwd(), 'data', 'projects.json');

export async function getProjects(): Promise<ShowcaseProject[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed as ShowcaseProject[];
    }
    return INITIAL_PROJECTS;
  } catch {
    return INITIAL_PROJECTS;
  }
}

export async function saveProjects(projects: ShowcaseProject[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(projects, null, 2), 'utf8');
}

export function slugifyProjectId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return base || `project-${Date.now()}`;
}
