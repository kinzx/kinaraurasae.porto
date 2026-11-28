'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { PageLoadingOverlay } from '@/components/PageLoadingOverlay';
import { DropleftMenu } from '@/components/DropleftMenu';
import { BulgeContainer } from '@/components/BulgeContainer';
import { TransitionLink } from '@/components/TransitionLink';

interface ShowcaseProject {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  tags: string[];
  primaryLink?: { label: string; href: string };
  secondaryLink?: { label: string; href: string };
}

const showcaseProjects: ShowcaseProject[] = [
  {
    id: 'dont-blink',
    title: "DON'T BLINK.",
    subtitle: 'Editorial Poster & Visual Direction',
    description:
      'Eksplorasi tipografi ekspresif, kolase patung klasik, dan komposisi warna kontras tinggi (merah, hitam, putih) untuk identitas visual dan pengalaman web interaktif.',
    image: '/asset/projects/dont-blink.png',
    tags: ['Art Direction', 'Poster Design', 'FigCraft'],
  },
  {
    id: 'unitrade',
    title: 'UNITRADE',
    subtitle: 'Marketplace C2C Odoo 17',
    description:
      'UniTrade adalah marketplace C2C berbasis Odoo 17 untuk mahasiswa Yogyakarta. Platform ini membantu user terdaftar membeli produk, menyimpan wishlist, chat dengan seller, melakukan pembayaran, dan memberi review dengan verifikasi KTM.',
    image: '/asset/Rectangle 73.png',
    tags: ['Odoo 17', 'Python', 'PostgreSQL', 'Tailwind CSS'],
    primaryLink: {
      label: 'GitHub',
      href: 'https://github.com/Rezkydesyafa/sakoo-finance-bot',
    },
    secondaryLink: {
      label: 'Figma',
      href: 'https://www.figma.com/design/WFxsRLUF5BBclmR8oauhpK/Kelompok-1-Teh-Poci-A1?node-id=1-2&t=oVmCRM0H8uK4pSSJ-1',
    },
  },
  {
    id: 'teh-poci',
    title: 'TEH POCI',
    subtitle: 'Web UMKM & UI/UX Exploration',
    description:
      'Eksplorasi antarmuka digital modern untuk UMKM Teh Poci. Mengedepankan visual segar, katalog produk interaktif, dan kemudahan navigasi bagi pelanggan lokal.',
    image: '/asset/image 125.png',
    tags: ['UI/UX', 'Figma', 'Next.js', 'Tailwind CSS'],
    primaryLink: {
      label: 'Figma',
      href: 'https://www.figma.com/design/WFxsRLUF5BBclmR8oauhpK/Kelompok-1-Teh-Poci-A1?node-id=1-2&t=oVmCRM0H8uK4pSSJ-1',
    },
  },
  {
    id: 'sakoo',
    title: 'SAKOO BOT',
    subtitle: 'Personal Finance Assistant',
    description:
      'Personal finance assistant berbasis WhatsApp, Telegram, dan Web Dashboard. Terintegrasi dengan FastAPI, Celery, WAHA, PostgreSQL, Redis, dan Docker Compose.',
    image: '/asset/image 148.png',
    tags: ['FastAPI', 'Next.js', 'Docker', 'PostgreSQL'],
    primaryLink: {
      label: 'Live Demo',
      href: 'https://sakoo.lab-sigma.web.id/',
    },
    secondaryLink: {
      label: 'GitHub',
      href: 'https://github.com/Rezkydesyafa/sakoo-finance-bot',
    },
  },
  {
    id: 'qr-maker',
    title: 'QR-MAKER',
    subtitle: 'Instant QR Code Generator',
    description:
      'Aplikasi web praktis untuk membuat QR Code secara instan dengan tema dark mode elegan, clean, dan fokus pada kecepatan alur kerja developer.',
    image: '/asset/image 147.png',
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Docker'],
    primaryLink: {
      label: 'GitHub',
      href: 'https://github.com/kinzx/Qr-maker',
    },
  },
];

export function ProjectsPageClient() {
  const rootRef = useRef<HTMLElement>(null);
  const cursorBadgeRef = useRef<HTMLDivElement>(null);
  const lastWheelAtRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [detailOpen, setDetailOpen] = useState(false);

  const count = showcaseProjects.length;
  const activeProject = showcaseProjects[activeIndex];
  const prevProject = showcaseProjects[(activeIndex - 1 + count) % count];
  const nextProject = showcaseProjects[(activeIndex + 1) % count];

  const selectProject = (nextIdx: number, dir?: 1 | -1) => {
    const normalized = (nextIdx + count) % count;
    if (dir) {
      setDirection(dir);
    } else {
      setDirection(normalized >= activeIndex ? 1 : -1);
    }
    setActiveIndex(normalized);
  };

  useEffect(() => {
    const root = rootRef.current;
    if (
      !root ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from('.proj-thumb-tile', {
        y: -24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.045,
        ease: 'power3.out',
        delay: 0.15,
      });

      gsap.from('.proj-stage-wing', {
        scaleX: 0.85,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      });

      gsap.from('.proj-bottom-tab', {
        y: 16,
        opacity: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: 'power3.out',
      });
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailOpen) {
        setDetailOpen(false);
        return;
      }
      if (detailOpen) return;
      if (e.key === 'ArrowRight') {
        setDirection(1);
        setActiveIndex((prev) => (prev + 1) % count);
      } else if (e.key === 'ArrowLeft') {
        setDirection(-1);
        setActiveIndex((prev) => (prev - 1 + count) % count);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [count, detailOpen]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const badge = cursorBadgeRef.current;
    if (!badge) return;
    const rect = e.currentTarget.getBoundingClientRect();
    badge.style.opacity = '1';
    badge.style.transform = `translate3d(${e.clientX - rect.left - 44}px, ${e.clientY - rect.top - 18}px, 0) scale(1)`;
  };

  const handleStageMouseLeave = () => {
    const badge = cursorBadgeRef.current;
    if (!badge) return;
    badge.style.opacity = '0';
    badge.style.transform = 'translate3d(0, 0, 0) scale(0.85)';
  };

  const handleStageWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (detailOpen) return;
    const dominantDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(dominantDelta) < 18) return;

    const now = Date.now();
    if (now - lastWheelAtRef.current < 340) return;
    lastWheelAtRef.current = now;

    if (dominantDelta > 0) {
      selectProject(activeIndex + 1, 1);
    } else {
      selectProject(activeIndex - 1, -1);
    }
  };

  return (
    <main
      ref={rootRef}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden bg-[#050505] text-white"
    >
      <PageLoadingOverlay
        wordmarkSrc="/asset/projects/project-wordmark.svg"
        wordmarkAlt="PROJECT"
        japaneseLabel="お問い合わせ"
        ariaLabel="Loading Projects page"
      />
      <DropleftMenu />

      {/* Fixed Logo-r mark */}
      <TransitionLink
        href="/"
        transitionLabel="HOME"
        aria-label="Back to home"
        className="fixed top-5 left-[5.5vw] z-40 overflow-hidden shadow-lg transition-transform hover:scale-105"
      >
        <Image
          src="/asset/about/logo-r.png"
          alt="Kinar logo"
          width={52}
          height={52}
          className="h-10 w-10 object-contain sm:h-12 sm:w-12"
          priority
        />
      </TransitionLink>

      {/* Top thumbnail strip from project-r */}
      <div className="mx-auto flex w-full max-w-[1100px] items-center justify-center gap-3 px-6 pt-6 sm:gap-6">
        {Array.from({ length: 9 }).map((_, idx) => {
          const projectIdx = idx % count;
          const isSelected = projectIdx === activeIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                selectProject(projectIdx);
                setDetailOpen(false);
              }}
              aria-label={`Select ${showcaseProjects[projectIdx].title}`}
              className={`proj-thumb-tile relative h-10 w-10 shrink-0 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:scale-110 sm:h-14 sm:w-14 ${
                isSelected
                  ? 'scale-105 ring-2 ring-white'
                  : 'opacity-55 grayscale hover:opacity-100 hover:grayscale-0'
              }`}
            >
              <Image
                src={showcaseProjects[projectIdx].image}
                alt={showcaseProjects[projectIdx].title}
                fill
                sizes="56px"
                className="object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* Center showcase stage from project-r */}
      <section
        aria-label="Projects showcase"
        onWheel={handleStageWheel}
        className="my-auto flex w-full flex-col items-center px-6 py-10"
      >
        <p className="mb-8 font-sans text-xs tracking-wider text-white/75">
          {activeProject.subtitle}
        </p>

        <div className="relative flex w-full max-w-[1280px] items-center justify-center gap-3 sm:gap-5">
          {/* Far-left muted block + Prev trigger */}
          <button
            type="button"
            onClick={() => selectProject(activeIndex - 1, -1)}
            aria-label="Previous project"
            className="proj-stage-wing hidden items-center gap-4 text-xs text-white/75 transition-all hover:-translate-x-1 hover:text-white md:flex"
          >
            <span className="max-w-[72px] truncate">{prevProject.title}</span>
            <span className="h-36 w-14 bg-white transition-transform duration-300 hover:scale-y-105" />
          </button>

          {/* Left dark wing with prev project preview */}
          <button
            type="button"
            onClick={() => selectProject(activeIndex - 1, -1)}
            aria-label={`Select ${prevProject.title}`}
            className="proj-stage-wing group relative hidden h-52 w-32 shrink-0 overflow-hidden bg-[#1E1E1E] transition-all duration-300 hover:-translate-x-1 sm:block"
          >
            <AnimatePresence mode="popLayout">
              <motion.div
                key={prevProject.id}
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 0.4, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                <Image
                  src={prevProject.image}
                  alt={prevProject.title}
                  fill
                  sizes="128px"
                  className="object-cover grayscale transition-all duration-300 group-hover:scale-105 group-hover:grayscale-0"
                />
              </motion.div>
            </AnimatePresence>
          </button>

          {/* Center active project image — clicking opens Detail-Project-r */}
          <BulgeContainer className="shrink-0">
            <button
              type="button"
              onClick={() => setDetailOpen(true)}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              aria-label={`Open detail for ${activeProject.title}`}
              className="group relative block h-[220px] w-[min(82vw,520px)] overflow-hidden bg-black shadow-2xl ring-1 ring-white/15 sm:h-[310px]"
            >
              <AnimatePresence mode="popLayout" custom={direction}>
                <motion.div
                  key={activeProject.id}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 48, scale: 0.94 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: direction * -48, scale: 0.94 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={activeProject.image}
                    alt={activeProject.title}
                    fill
                    sizes="(max-width: 768px) 85vw, 520px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              {/* Floating AUGE-style cursor pill */}
              <div
                ref={cursorBadgeRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-20 rounded-full bg-white px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-widest text-black uppercase opacity-0 shadow-lg transition-[opacity,transform] duration-150 ease-out"
              >
                VIEW CASE
              </div>
            </button>
          </BulgeContainer>

          {/* Right dark wing with next project preview */}
          <button
            type="button"
            onClick={() => selectProject(activeIndex + 1, 1)}
            aria-label={`Select ${nextProject.title}`}
            className="proj-stage-wing group relative hidden h-52 w-32 shrink-0 overflow-hidden bg-[#1E1E1E] transition-all duration-300 hover:translate-x-1 sm:block"
          >
            <AnimatePresence mode="popLayout">
              <motion.div
                key={nextProject.id}
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 0.4, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                <Image
                  src={nextProject.image}
                  alt={nextProject.title}
                  fill
                  sizes="128px"
                  className="object-cover grayscale transition-all duration-300 group-hover:scale-105 group-hover:grayscale-0"
                />
              </motion.div>
            </AnimatePresence>
          </button>

          {/* Far-right white block + Next trigger */}
          <button
            type="button"
            onClick={() => selectProject(activeIndex + 1, 1)}
            aria-label="Next project"
            className="proj-stage-wing hidden items-center gap-4 text-xs text-white/75 transition-all hover:translate-x-1 hover:text-white md:flex"
          >
            <span className="h-36 w-14 bg-white transition-transform duration-300 hover:scale-y-105" />
            <span className="max-w-[72px] truncate">{nextProject.title}</span>
          </button>
        </div>

        {/* Project Name & subtitle below center image */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProject.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-center"
          >
            <h1 className="font-sans text-2xl font-black tracking-wide text-white uppercase sm:text-3xl">
              {activeProject.title}
            </h1>
            <p className="mt-1 font-sans text-xs text-white/75">
              Click image for details &middot; Scroll or arrow keys to switch
            </p>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Bottom project selector row from project-r */}
      <div className="mx-auto flex w-full max-w-[1000px] flex-wrap items-center justify-center gap-8 px-6 pb-8 sm:gap-16">
        {showcaseProjects.map((project, idx) => (
          <button
            key={project.id}
            type="button"
            onClick={() => selectProject(idx)}
            className={`proj-bottom-tab font-sans text-xs tracking-wider transition-all ${
              idx === activeIndex
                ? 'scale-105 font-bold text-white'
                : 'text-white/55 hover:-translate-y-0.5 hover:text-white'
            }`}
          >
            {project.title}
          </button>
        ))}
      </div>

      {/* Detail-Project-r overlay modal */}
      <AnimatePresence>
        {detailOpen && (
          <motion.div
            key="detail-project-r"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeProject.title} details`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#050505]/95 px-6 py-12 backdrop-blur-sm sm:px-12"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14"
            >
              {/* Left large poster/preview */}
              <BulgeContainer className="lg:col-span-5">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-black ring-1 ring-white/15">
                  <Image
                    src={activeProject.image}
                    alt={activeProject.title}
                    fill
                    sizes="(max-width: 1024px) 90vw, 480px"
                    className="object-cover"
                  />
                </div>
              </BulgeContainer>

              {/* Right details */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <h2 className="font-sans text-3xl font-black tracking-tight text-white uppercase sm:text-4xl">
                    {activeProject.title}
                  </h2>
                  <p className="mt-1 font-sans text-xs tracking-wider text-white/70">
                    {activeProject.subtitle}
                  </p>

                  <p className="mt-8 max-w-xl font-serif text-lg leading-[1.65] text-white/95 sm:text-xl">
                    {activeProject.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {activeProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-white/20 px-3 py-1 font-mono text-xs text-white/80"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom action buttons matching Detail-Project-r */}
                <div className="mt-12 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setDetailOpen(false)}
                    className="inline-flex h-11 items-center gap-2 bg-[#D9D9D9] px-6 font-sans text-xs font-semibold tracking-wider text-black uppercase transition-colors hover:bg-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>

                  {activeProject.primaryLink && (
                    <a
                      href={activeProject.primaryLink.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center gap-2 bg-[#D9D9D9] px-6 font-sans text-xs font-semibold tracking-wider text-black uppercase transition-colors hover:bg-white"
                    >
                      <span>{activeProject.primaryLink.label}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}

                  {activeProject.secondaryLink && (
                    <a
                      href={activeProject.secondaryLink.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center gap-2 bg-[#D9D9D9] px-6 font-sans text-xs font-semibold tracking-wider text-black uppercase transition-colors hover:bg-white"
                    >
                      <span>{activeProject.secondaryLink.label}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
