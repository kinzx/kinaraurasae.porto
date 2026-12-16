'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowUpRight, LogOut, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { SIZE_PRESETS, type ShowcaseProject } from '@/lib/projectsData';
import { TransitionLink } from '@/components/TransitionLink';
import { DropleftMenu } from '@/components/DropleftMenu';
import { SiteMicroFooter } from '@/components/SiteMicroFooter';

interface DashboardFormState {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  tags: string;
  x: string;
  y: string;
  z: string;
  sizeClass: string;
  primaryLabel: string;
  primaryHref: string;
}

const EMPTY_FORM: DashboardFormState = {
  title: '',
  subtitle: '',
  description: '',
  image: '',
  tags: 'Poster Design, Visual Direction',
  x: '0',
  y: '0',
  z: '120',
  sizeClass: SIZE_PRESETS[0].value,
  primaryLabel: '',
  primaryHref: '',
};

const isDynamicImage = (src: string) =>
  src.startsWith('/asset/projects/uploads/') || src.startsWith('http');

export function DashboardPageClient({
  initialProjects,
  username,
}: {
  initialProjects: ShowcaseProject[];
  username: string;
}) {
  const router = useRouter();
  const [projects, setProjects] = useState<ShowcaseProject[]>(initialProjects);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DashboardFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleEdit = (project: ShowcaseProject) => {
    setEditingId(project.id);
    setStatusMessage('');
    setErrorMessage('');
    setForm({
      title: project.title,
      subtitle: project.subtitle,
      description: project.description,
      image: project.image,
      tags: project.tags.join(', '),
      x: String(project.x),
      y: String(project.y),
      z: String(project.z),
      sizeClass: project.sizeClass,
      primaryLabel: project.primaryLink?.label ?? '',
      primaryHref: project.primaryLink?.href ?? '',
    });
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErrorMessage(data.error || 'Upload gambar gagal.');
        return;
      }
      setForm((prev) => ({ ...prev, image: data.url! }));
      setStatusMessage(`Gambar berhasil diunggah: ${data.url}`);
    } catch {
      setErrorMessage('Terjadi kesalahan jaringan saat upload.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage('');
    setErrorMessage('');

    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      x: Number(form.x) || 0,
      y: Number(form.y) || 0,
      z: Number(form.z) || 120,
      sizeClass: form.sizeClass,
      primaryLink:
        form.primaryLabel.trim() && form.primaryHref.trim()
          ? { label: form.primaryLabel.trim(), href: form.primaryHref.trim() }
          : undefined,
    };

    try {
      const endpoint = editingId ? `/api/projects/${editingId}` : '/api/projects';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { projects?: ShowcaseProject[]; error?: string };
      if (!res.ok || !data.projects) {
        setErrorMessage(data.error || 'Gagal menyimpan project.');
        return;
      }
      setProjects(data.projects);
      setStatusMessage(
        editingId ? `Project "${payload.title}" diperbarui.` : `Project "${payload.title}" ditambahkan.`,
      );
      resetForm();
      router.refresh();
    } catch {
      setErrorMessage('Terjadi kesalahan jaringan saat menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: ShowcaseProject) => {
    setErrorMessage('');
    setStatusMessage('');

    try {
      const res = await fetch(`/api/projects/${project.id}`, { method: 'DELETE' });
      const data = (await res.json()) as { projects?: ShowcaseProject[]; error?: string };
      if (!res.ok || !data.projects) {
        setErrorMessage(data.error || 'Gagal menghapus project.');
        return;
      }
      setProjects(data.projects);
      if (editingId === project.id) resetForm();
      setStatusMessage(`Project "${project.title}" dihapus.`);
      router.refresh();
    } catch {
      setErrorMessage('Terjadi kesalahan jaringan saat menghapus.');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <main
      style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
      className="relative min-h-screen w-full bg-[#0A0A0A] px-6 py-8 text-white sm:px-10"
    >
      <DropleftMenu />

      <div className="mx-auto max-w-[1320px]">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
          <div className="flex items-center gap-4">
            <TransitionLink href="/" transitionLabel="HOME" aria-label="Back to home">
              <Image
                src="/asset/about/logo-r.png"
                alt="Kinar logo"
                width={44}
                height={44}
                className="h-10 w-10 object-contain"
              />
            </TransitionLink>
            <div>
              <p className="text-[10px] font-bold tracking-[0.22em] text-[#D9381E] uppercase">
                PROJECT CMS {'//'} {username}
              </p>
              <h1 className="text-xl font-black tracking-tight uppercase sm:text-2xl">
                DASHBOARD POST PROJECT
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <TransitionLink
              href="/projects"
              transitionLabel="PROJECT"
              className="inline-flex items-center gap-1.5 border border-white/20 px-4 py-2 text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <span>VIEW /PROJECTS</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </TransitionLink>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-[#D9381E]/60 px-4 py-2 text-xs font-bold tracking-[0.14em] text-[#D9381E] uppercase transition-colors hover:bg-[#D9381E] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LOGOUT</span>
            </button>
          </div>
        </header>

        {/* Main 2-col layout: Post Form + Project List */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Form Create/Edit */}
          <section
            aria-label="Project editor form"
            className="border border-white/15 bg-[#111111] p-6 sm:p-8 lg:col-span-5"
          >
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-sm font-black tracking-[0.16em] uppercase">
                {editingId ? 'EDIT PROJECT POST' : 'TAMBAH PROJECT BARU'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-[11px] font-bold tracking-wider text-white/60 uppercase hover:text-white"
                >
                  BATAL
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="dash-title"
                  className="block text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase"
                >
                  JUDUL PROJECT *
                </label>
                <input
                  id="dash-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="POSTER BARU."
                  className="mt-1.5 w-full border-0 border-b border-white/25 bg-transparent px-0 py-2 text-sm text-white outline-none placeholder:text-white/25 focus:border-white"
                />
              </div>

              <div>
                <label
                  htmlFor="dash-subtitle"
                  className="block text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase"
                >
                  SUBTITLE
                </label>
                <input
                  id="dash-subtitle"
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder="Editorial Poster — Nov 2026"
                  className="mt-1.5 w-full border-0 border-b border-white/25 bg-transparent px-0 py-2 text-sm text-white outline-none placeholder:text-white/25 focus:border-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="dash-image"
                    className="block text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase"
                  >
                    IMAGE PATH / URL *
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border border-white/20 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white/85 uppercase transition-colors hover:border-[#D9381E] hover:text-white">
                    <Upload className="h-3 w-3" aria-hidden="true" />
                    <span>{uploading ? 'UPLOADING...' : 'UPLOAD FILE'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleUploadFile}
                      className="sr-only"
                    />
                  </label>
                </div>
                <input
                  id="dash-image"
                  type="text"
                  required
                  value={form.image}
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="/asset/projects/hydrant-where.png"
                  className="mt-1.5 w-full border-0 border-b border-white/25 bg-transparent px-0 py-2 text-sm text-white outline-none placeholder:text-white/25 focus:border-white"
                />
              </div>

              <div>
                <label
                  htmlFor="dash-desc"
                  className="block text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase"
                >
                  DESKRIPSI
                </label>
                <textarea
                  id="dash-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Ceritakan konsep visual atau teknisnya..."
                  className="mt-1.5 w-full resize-none border-0 border-b border-white/25 bg-transparent px-0 py-2 text-sm text-white outline-none placeholder:text-white/25 focus:border-white"
                />
              </div>

              <div>
                <label
                  htmlFor="dash-tags"
                  className="block text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase"
                >
                  TAGS (PISAHKAN DENGAN KOMA)
                </label>
                <input
                  id="dash-tags"
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                  className="mt-1.5 w-full border-0 border-b border-white/25 bg-transparent px-0 py-2 text-sm text-white outline-none focus:border-white"
                />
              </div>

              {/* 3D Canvas Coordinates */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="dash-x"
                    className="block text-[10px] font-bold tracking-wider text-white/55 uppercase"
                  >
                    POS X
                  </label>
                  <input
                    id="dash-x"
                    type="number"
                    value={form.x}
                    onChange={(e) => setForm((p) => ({ ...p, x: e.target.value }))}
                    className="mt-1 w-full border-0 border-b border-white/25 bg-transparent px-0 py-1.5 text-sm text-white outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="dash-y"
                    className="block text-[10px] font-bold tracking-wider text-white/55 uppercase"
                  >
                    POS Y
                  </label>
                  <input
                    id="dash-y"
                    type="number"
                    value={form.y}
                    onChange={(e) => setForm((p) => ({ ...p, y: e.target.value }))}
                    className="mt-1 w-full border-0 border-b border-white/25 bg-transparent px-0 py-1.5 text-sm text-white outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="dash-z"
                    className="block text-[10px] font-bold tracking-wider text-white/55 uppercase"
                  >
                    DEPTH Z
                  </label>
                  <input
                    id="dash-z"
                    type="number"
                    min={0}
                    value={form.z}
                    onChange={(e) => setForm((p) => ({ ...p, z: e.target.value }))}
                    className="mt-1 w-full border-0 border-b border-white/25 bg-transparent px-0 py-1.5 text-sm text-white outline-none focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="dash-size"
                  className="block text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase"
                >
                  UKURAN KARTU 3D
                </label>
                <select
                  id="dash-size"
                  value={form.sizeClass}
                  onChange={(e) => setForm((p) => ({ ...p, sizeClass: e.target.value }))}
                  className="mt-1.5 w-full border border-white/20 bg-[#0A0A0A] px-3 py-2 text-xs text-white outline-none focus:border-white"
                >
                  {SIZE_PRESETS.map((preset) => (
                    <option key={preset.label} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="dash-link-label"
                    className="block text-[10px] font-bold tracking-wider text-white/55 uppercase"
                  >
                    LINK LABEL (OPSIONAL)
                  </label>
                  <input
                    id="dash-link-label"
                    type="text"
                    value={form.primaryLabel}
                    onChange={(e) => setForm((p) => ({ ...p, primaryLabel: e.target.value }))}
                    placeholder="Figma / GitHub"
                    className="mt-1 w-full border-0 border-b border-white/25 bg-transparent px-0 py-1.5 text-sm text-white outline-none placeholder:text-white/25 focus:border-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="dash-link-href"
                    className="block text-[10px] font-bold tracking-wider text-white/55 uppercase"
                  >
                    LINK URL
                  </label>
                  <input
                    id="dash-link-href"
                    type="url"
                    value={form.primaryHref}
                    onChange={(e) => setForm((p) => ({ ...p, primaryHref: e.target.value }))}
                    placeholder="https://..."
                    className="mt-1 w-full border-0 border-b border-white/25 bg-transparent px-0 py-1.5 text-sm text-white outline-none placeholder:text-white/25 focus:border-white"
                  />
                </div>
              </div>

              {errorMessage && (
                <p role="alert" className="border-l-2 border-[#D9381E] pl-3 text-xs text-[#D9381E]">
                  {errorMessage}
                </p>
              )}
              {statusMessage && (
                <p role="status" className="border-l-2 border-[#22C55E] pl-3 text-xs text-[#22C55E]">
                  {statusMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 bg-white px-6 py-3 text-xs font-bold tracking-[0.16em] text-black uppercase transition-colors hover:bg-[#D9381E] hover:text-white disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {saving
                    ? 'MENYIMPAN...'
                    : editingId
                      ? 'UPDATE PROJECT'
                      : 'PUBLISH KE /PROJECTS'}
                </span>
              </button>
            </form>
          </section>

          {/* Right: Existing Projects List */}
          <section aria-label="Published projects list" className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3">
              <h2 className="text-sm font-black tracking-[0.16em] uppercase">
                DAFTAR PROJECT ({projects.length})
              </h2>
              <span className="text-[11px] font-bold tracking-[0.14em] text-white/45 uppercase">
                LIVE ON /PROJECTS
              </span>
            </div>

            <div className="divide-y divide-white/10 border border-white/15 bg-[#111111]">
              {projects.map((project, idx) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-white/[0.03]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="w-6 shrink-0 text-xs font-bold text-[#D9381E]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden border border-white/15 bg-black">
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        unoptimized={isDynamicImage(project.image)}
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold tracking-wide text-white uppercase">
                        {project.title}
                      </p>
                      <p className="truncate text-xs text-white/55">{project.subtitle}</p>
                      <p className="mt-0.5 text-[10px] tracking-wider text-white/35 uppercase">
                        X:{project.x} &middot; Y:{project.y} &middot; Z:{project.z}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(project)}
                      aria-label={`Edit ${project.title}`}
                      className="inline-flex items-center gap-1 border border-white/20 px-3 py-1.5 text-[11px] font-bold tracking-wider text-white/85 uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      <span>EDIT</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(project)}
                      aria-label={`Delete ${project.title}`}
                      className="inline-flex items-center gap-1 border border-[#D9381E]/50 px-3 py-1.5 text-[11px] font-bold tracking-wider text-[#D9381E] uppercase transition-colors hover:bg-[#D9381E] hover:text-white"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>HAPUS</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <footer className="mt-16 border-t border-white/10 pt-6 pr-24 sm:pr-28">
          <SiteMicroFooter variant="dark" />
        </footer>
      </div>
    </main>
  );
}
