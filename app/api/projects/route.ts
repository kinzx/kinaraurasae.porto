import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getServerSession, isSameOriginRequest } from '@/lib/auth';
import {
  getProjects,
  saveProjects,
  SIZE_PRESETS,
  slugifyProjectId,
  type ShowcaseProject,
} from '@/lib/projectsStore';

function parseProjectPayload(body: Record<string, unknown>, existingIds: Set<string>): ShowcaseProject | string {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const image = typeof body.image === 'string' ? body.image.trim() : '';

  if (!title || !image) {
    return 'Title and image are required';
  }

  const tags = Array.isArray(body.tags)
    ? body.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).map((t) => t.trim())
    : [];

  const x = typeof body.x === 'number' && Number.isFinite(body.x) ? body.x : 0;
  const y = typeof body.y === 'number' && Number.isFinite(body.y) ? body.y : 0;
  const z = typeof body.z === 'number' && Number.isFinite(body.z) ? Math.max(0, body.z) : 120;
  const sizeClass =
    typeof body.sizeClass === 'string' && body.sizeClass.trim().length > 0
      ? body.sizeClass.trim()
      : SIZE_PRESETS[0].value;

  let id = slugifyProjectId(title);
  if (existingIds.has(id)) {
    id = `${id}-${Date.now().toString(36)}`;
  }

  const primaryLabel =
    body.primaryLink && typeof (body.primaryLink as { label?: unknown }).label === 'string'
      ? (body.primaryLink as { label: string }).label.trim()
      : '';
  const primaryHref =
    body.primaryLink && typeof (body.primaryLink as { href?: unknown }).href === 'string'
      ? (body.primaryLink as { href: string }).href.trim()
      : '';

  const project: ShowcaseProject = {
    id,
    title,
    subtitle: subtitle || 'Visual Direction',
    description: description || title,
    image,
    tags: tags.length > 0 ? tags : ['Design'],
    x,
    y,
    z,
    sizeClass,
  };

  if (primaryLabel && primaryHref) {
    project.primaryLink = { label: primaryLabel, href: primaryHref };
  }

  return project;
}

export async function GET() {
  const projects = await getProjects();
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Cross-origin request rejected' }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const projects = await getProjects();
  const parsed = parseProjectPayload(body, new Set(projects.map((p) => p.id)));
  if (typeof parsed === 'string') {
    return NextResponse.json({ error: parsed }, { status: 400 });
  }

  const nextProjects = [parsed, ...projects];
  await saveProjects(nextProjects);
  revalidatePath('/projects');

  return NextResponse.json({ project: parsed, projects: nextProjects }, { status: 201 });
}
