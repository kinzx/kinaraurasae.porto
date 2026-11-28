'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Disc3, SkipForward, X } from 'lucide-react';
import { BulgeContainer } from '@/components/BulgeContainer';
import { TransitionLink } from '@/components/TransitionLink';
import { CommandPalette } from '@/components/CommandPalette';
import { scrambleElementText } from '@/lib/scrambleText';

interface CuratedProject {
  id: string;
  index: string;
  title: string;
  code: string;
  category: string;
  year: string;
  description: string;
  image?: string;
  href: string;
  external?: boolean;
  frameHeight: 'tall' | 'wide' | 'medium' | 'short';
}

interface GitHubRepo {
  id: number;
  name: string;
  fork: boolean;
  language: string | null;
  description: string | null;
  updated_at: string;
  html_url: string;
}

interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
}

const FALLBACK_TRACKS: AudioTrack[] = [
  {
    id: 'ytm-1',
    title: 'Nujabes — Feather',
    artist: 'Nujabes ft. Cise Starr & Akin',
    url: 'https://music.youtube.com/search?q=Nujabes+Feather',
  },
  {
    id: 'ytm-2',
    title: 'Midnight Pretenders',
    artist: 'Tomoko Aran',
    url: 'https://music.youtube.com/search?q=Tomoko+Aran+Midnight+Pretenders',
  },
  {
    id: 'ytm-3',
    title: 'Plastic Love',
    artist: 'Mariya Takeuchi',
    url: 'https://music.youtube.com/search?q=Mariya+Takeuchi+Plastic+Love',
  },
];

const FRAME_CYCLE: CuratedProject['frameHeight'][] = ['tall', 'wide', 'medium', 'short'];

function SwissGridArtwork({ seed }: { seed: string }) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const cols = 4;
  const rows = 4;
  const cells = Array.from({ length: cols * rows }, (_, idx) => {
    const bit = (hash >> (idx % 24)) & 1;
    const isAccent = idx === hash % (cols * rows);
    return { idx, filled: bit === 1, isAccent };
  });

  return (
    <div
      aria-hidden="true"
      className="grid h-full w-full grid-cols-4 grid-rows-4 bg-[#E7E5DF]"
    >
      {cells.map((cell) => (
        <div
          key={cell.idx}
          className={`border-r border-b border-[rgba(17,17,17,0.14)] ${
            cell.isAccent
              ? 'bg-[#D9381E]'
              : cell.filled
                ? 'bg-[#111111]'
                : 'bg-[#F1F0EC]'
          }`}
        />
      ))}
    </div>
  );
}

function ProjectFrameMedia({ item }: { item: CuratedProject }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!item.image || imgFailed) {
    return <SwissGridArtwork seed={item.title} />;
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={item.image}
      alt={item.title}
      onError={() => setImgFailed(true)}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
    />
  );
}

const curatedProjects: CuratedProject[] = [
  {
    id: 'kinar',
    index: '01',
    title: 'KINAR',
    code: 'KNR-01 / ARCHIVE',
    category: 'Creative Engineering',
    year: '2026',
    description:
      'Designer sekaligus Web Developer yang merancang antarmuka editorial tajam, motion kinetik halus, dan infrastruktur deployment yang stabil.',
    image: '/kinar-profile.jpg',
    href: '/about',
    frameHeight: 'tall',
  },
  {
    id: 'sigma',
    index: '02',
    title: 'SIGMA',
    code: 'lab-sigma.web.id',
    category: 'Infrastructure & Bot',
    year: '2026',
    description:
      'Ekosistem layanan produksi & Sakoo Finance Assistant berbasis FastAPI, Celery, WAHA, PostgreSQL, Redis, dan Docker Compose.',
    image: '/asset/image 148.png',
    href: 'https://sakoo.lab-sigma.web.id/',
    external: true,
    frameHeight: 'wide',
  },
  {
    id: 'cipher',
    index: '03',
    title: 'CIPHER',
    code: 'Kriptografi-Python',
    category: 'Security & Tooling',
    year: '2025',
    description:
      'Eksplorasi algoritma kriptografi klasik hingga modern, utilitas CTF, dan otomasi analisis keamanan berbasis Python & Linux.',
    image: '/asset/image 147.png',
    href: 'https://github.com/kinzx',
    external: true,
    frameHeight: 'medium',
  },
  {
    id: 'thermal',
    index: '04',
    title: 'THERMAL',
    code: 'UNITRADE — ODOO 17',
    category: 'Marketplace C2C',
    year: '2025',
    description:
      'Platform marketplace C2C untuk mahasiswa Yogyakarta dengan verifikasi KTM, wishlist, real-time chat, dan alur transaksi terintegrasi.',
    image: '/asset/Rectangle 73.png',
    href: '/projects',
    frameHeight: 'short',
  },
  {
    id: 'artifact',
    index: '05',
    title: 'ARTIFACT',
    code: "DON'T BLINK / ART",
    category: 'Visual Direction',
    year: '2026',
    description:
      'Kurasi poster editorial, kolase patung klasik, dan studi tipografi kontras tinggi untuk identitas visual dan web eksperimental.',
    image: '/asset/projects/dont-blink.png',
    href: '/projects',
    frameHeight: 'tall',
  },
];

const FRAME_HEIGHT_CLASS: Record<CuratedProject['frameHeight'], string> = {
  tall: 'h-[40vh] sm:h-[52vh] w-[230px] sm:w-[300px]',
  wide: 'h-[36vh] sm:h-[46vh] w-[280px] sm:w-[390px]',
  medium: 'h-[34vh] sm:h-[42vh] w-[240px] sm:w-[320px]',
  short: 'h-[28vh] sm:h-[34vh] w-[220px] sm:w-[290px]',
};

const NAV_DIRECTORY = [
  { label: 'INDEX', href: '/', tag: '01' },
  { label: 'LAB-SIGMA', href: 'https://sakoo.lab-sigma.web.id/', tag: '02', external: true },
  { label: 'SECURITY', href: '/projects', tag: '03' },
  { label: 'ABOUT', href: '/about', tag: '04' },
  { label: 'CONTACT', href: '/contact', tag: '05' },
];

export function HomeEditorialClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const heroMetaRef = useRef<HTMLDivElement>(null);

  const curtainAccentRef = useRef<HTMLDivElement>(null);
  const curtainPrimaryRef = useRef<HTMLDivElement>(null);
  const overlayContentRef = useRef<HTMLDivElement>(null);

  const galleryHoveredRef = useRef(false);
  const speedRef = useRef(0.75);
  const offsetXRef = useRef(0);

  const [projects, setProjects] = useState<CuratedProject[]>(curatedProjects);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const [tracks, setTracks] = useState<AudioTrack[]>(FALLBACK_TRACKS);
  const [trackIndex, setTrackIndex] = useState(0);

  const activeProject = projects[activeIndex] ?? projects[0];
  const activeTrack = tracks[trackIndex] ?? tracks[0];

  // Fetch public non-fork repositories from GitHub API (kinzx)
  useEffect(() => {
    const controller = new AbortController();

    fetch('https://api.github.com/users/kinzx/repos?sort=updated&per_page=6', {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<GitHubRepo[]>) : null))
      .then((repos) => {
        if (!Array.isArray(repos)) return;
        const nonForks = repos.filter((r) => !r.fork).slice(0, 6);
        if (nonForks.length === 0) return;

        const mapped: CuratedProject[] = nonForks.map((repo, idx) => ({
          id: `gh-${repo.id}`,
          index: String(idx + 1).padStart(2, '0'),
          title: repo.name.toUpperCase(),
          code: repo.language || 'REPOSITORY',
          category: repo.language || 'Open Source',
          year: new Date(repo.updated_at).getFullYear().toString(),
          description:
            repo.description ||
            `Public repository ${repo.name} maintained by kinzx on GitHub.`,
          image: `https://raw.githubusercontent.com/kinzx/${encodeURIComponent(repo.name)}/main/preview.png`,
          href: repo.html_url,
          external: true,
          frameHeight: FRAME_CYCLE[idx % FRAME_CYCLE.length],
        }));

        setProjects(mapped);
        setActiveIndex(0);
      })
      .catch(() => {
        // Keep curated fallback silently on network/rate-limit errors
      });

    return () => controller.abort();
  }, []);

  // Fetch YouTube Music public playlist if env vars are provided
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
    const playlistId = process.env.NEXT_PUBLIC_YTMUSIC_PLAYLIST_ID;
    if (!apiKey || !playlistId) return;

    const controller = new AbortController();
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=10&playlistId=${encodeURIComponent(
      playlistId,
    )}&key=${encodeURIComponent(apiKey)}`;

    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const items = data?.items;
        if (!Array.isArray(items) || items.length === 0) return;
        const parsed: AudioTrack[] = items
          .map((item: { snippet?: { title?: string; videoOwnerChannelTitle?: string; resourceId?: { videoId?: string } } }, i: number) => {
            const snippet = item?.snippet;
            const videoId = snippet?.resourceId?.videoId;
            if (!snippet?.title || !videoId) return null;
            return {
              id: `ytm-${videoId}-${i}`,
              title: snippet.title,
              artist: (snippet.videoOwnerChannelTitle || 'YouTube Music').replace(/ - Topic$/, ''),
              url: `https://music.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
            };
          })
          .filter((t: AudioTrack | null): t is AudioTrack => t !== null);

        if (parsed.length > 0) {
          setTracks(parsed);
          setTrackIndex(0);
        }
      })
      .catch(() => {
        // Keep static fallback tracks
      });

    return () => controller.abort();
  }, []);

  // Infinite staggered kinetic gallery strip synced to gsap.ticker + LERP deceleration
  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (
      !root ||
      !track ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const onTick = () => {
      const targetSpeed = galleryHoveredRef.current ? 0.12 : 0.85;
      speedRef.current += (targetSpeed - speedRef.current) * 0.08;
      offsetXRef.current -= speedRef.current;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0 && Math.abs(offsetXRef.current) >= halfWidth) {
        offsetXRef.current += halfWidth;
      }

      gsap.set(track, { x: offsetXRef.current });
    };

    gsap.ticker.add(onTick);

    const ctx = gsap.context(() => {
      gsap.from('.works-row', {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#selected-works',
          start: 'top 80%',
          once: true,
        },
      });
    }, root);

    return () => {
      gsap.ticker.remove(onTick);
      ctx.revert();
    };
  }, []);

  // Auto-cycle every 5.5s when not hovered
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!galleryHoveredRef.current && !menuOpen) {
        setActiveIndex((prev) => (prev + 1) % projects.length);
      }
    }, 5500);
    return () => window.clearInterval(timer);
  }, [menuOpen, projects.length]);

  // Masked slide-up transition whenever activeIndex changes
  useEffect(() => {
    const titleEl = heroTitleRef.current;
    const metaEl = heroMetaRef.current;
    if (
      !titleEl ||
      !metaEl ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    gsap.fromTo(
      titleEl,
      { yPercent: 105, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.65, ease: 'power4.out', overwrite: 'auto' },
    );
    gsap.fromTo(
      metaEl,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', overwrite: 'auto' },
    );
  }, [activeIndex]);

  // Fullscreen curtain overlay open/close timeline
  const openMenuOverlay = () => {
    setMenuOpen(true);
    const accent = curtainAccentRef.current;
    const primary = curtainPrimaryRef.current;
    const content = overlayContentRef.current;
    if (!accent || !primary || !content) return;

    const tl = gsap.timeline();
    gsap.set([accent, primary], { yPercent: 100 });
    gsap.set(content, { autoAlpha: 0 });
    tl.to(accent, { yPercent: 0, duration: 0.6, ease: 'power4.inOut' }, 0)
      .to(primary, { yPercent: 0, duration: 0.65, ease: 'power4.inOut' }, 0.08)
      .to(content, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, 0.4)
      .fromTo(
        content.querySelectorAll('.dir-item'),
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out' },
        0.42,
      );
  };

  const closeMenuOverlay = () => {
    const accent = curtainAccentRef.current;
    const primary = curtainPrimaryRef.current;
    const content = overlayContentRef.current;
    if (!accent || !primary || !content) {
      setMenuOpen(false);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => setMenuOpen(false),
    });
    tl.to(content, { autoAlpha: 0, duration: 0.2, ease: 'power2.in' })
      .to(primary, { yPercent: -100, duration: 0.55, ease: 'power4.inOut' }, 0.1)
      .to(accent, { yPercent: -100, duration: 0.55, ease: 'power4.inOut' }, 0.18);
  };

  const stripItems = [...projects, ...projects];

  return (
    <div
      ref={rootRef}
      className="min-h-screen w-full overflow-x-hidden bg-[#F1F0EC] text-[#111111]"
      style={{ fontFamily: 'var(--font-jakarta), Arial, sans-serif' }}
    >
      <CommandPalette />
      {/* 1. Top Minimal Bar */}
      <header className="flex w-full items-center justify-between border-b border-[rgba(17,17,17,0.14)] px-6 py-4 sm:px-10">
        <TransitionLink
          href="/"
          className="inline-flex items-center transition-transform hover:scale-105"
          aria-label="Kinar Aurasae Home"
        >
          <Image
            src="/asset/about/logo-r.png"
            alt="Kinar Aurasae Logo-r"
            width={40}
            height={40}
            className="h-9 w-9 object-contain sm:h-10 sm:w-10"
            priority
          />
        </TransitionLink>

        <div
          className="inline-flex items-center gap-2.5 border border-[rgba(17,17,17,0.14)] bg-[#F1F0EC] px-3.5 py-1.5 text-[11px] tracking-[0.16em] text-[#5E5D58] uppercase"
          style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
        >
          <span className="h-2 w-2 rounded-full bg-[#D9381E]" aria-hidden="true" />
          <span>YOGYAKARTA — AVAILABLE FOR COLLAB</span>
        </div>
      </header>

      {/* 2. Hero: Infinite Staggered Kinetic Gallery Strip + Dynamic Curatorial Sync */}
      <section aria-label="Curatorial hero" className="flex min-h-[calc(100vh-65px)] flex-col justify-between">
        {/* Infinite horizontal strip */}
        <div
          onMouseEnter={() => {
            galleryHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            galleryHoveredRef.current = false;
          }}
          className="w-full overflow-hidden border-b border-[rgba(17,17,17,0.14)] py-6"
        >
          <div ref={trackRef} className="flex w-max items-end">
            {stripItems.map((item, idx) => {
              const realIdx = idx % projects.length;
              const isActive = realIdx === activeIndex;
              return (
                <BulgeContainer
                  key={`${item.id}-${idx}`}
                  className="shrink-0 border-r border-[rgba(17,17,17,0.14)]"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(realIdx)}
                    aria-label={`Select project ${item.title}`}
                    className={`group relative flex flex-col justify-between overflow-hidden bg-[#E7E5DF] text-left transition-colors ${FRAME_HEIGHT_CLASS[item.frameHeight]} ${
                      isActive ? 'ring-1 ring-[#111111] ring-inset' : ''
                    }`}
                  >
                    <ProjectFrameMedia item={item} />
                    <div
                      className="relative z-10 flex w-full items-center justify-between border-b border-[rgba(17,17,17,0.14)] bg-[#F1F0EC]/90 px-3 py-1.5 text-[10px] tracking-[0.14em] text-[#111111] uppercase backdrop-blur-xs"
                      style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                    >
                      <span>{item.index}</span>
                      <span className="truncate pl-2">{item.code}</span>
                    </div>
                  </button>
                </BulgeContainer>
              );
            })}
          </div>
        </div>

        {/* 3. Dynamic Hero Typography & Curatorial Sync */}
        <div className="grid grid-cols-1 items-end gap-8 px-6 py-8 sm:px-10 lg:grid-cols-12 lg:py-10">
          {/* Bottom-left: Giant masked uppercase title */}
          <div className="overflow-hidden lg:col-span-7">
            <h1
              ref={heroTitleRef}
              className="text-[clamp(4.2rem,11.5vw,11rem)] leading-[0.88] font-extrabold tracking-[-0.045em] text-[#111111] uppercase"
            >
              {activeProject.title}
            </h1>
          </div>

          {/* Bottom-right: Metadata, curatorial description, CTA, and tactile black menu button */}
          <div className="flex items-end justify-between gap-6 lg:col-span-5">
            <div ref={heroMetaRef} className="max-w-md space-y-3">
              <div
                className="flex items-center gap-3 text-xs tracking-[0.14em] text-[#5E5D58] uppercase"
                style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
              >
                <span className="font-bold text-[#D9381E]">
                  {activeProject.index} / {String(projects.length).padStart(2, '0')}
                </span>
                <span>&mdash;</span>
                <span>{activeProject.code}</span>
              </div>

              <p className="text-sm leading-relaxed text-[#5E5D58] sm:text-[15px]">
                {activeProject.description}
              </p>

              {activeProject.external ? (
                <a
                  href={activeProject.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 border-b border-[#111111] pb-0.5 text-xs font-bold tracking-[0.12em] text-[#111111] uppercase transition-colors hover:border-[#D9381E] hover:text-[#D9381E]"
                  style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                >
                  <span>Explore Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <TransitionLink
                  href={activeProject.href}
                  transitionLabel={activeProject.title}
                  className="inline-flex items-center gap-1.5 border-b border-[#111111] pb-0.5 text-xs font-bold tracking-[0.12em] text-[#111111] uppercase transition-colors hover:border-[#D9381E] hover:text-[#D9381E]"
                  style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                >
                  <span>Explore Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </TransitionLink>
              )}
            </div>

            {/* Tactile black square menu button */}
            <button
              type="button"
              onClick={openMenuOverlay}
              aria-label="Open navigation directory"
              className="flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-2 bg-[#111111] transition-transform hover:scale-105 active:scale-95"
            >
              <span className="block h-[2px] w-6 bg-[#F1F0EC]" />
              <span className="block h-[2px] w-6 bg-[#F1F0EC]" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. Selected Works Index Section (Hairline table rows) */}
      <section
        id="selected-works"
        aria-label="Selected Works Index"
        className="w-full border-t border-[rgba(17,17,17,0.14)] px-6 py-20 sm:px-10 sm:py-28"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className="text-xs tracking-[0.2em] text-[#D9381E] uppercase"
              style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
            >
              Archive Index
            </p>
            <h2 className="mt-2 text-4xl font-extrabold tracking-[-0.04em] text-[#111111] uppercase sm:text-5xl">
              Selected Works
            </h2>
          </div>
          <p
            className="text-xs tracking-[0.14em] text-[#5E5D58] uppercase"
            style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
          >
            01 — {String(projects.length).padStart(2, '0')} / GITHUB + CURATED
          </p>
        </div>

        <div className="fluid-skew divide-y divide-[rgba(17,17,17,0.14)] border-t border-b border-[rgba(17,17,17,0.14)]">
          {projects.map((project) => {
            const rowContent = (
              <div className="works-row group flex flex-col justify-between gap-3 py-6 transition-colors hover:bg-[#111111]/[0.03] sm:flex-row sm:items-center sm:px-3">
                <div className="flex items-baseline gap-5 transition-transform duration-300 ease-out group-hover:translate-x-3">
                  <span
                    className="text-xs text-[#5E5D58] group-hover:text-[#D9381E]"
                    style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                  >
                    {project.index}
                  </span>
                  <span className="text-2xl font-extrabold tracking-[-0.03em] text-[#111111] uppercase sm:text-4xl">
                    {project.title}
                  </span>
                </div>

                <div
                  className="flex items-center gap-6 text-xs tracking-[0.12em] text-[#5E5D58] uppercase"
                  style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                >
                  <span>{project.category}</span>
                  <span>{project.year}</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-[#111111] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D9381E]"
                    aria-hidden="true"
                  />
                </div>
              </div>
            );

            return project.external ? (
              <a key={project.id} href={project.href} target="_blank" rel="noreferrer" className="block">
                {rowContent}
              </a>
            ) : (
              <TransitionLink
                key={project.id}
                href={project.href}
                transitionLabel={project.title}
                className="block"
              >
                {rowContent}
              </TransitionLink>
            );
          })}
        </div>
      </section>

      {/* 6. Editorial Audio Strip (YouTube Music Favorite Playlist Widget) */}
      <section
        aria-label="YouTube Music Editorial Audio Strip"
        className="w-full border-t border-[rgba(17,17,17,0.14)] bg-[#F1F0EC] px-6 py-5 sm:px-10"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-4">
            {/* Thin ink-black animated equalizer */}
            <div className="flex h-6 items-end gap-[3px]" aria-hidden="true">
              <span className="eq-bar h-3 w-[2px] bg-[#111111]" />
              <span className="eq-bar h-5 w-[2px] bg-[#111111]" />
              <span className="eq-bar h-2.5 w-[2px] bg-[#D9381E]" />
              <span className="eq-bar h-4 w-[2px] bg-[#111111]" />
            </div>

            <div className="min-w-0">
              <p
                className="flex items-center gap-2 text-[10px] tracking-[0.16em] text-[#5E5D58] uppercase"
                style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
              >
                <Disc3 className="h-3 w-3 text-[#D9381E]" aria-hidden="true" />
                <span>ON ROTATION — YOUTUBE MUSIC</span>
              </p>
              <p className="truncate text-sm font-bold text-[#111111]">
                {activeTrack.title}{' '}
                <span className="font-normal text-[#5E5D58]">&mdash; {activeTrack.artist}</span>
              </p>
            </div>
          </div>

          <div
            className="flex shrink-0 items-center gap-4 text-[11px] tracking-[0.14em] uppercase"
            style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
          >
            <button
              type="button"
              onClick={() => setTrackIndex((prev) => (prev + 1) % tracks.length)}
              className="inline-flex items-center gap-1.5 border border-[rgba(17,17,17,0.14)] px-3 py-1.5 text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F1F0EC]"
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Next Track</span>
            </button>

            <a
              href={activeTrack.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 border-b border-[#111111] pb-0.5 text-[#111111] transition-colors hover:border-[#D9381E] hover:text-[#D9381E]"
            >
              <span>Listen</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 4. Fullscreen Curtain & Character Scramble Navigation Overlay */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation directory"
          className="fixed inset-0 z-[9990] overflow-hidden"
        >
          <div ref={curtainAccentRef} className="absolute inset-0 bg-[#D9381E]" />
          <div ref={curtainPrimaryRef} className="absolute inset-0 bg-[#111111]" />

          <div
            ref={overlayContentRef}
            className="relative z-10 flex h-full w-full flex-col justify-between px-6 py-6 text-[#F1F0EC] sm:px-10 sm:py-8"
          >
            <div className="flex items-center justify-between">
              <Image
                src="/asset/about/logo-r.png"
                alt="Kinar Aurasae Logo-r"
                width={40}
                height={40}
                className="h-9 w-9 object-contain sm:h-10 sm:w-10"
              />
              <button
                type="button"
                onClick={closeMenuOverlay}
                aria-label="Close navigation directory"
                className="flex h-12 w-12 items-center justify-center border border-[#F1F0EC]/25 text-[#F1F0EC] transition-colors hover:bg-[#F1F0EC] hover:text-[#111111]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Full screen directory" className="my-auto flex flex-col gap-3">
              {NAV_DIRECTORY.map((item) => {
                const inner = (
                  <div className="dir-item group flex items-baseline gap-6 border-b border-[#F1F0EC]/15 py-3">
                    <span
                      className="text-xs text-[#D9381E]"
                      style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                    >
                      {item.tag}
                    </span>
                    <span
                      onMouseEnter={(e) => scrambleElementText(e.currentTarget, item.label)}
                      className="text-4xl font-extrabold tracking-[-0.04em] uppercase transition-colors group-hover:text-[#D9381E] sm:text-7xl"
                    >
                      {item.label}
                    </span>
                  </div>
                );

                return item.external ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={closeMenuOverlay}
                  >
                    {inner}
                  </a>
                ) : (
                  <TransitionLink
                    key={item.label}
                    href={item.href}
                    transitionLabel={item.label}
                    onClick={closeMenuOverlay}
                  >
                    {inner}
                  </TransitionLink>
                );
              })}
            </nav>

            <div
              className="flex flex-wrap items-center justify-between gap-4 text-[11px] tracking-[0.16em] text-[#F1F0EC]/60 uppercase"
              style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
            >
              <span>YOGYAKARTA — 7.7677° S, 110.3328° E</span>
              <span>&copy; 2026 KINAR AURASAE</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
