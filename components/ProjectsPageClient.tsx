'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ArrowLeft, ExternalLink, Minus, Plus, RotateCcw } from 'lucide-react';
import { PageLoadingOverlay } from '@/components/PageLoadingOverlay';
import { DropleftMenu } from '@/components/DropleftMenu';
import { BulgeContainer } from '@/components/BulgeContainer';
import { TransitionLink } from '@/components/TransitionLink';
import { SiteMicroFooter } from '@/components/SiteMicroFooter';
import { INITIAL_PROJECTS, type ShowcaseProject } from '@/lib/projectsData';

const PAN_BOUNDS = { x: 960, y: 620 };
const ZOOM_BOUNDS = { min: 0.5, max: 1.85 };
const LERP_FACTOR = 0.08;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const isDynamicImage = (src: string) => src.startsWith('/asset/projects/uploads/') || src.startsWith('http');

export function ProjectsPageClient({
  initialProjects = INITIAL_PROJECTS,
}: {
  initialProjects?: ShowcaseProject[];
}) {
  const showcaseProjects = useMemo(
    () => (initialProjects.length > 0 ? initialProjects : INITIAL_PROJECTS),
    [initialProjects],
  );
  const stageRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [zoomPercent, setZoomPercent] = useState(100);

  const isDraggingRef = useRef(false);
  const dragDistanceRef = useRef(0);
  const dragOriginRef = useRef({ clientX: 0, clientY: 0, panX: 0, panY: 0 });
  const targetRef = useRef({ panX: 0, panY: 0, tiltX: 0, tiltY: 0, zoom: 1 });
  const currentRef = useRef({ panX: 0, panY: 0, tiltX: 0, tiltY: 0, zoom: 1 });

  const activeProject = showcaseProjects[activeIndex];
  const hudProject = hoveredIndex !== null ? showcaseProjects[hoveredIndex] : activeProject;
  const hudNumber = String((hoveredIndex ?? activeIndex) + 1).padStart(2, '0');

  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;

    const ctx = gsap.context(() => {
      showcaseProjects.forEach((project, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;
        gsap.set(el, { z: project.z });
      });

      gsap.from('.spatial-card', {
        opacity: 0,
        duration: 0.75,
        stagger: 0.04,
        ease: 'power3.out',
      });
    }, world);

    const tick = () => {
      const target = targetRef.current;
      const cur = currentRef.current;

      cur.panX += (target.panX - cur.panX) * LERP_FACTOR;
      cur.panY += (target.panY - cur.panY) * LERP_FACTOR;
      cur.tiltX += (target.tiltX - cur.tiltX) * LERP_FACTOR;
      cur.tiltY += (target.tiltY - cur.tiltY) * LERP_FACTOR;
      cur.zoom += (target.zoom - cur.zoom) * LERP_FACTOR;

      world.style.transform = `translate3d(${cur.panX.toFixed(2)}px, ${cur.panY.toFixed(2)}px, 0) scale(${cur.zoom.toFixed(3)}) rotateX(${cur.tiltX.toFixed(2)}deg) rotateY(${cur.tiltY.toFixed(2)}deg)`;
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
    };
  }, [showcaseProjects]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const normX = e.clientX / w - 0.5;
      const normY = e.clientY / h - 0.5;

      // Subtle camera parallax tilt (±8deg X, ±10deg Y)
      targetRef.current.tiltX = -normY * 16;
      targetRef.current.tiltY = normX * 20;

      if (!isDraggingRef.current) return;

      const dx = e.clientX - dragOriginRef.current.clientX;
      const dy = e.clientY - dragOriginRef.current.clientY;
      dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.hypot(dx, dy));

      targetRef.current.panX = clamp(
        dragOriginRef.current.panX + dx,
        -PAN_BOUNDS.x,
        PAN_BOUNDS.x,
      );
      targetRef.current.panY = clamp(
        dragOriginRef.current.panY + dy,
        -PAN_BOUNDS.y,
        PAN_BOUNDS.y,
      );
    };

    const handlePointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDragging(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailOpen) {
        setDetailOpen(false);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [detailOpen]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (detailOpen || e.button !== 0) return;
    isDraggingRef.current = true;
    dragDistanceRef.current = 0;
    dragOriginRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: targetRef.current.panX,
      panY: targetRef.current.panY,
    };
    setIsDragging(true);
  };

  const applyZoom = (nextZoom: number) => {
    const clamped = clamp(nextZoom, ZOOM_BOUNDS.min, ZOOM_BOUNDS.max);
    targetRef.current.zoom = clamped;
    setZoomPercent(Math.round(clamped * 100));
  };

  const handleStageWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (detailOpen) return;
    if (e.ctrlKey || e.metaKey) {
      applyZoom(targetRef.current.zoom - e.deltaY * 0.002);
      return;
    }
    targetRef.current.panX = clamp(
      targetRef.current.panX - e.deltaX * 0.6,
      -PAN_BOUNDS.x,
      PAN_BOUNDS.x,
    );
    targetRef.current.panY = clamp(
      targetRef.current.panY - e.deltaY * 0.6,
      -PAN_BOUNDS.y,
      PAN_BOUNDS.y,
    );
  };

  const handleCardEnter = (idx: number, baseZ: number) => {
    setHoveredIndex(idx);
    const el = cardRefs.current[idx];
    if (!el) return;
    gsap.to(el, {
      z: baseZ + 40,
      duration: 0.4,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleCardLeave = (idx: number, baseZ: number) => {
    setHoveredIndex((prev) => (prev === idx ? null : prev));
    const el = cardRefs.current[idx];
    if (!el) return;
    gsap.to(el, {
      z: baseZ,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleCardClick = (idx: number) => {
    if (dragDistanceRef.current >= 10) return;
    setActiveIndex(idx);
    setDetailOpen(true);
  };

  const handleResetView = () => {
    targetRef.current.panX = 0;
    targetRef.current.panY = 0;
    applyZoom(1);
  };

  return (
    <main
      ref={stageRef}
      onPointerDown={handleStagePointerDown}
      onWheel={handleStageWheel}
      aria-label="Projects spatial canvas"
      style={{ perspective: '1200px', touchAction: 'none', fontFamily: 'Arial, Helvetica, sans-serif' }}
      className={`spatial-stage relative h-screen w-full overflow-hidden bg-[#0A0A0A] text-white select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <PageLoadingOverlay
        wordmarkSrc="/asset/projects/project-wordmark.svg"
        wordmarkAlt="PROJECT"
        japaneseLabel="お問い合わせ"
        ariaLabel="Loading Projects page"
      />
      <DropleftMenu />

      {/* Architectural Swiss Editorial background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '96px 96px',
        }}
      />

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

      {/* Top center Swiss editorial HUD */}
      <div className="pointer-events-none fixed top-6 left-1/2 z-30 -translate-x-1/2 text-center">
        <p className="font-sans text-[10px] tracking-[0.26em] text-white/50 uppercase">
          SELECTED WORKS {'//'} 3D SPATIAL ARCHIVE
        </p>
      </div>

      {/* 3D Spatial World */}
      <div
        ref={worldRef}
        style={{ transformStyle: 'preserve-3d' }}
        className="spatial-world pointer-events-none relative z-10 flex h-full w-full items-center justify-center will-change-transform"
      >
        {showcaseProjects.map((project, idx) => {
          const indexLabel = `${String(idx + 1).padStart(2, '0')} // ${project.title}`;
          const isHovered = hoveredIndex === idx;

          return (
            <button
              key={project.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              type="button"
              onMouseEnter={() => handleCardEnter(idx, project.z)}
              onMouseLeave={() => handleCardLeave(idx, project.z)}
              onClick={() => handleCardClick(idx)}
              aria-label={`Open detail for ${project.title}`}
              style={{
                left: `calc(50% + ${project.x}px)`,
                top: `calc(50% + ${project.y}px)`,
                translate: '-50% -50%',
                transform: `translateZ(${project.z}px)`,
                transformStyle: 'preserve-3d',
              }}
              className={`spatial-card group pointer-events-auto absolute border bg-[#111111] text-left transition-[border-color,box-shadow] duration-300 ${project.sizeClass} ${
                isHovered
                  ? 'border-[#D9381E] shadow-[0_32px_80px_rgba(0,0,0,0.85)]'
                  : 'border-white/20 shadow-[0_18px_45px_rgba(0,0,0,0.6)] hover:border-white/60'
              }`}
            >
              <div className="relative h-full w-full overflow-hidden">
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  unoptimized={isDynamicImage(project.image)}
                  sizes="(max-width: 640px) 220px, 350px"
                  className="pointer-events-none object-cover transition-transform duration-500 group-hover:scale-105"
                  priority={idx < 4}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-40 transition-opacity duration-300 group-hover:opacity-85"
                />
              </div>

              {/* Monospace Swiss index strip — sharp on hover */}
              <div className="pointer-events-none absolute right-0 bottom-0 left-0 flex items-center justify-between border-t border-white/15 bg-[#0A0A0A]/90 px-3 py-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <span className="truncate font-sans text-[10px] font-medium tracking-[0.18em] text-white uppercase">
                  {indexLabel}
                </span>
                <span className="ml-2 shrink-0 font-sans text-[10px] text-[#D9381E]">↗</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Swiss Editorial HUD + Site Micro Footer */}
      <footer className="pointer-events-none fixed right-[5.5vw] bottom-5 left-[5.5vw] z-30 flex flex-col gap-3">
        <div className="flex items-end justify-between gap-4">
          <div className="max-w-xs border-l border-[#D9381E] pl-3">
            <p className="font-sans text-[10px] tracking-[0.2em] text-[#D9381E] uppercase">
              {hudNumber} {'//'} {hudProject.title}
            </p>
            <p className="mt-0.5 truncate font-sans text-xs text-white/65">
              {hudProject.subtitle}
            </p>
          </div>

          <div className="pointer-events-auto flex items-center gap-2 pr-20 sm:gap-3 sm:pr-24">
            <span className="hidden font-sans text-[10px] tracking-[0.18em] text-white/40 uppercase lg:inline">
              DRAG TO PAN &middot; CLICK CARD TO INSPECT
            </span>
            <div className="inline-flex items-center border border-white/20 bg-[#111111]/85 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => applyZoom(targetRef.current.zoom - 0.2)}
                aria-label="Zoom out"
                className="px-2.5 py-1.5 text-white/80 transition-colors hover:bg-white hover:text-black"
              >
                <Minus className="h-3 w-3" aria-hidden="true" />
              </button>
              <span className="min-w-[46px] border-x border-white/15 px-2 py-1.5 text-center font-sans text-[10px] font-bold tracking-wider text-white/85">
                {zoomPercent}%
              </span>
              <button
                type="button"
                onClick={() => applyZoom(targetRef.current.zoom + 0.2)}
                aria-label="Zoom in"
                className="px-2.5 py-1.5 text-white/80 transition-colors hover:bg-white hover:text-black"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-1.5 border border-white/20 bg-[#111111]/85 px-3 py-1.5 font-sans text-[10px] tracking-[0.18em] text-white/80 uppercase backdrop-blur-sm transition-colors hover:border-[#D9381E] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>RESET VIEW</span>
            </button>
          </div>
        </div>

        <SiteMicroFooter
          variant="dark"
          className="pointer-events-auto border-t border-white/10 pt-2.5 pr-20 sm:pr-24"
        />
      </footer>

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
            className="fixed inset-0 z-50 flex cursor-auto items-center justify-center overflow-y-auto bg-[#050505]/95 px-6 py-12 backdrop-blur-sm sm:px-12"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14"
            >
              {/* Left full-ratio poster/preview */}
              <BulgeContainer className="lg:col-span-6">
                <div className="relative flex w-full items-center justify-center overflow-hidden bg-black ring-1 ring-white/15">
                  <Image
                    src={activeProject.image}
                    alt={activeProject.title}
                    width={1600}
                    height={1600}
                    unoptimized={isDynamicImage(activeProject.image)}
                    sizes="(max-width: 1024px) 90vw, 600px"
                    className="h-auto max-h-[75vh] w-full object-contain"
                  />
                </div>
              </BulgeContainer>

              {/* Right details */}
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <h2 className="font-sans text-3xl font-black tracking-tight text-white uppercase sm:text-4xl">
                    {activeProject.title}
                  </h2>
                  <p className="mt-1 font-sans text-xs tracking-wider text-white/70">
                    {activeProject.subtitle}
                  </p>

                  <p className="mt-8 max-w-xl font-sans text-lg leading-[1.65] text-white/95 sm:text-xl">
                    {activeProject.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {activeProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-white/20 px-3 py-1 font-sans text-xs text-white/80"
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
