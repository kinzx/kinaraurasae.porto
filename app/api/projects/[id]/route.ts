import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getServerSession, isSameOriginRequest } from '@/lib/auth';
import { getProjects, saveProjects, type ShowcaseProject } from '@/lib/projectsStore';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Cross-origin request rejected' }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const projects = await getProjects();
  const index = projects.findIndex((p) => p.id === id);
  if (index === -1) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  const current = projects[index];
  const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : current.title;
  const subtitle =
    typeof body.subtitle === 'string' && body.subtitle.trim() ? body.subtitle.trim() : current.subtitle;
  const description =
    typeof body.description === 'string' && body.description.trim()
      ? body.description.trim()
      : current.description;
  const image = typeof body.image === 'string' && body.image.trim() ? body.image.trim() : current.image;
  const tags = Array.isArray(body.tags)
    ? body.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).map((t) => t.trim())
    : current.tags;

  const updated: ShowcaseProject = {
    ...current,
    title,
    subtitle,
    description,
    image,
    tags: tags.length > 0 ? tags : current.tags,
    x: typeof body.x === 'number' && Number.isFinite(body.x) ? body.x : current.x,
    y: typeof body.y === 'number' && Number.isFinite(body.y) ? body.y : current.y,
    z: typeof body.z === 'number' && Number.isFinite(body.z) ? Math.max(0, body.z) : current.z,
    sizeClass:
      typeof body.sizeClass === 'string' && body.sizeClass.trim()
        ? body.sizeClass.trim()
        : current.sizeClass,
  };

  const nextProjects = [...projects];
  nextProjects[index] = updated;
  await saveProjects(nextProjects);
  revalidatePath('/projects');

  return NextResponse.json({ project: updated, projects: nextProjects });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Cross-origin request rejected' }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const projects = await getProjects();
  const nextProjects = projects.filter((p) => p.id !== id);
  if (nextProjects.length === projects.length) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  await saveProjects(nextProjects);
  revalidatePath('/projects');

  return NextResponse.json({ ok: true, projects: nextProjects });
}
