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

const ZOOM_BOUNDS = { min: 0.5, max: 1.85 };
const LERP_FACTOR = 0.08;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const isDynamicImage = (src: string) => src.startsWith('/asset/projects/uploads/') || src.startsWith('http');

interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

function buildFibonacciSphere(count: number): SpherePoint[] {
  const points: SpherePoint[] = [];
  const goldenAngle = Math.PI * (1 + Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / Math.max(count, 1));
    const theta = goldenAngle * i;
    points.push({
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.cos(phi),
      z: Math.sin(phi) * Math.sin(theta),
    });
  }
  return points;
}

export function ProjectsPageClient({
  initialProjects = INITIAL_PROJECTS,
}: {
  initialProjects?: ShowcaseProject[];
}) {
  const showcaseProjects = useMemo(
    () => (initialProjects.length > 0 ? initialProjects : INITIAL_PROJECTS),
    [initialProjects],
  );
  const spherePoints = useMemo(
    () => buildFibonacciSphere(showcaseProjects.length),
    [showcaseProjects.length],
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
  const hoveredRef = useRef<number | null>(null);
  const dragDistanceRef = useRef(0);
  const dragLastRef = useRef({ x: 0, y: 0 });
  const steerRef = useRef({ vx: 0.0022, vy: 0.0042 });
  const orbitRef = useRef({ rotX: 0.15, rotY: 0, zoom: 1, targetZoom: 1 });

  const activeProject = showcaseProjects[activeIndex];
  const hudProject = hoveredIndex !== null ? showcaseProjects[hoveredIndex] : activeProject;
  const hudNumber = String((hoveredIndex ?? activeIndex) + 1).padStart(2, '0');

  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;

    const ctx = gsap.context(() => {
      gsap.from('.spatial-card', {
        opacity: 0,
        duration: 0.65,
        stagger: 0.025,
        ease: 'power3.out',
      });
    }, world);

    const tick = () => {
      const state = orbitRef.current;
      state.zoom += (state.targetZoom - state.zoom) * LERP_FACTOR;

      if (!isDraggingRef.current && hoveredRef.current === null && !detailOpen) {
        state.rotX += steerRef.current.vx;
        state.rotY += steerRef.current.vy;
      }

      const cosX = Math.cos(state.rotX);
      const sinX = Math.sin(state.rotX);
      const cosY = Math.cos(state.rotY);
      const sinY = Math.sin(state.rotY);

      const minDim = Math.min(window.innerWidth || 1280, window.innerHeight || 720);
      const radius = Math.max(210, minDim * 0.34) * state.zoom;
      const focal = 920;

      for (let i = 0; i < spherePoints.length; i++) {
        const el = cardRefs.current[i];
        const pt = spherePoints[i];
        if (!el || !pt) continue;

        // Rotate around Y then X
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = pt.y * sinX + z1 * cosX;

        const rx = x1 * radius;
        const ry = y2 * radius;
        const rz = z2 * radius;

        const persp = focal / Math.max(180, focal - rz);
        const sx = rx * persp;
        const sy = ry * persp;
        const depthNorm = (z2 + 1) * 0.5;
        const isHovered = hoveredRef.current === i;
        const scale = (0.42 + 0.62 * depthNorm) * state.zoom * (isHovered ? 1.12 : 1);

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = isHovered ? '1' : (0.24 + 0.76 * depthNorm).toFixed(3);
        el.style.zIndex = String(isHovered ? 1200 : Math.round(depthNorm * 1000));
      }
    };

    tick();
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
    };
  }, [detailOpen, spherePoints]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const normX = e.clientX / w - 0.5;
      const normY = e.clientY / h - 0.5;

      // Steer sphere orbit speed & direction with cursor position
      steerRef.current.vy = normX * 0.016;
      steerRef.current.vx = -normY * 0.012;

      if (!isDraggingRef.current) return;

      const dx = e.clientX - dragLastRef.current.x;
      const dy = e.clientY - dragLastRef.current.y;
      dragLastRef.current = { x: e.clientX, y: e.clientY };
      dragDistanceRef.current += Math.hypot(dx, dy);

      orbitRef.current.rotY += dx * 0.0055;
      orbitRef.current.rotX -= dy * 0.0055;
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
    dragLastRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
  };

  const applyZoom = (nextZoom: number) => {
    const clamped = clamp(nextZoom, ZOOM_BOUNDS.min, ZOOM_BOUNDS.max);
    orbitRef.current.targetZoom = clamped;
    setZoomPercent(Math.round(clamped * 100));
  };

  const handleStageWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (detailOpen) return;
    applyZoom(orbitRef.current.targetZoom - e.deltaY * 0.0012);
  };

  const handleCardEnter = (idx: number) => {
    hoveredRef.current = idx;
    setHoveredIndex(idx);
  };

  const handleCardLeave = (idx: number) => {
    if (hoveredRef.current === idx) hoveredRef.current = null;
    setHoveredIndex((prev) => (prev === idx ? null : prev));
  };

  const handleCardClick = (idx: number) => {
    if (dragDistanceRef.current >= 10) return;
    setActiveIndex(idx);
    setDetailOpen(true);
  };

  const handleResetView = () => {
    orbitRef.current.rotX = 0.15;
    orbitRef.current.rotY = 0;
    steerRef.current = { vx: 0.0022, vy: 0.0042 };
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
          SELECTED WORKS {'//'} 3D ICON CLOUD
        </p>
      </div>

      {/* 3D Interactive Sphere Cloud */}
      <div
        ref={worldRef}
        className="spatial-world pointer-events-none relative z-10 flex h-full w-full items-center justify-center"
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
              onMouseEnter={() => handleCardEnter(idx)}
              onMouseLeave={() => handleCardLeave(idx)}
              onClick={() => handleCardClick(idx)}
              aria-label={`Open detail for ${project.title}`}
              className={`spatial-card group pointer-events-auto absolute h-[140px] w-[112px] border bg-[#111111] text-left transition-[border-color,box-shadow] duration-200 sm:h-[168px] sm:w-[134px] ${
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
              MOVE OR DRAG TO ORBIT &middot; CLICK CARD TO INSPECT
            </span>
            <div className="inline-flex items-center border border-white/20 bg-[#111111]/85 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => applyZoom(orbitRef.current.targetZoom - 0.2)}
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
                onClick={() => applyZoom(orbitRef.current.targetZoom + 0.2)}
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
