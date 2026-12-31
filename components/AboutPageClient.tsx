'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PageLoadingOverlay } from '@/components/PageLoadingOverlay';
import { DropleftMenu } from '@/components/DropleftMenu';
import { BulgeMedia } from '@/components/BulgeMedia';
import { BulgeContainer } from '@/components/BulgeContainer';
import { TransitionLink } from '@/components/TransitionLink';
import { SiteMicroFooter } from '@/components/SiteMicroFooter';
import { scrambleElementText } from '@/lib/scrambleText';

interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  highlighted?: boolean;
}

const experiences: ExperienceItem[] = [
  {
    id: 'pt-esoda',
    company: 'PT.ESODA',
    role: 'Experience',
  },
  {
    id: 'rumah-inggris',
    company: 'Rumah Inggris',
    role: 'Experience',
    highlighted: true,
  },
];

interface ToolSlot {
  id: string;
  name: string;
  src?: string;
  lightBg?: boolean;
}

const toolSlots: ToolSlot[] = [
  { id: 'figcraft', name: 'FigCraft', src: '/asset/about/tool-figcraft.png' },
  { id: 'affinity', name: 'Affinity', src: '/asset/about/tool-affinity.png' },
  { id: 'vscode', name: 'Visual Studio Code', src: '/asset/about/tool-vscode.png' },
  { id: 'figma', name: 'Figma', src: '/asset/about/tool-figma.svg' },
  { id: 'docker', name: 'Docker', src: '/asset/about/tool-docker.png', lightBg: true },
  { id: 'dbeaver', name: 'DBeaver', src: '/asset/about/tool-dbeaver.png', lightBg: true },
  { id: 'burpsuite', name: 'Burp Suite', src: '/asset/about/tool-burpsuite.png' },
  { id: 'owasp-zap', name: 'OWASP ZAP', src: '/asset/about/tool-owasp-zap.png', lightBg: true },
];

interface AchievementItem {
  id: string;
  title: string;
  meta: string;
  date: string;
}

const achievements: AchievementItem[] = [
  {
    id: 'tedxuii',
    title: 'Poster Competition TEDx Challenge TEDxUII 3.0',
    meta: 'PENCAPAIAN',
    date: 'Maret 2026',
  },
  {
    id: 'rumah-inggris-cert',
    title: 'Rumah Inggris Jogja',
    meta: 'Nilai : 75 (GOOD)',
    date: 'Juli 2019',
  },
  {
    id: 'technocorner',
    title: 'Lomba "Technocorner 2019"',
    meta: 'Fakultas Teknik UGM',
    date: 'Maret 2019',
  },
  {
    id: 'growia',
    title: 'Webinar "Pekerjaan Pertama sebagai UI/UX Designer"',
    meta: 'GROWIA',
    date: 'April 2025',
  },
  {
    id: 'dibimbing',
    title: 'Creative Fusion: Elevate UI/UX with Graphic Design',
    meta: 'dibimbing.id',
    date: 'April 2025',
  },
  {
    id: 'ibm-granite',
    title: 'Code Generation and Optimization using IBM Granite',
    meta: 'Hacktiv8 & IBM SkillsBuild',
    date: 'November 2025',
  },
  {
    id: 'utara',
    title: 'Webinar UI/UX 101: How to Kickstart Career as a UI/UX Designer',
    meta: 'UTARA',
    date: 'Maret 2025',
  },
];

function CollabZoomSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const zoomWrapRef = useRef<HTMLDivElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);
  const whiteOverlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const zoomWrap = zoomWrapRef.current;
    const row1 = row1Ref.current;
    const row2 = row2Ref.current;
    const whiteOverlay = whiteOverlayRef.current;
    if (
      !section ||
      !zoomWrap ||
      !row1 ||
      !row2 ||
      !whiteOverlay ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.set(zoomWrap, { scale: 0.11, y: 0 });
      gsap.set(row2, { xPercent: -15 });
      gsap.set(whiteOverlay, { opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      tl.to(row1, { xPercent: -15, ease: 'none', duration: 0.6 }, 0)
        .to(row2, { xPercent: 0, ease: 'none', duration: 0.6 }, 0)
        .to(zoomWrap, { scale: 1.15, ease: 'power1.out', duration: 0.55 }, 0.05)
        .to(zoomWrap, { scale: 6.5, ease: 'power2.in', duration: 0.32 }, 0.6)
        .to(whiteOverlay, { opacity: 1, ease: 'power1.in', duration: 0.28 }, 0.64)
        .to({}, { duration: 0.08 }, 0.92);
    }, section);

    return () => ctx.revert();
  }, []);

  // Rasterize at 5x size (36vw) and start at scale(0.2) centered at 50% 50%
  const repeatedText = Array.from({ length: 6 }, (_, i) => (
    <span
      key={i}
      className="inline-block pr-[36vw] font-sans text-[36vw] leading-[0.95] font-black tracking-[-0.035em] uppercase sm:pr-[32vw] sm:text-[32vw]"
    >
      AVAILABLE FOR COLLAB
    </span>
  ));

  return (
    <section
      ref={sectionRef}
      aria-label="Available for collaboration"
      className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden"
    >
      <div
        ref={zoomWrapRef}
        style={{ transformOrigin: '50% 50%' }}
        className="relative z-10 flex w-max flex-col gap-[5vw] whitespace-nowrap select-none"
      >
        <div ref={row1Ref} className="flex w-max items-center">
          {repeatedText}
        </div>
        <div ref={row2Ref} className="flex w-max items-center">
          {repeatedText}
        </div>
      </div>

      {/* Full white reveal completing before unpinning into #about-achievement */}
      <div
        ref={whiteOverlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-white opacity-0"
      />
    </section>
  );
}

export function AboutPageClient() {
  const rootRef = useRef<HTMLElement>(null);
  const heroPortraitSlotRef = useRef<HTMLSpanElement>(null);
  const bioPortraitSlotRef = useRef<HTMLDivElement>(null);
  const travellingPortraitRef = useRef<HTMLDivElement>(null);
  const cursorLensRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const heroSlot = heroPortraitSlotRef.current;
    const bioSlot = bioPortraitSlotRef.current;
    const travellingImg = travellingPortraitRef.current;

    if (
      !root ||
      !heroSlot ||
      !bioSlot ||
      !travellingImg ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const getOffsetRelativeToRoot = (el: HTMLElement) => {
      let left = 0;
      let top = 0;
      let node: HTMLElement | null = el;
      while (node && node !== root) {
        left += node.offsetLeft;
        top += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return { left, top, width: el.offsetWidth, height: el.offsetHeight };
    };

    const syncPortraitBounds = () => {
      const box = getOffsetRelativeToRoot(heroSlot);
      gsap.set(travellingImg, {
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        x: 0,
        y: 0,
      });
    };

    syncPortraitBounds();

    const ctx = gsap.context(() => {
      // Hero lines entrance
      gsap.from('.about-hero-line', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
      });

      // Subtle kinetic float on hero symbols & collage images
      gsap.to('.about-kinetic', {
        y: -8,
        rotation: 2,
        duration: 2.4,
        stagger: 0.25,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Horizontal drift on hero lines during scroll
      gsap.utils.toArray<HTMLElement>('.about-hero-line').forEach((line, idx) => {
        gsap.to(line, {
          x: idx % 2 === 0 ? -18 : 18,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about-hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: 1.5,
          },
        });
      });

      // Shared portrait travels from hero line 1 down into #about-bio portrait slot
      gsap.to(travellingImg, {
        x: () => getOffsetRelativeToRoot(bioSlot).left - getOffsetRelativeToRoot(heroSlot).left,
        y: () => getOffsetRelativeToRoot(bioSlot).top - getOffsetRelativeToRoot(heroSlot).top,
        width: () => bioSlot.offsetWidth,
        height: () => bioSlot.offsetHeight,
        ease: 'none',
        scrollTrigger: {
          trigger: '#about-bio',
          start: 'top bottom',
          end: 'center center',
          scrub: 1.5,
          invalidateOnRefresh: true,
          onRefresh: syncPortraitBounds,
        },
      });

      // Bio text reveal
      gsap.from('.about-bio-reveal', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#about-bio',
          start: 'top 75%',
          once: true,
        },
      });

      // Experience & Tools reveal
      gsap.from('.about-bottom-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#about-experience',
          start: 'top 80%',
          once: true,
        },
      });

      // Achievement-r reveal
      gsap.from('.about-achievement-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#about-achievement',
          start: 'top 80%',
          once: true,
        },
      });
    }, root);

    // Random-order text scramble on hero words every ~2.4s (never repeating twice in a row)
    const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789*#/<>{}';
    const scrambleTargets = Array.from(root.querySelectorAll<HTMLElement>('[data-scramble]'));
    let lastScrambleIdx = -1;
    let activeTween: gsap.core.Tween | null = null;

    const runScrambleTurn = () => {
      if (scrambleTargets.length === 0) return;
      let nextIdx = Math.floor(Math.random() * scrambleTargets.length);
      if (scrambleTargets.length > 1 && nextIdx === lastScrambleIdx) {
        nextIdx = (nextIdx + 1 + Math.floor(Math.random() * (scrambleTargets.length - 1))) % scrambleTargets.length;
      }
      lastScrambleIdx = nextIdx;
      const el = scrambleTargets[nextIdx];
      const original = el.dataset.scramble ?? '';
      if (!original) return;

      const state = { progress: 0 };
      activeTween?.kill();
      activeTween = gsap.to(state, {
        progress: 1,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => {
          const revealed = Math.floor(state.progress * original.length);
          let next = '';
          for (let i = 0; i < original.length; i += 1) {
            if (i < revealed) {
              next += original[i];
            } else {
              next += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
            }
          }
          el.textContent = next;
        },
        onComplete: () => {
          el.textContent = original;
        },
      });
    };

    const scrambleTimer = window.setInterval(runScrambleTurn, 2400);

    window.addEventListener('resize', syncPortraitBounds);
    return () => {
      window.clearInterval(scrambleTimer);
      activeTween?.kill();
      window.removeEventListener('resize', syncPortraitBounds);
      ctx.revert();
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const lens = cursorLensRef.current;
    if (lens) {
      lens.style.opacity = '1';
      lens.style.transform = `translate3d(${e.clientX - 160}px, ${e.clientY - 160}px, 0)`;
    }

    const root = rootRef.current;
    if (!root) return;
    const radius = 240;
    const items = root.querySelectorAll<HTMLElement>('.about-convex');
    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(cx - e.clientX, cy - e.clientY);
      if (dist < radius) {
        const t = 1 - dist / radius;
        const bulge = 1 + t * t * 0.26;
        el.style.scale = bulge.toFixed(3);
        el.style.filter = `brightness(${(1 + t * 0.22).toFixed(2)})`;
      } else if (el.style.scale) {
        el.style.scale = '';
        el.style.filter = '';
      }
    });
  };

  const handleMouseLeave = () => {
    const lens = cursorLensRef.current;
    if (lens) {
      lens.style.opacity = '0';
    }
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>('.about-convex').forEach((el) => {
      el.style.scale = '';
      el.style.filter = '';
    });
  };

  return (
    <main
      ref={rootRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen w-full overflow-x-hidden bg-[#050505] text-white"
      style={{
        backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      {/* Subtle convex lens highlight following the cursor */}
      <div
        ref={cursorLensRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 h-[280px] w-[280px] rounded-full opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.03) 45%, transparent 70%)',
        }}
      />

      <PageLoadingOverlay
        wordmarkSrc="/asset/about/about-wordmark.svg"
        wordmarkAlt="ABOUT"
        japaneseLabel="について"
        ariaLabel="Loading About page"
      />
      <DropleftMenu />

      {/* Fixed Logo-r mark that follows the screen while scrolling */}
      <TransitionLink
        href="/"
        transitionLabel="HOME"
        aria-label="Back to home"
        className="about-convex fixed top-5 left-[5.5vw] z-40 overflow-hidden shadow-lg"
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

      {/* Shared portrait that travels from hero Line 1 down to #about-bio on scroll */}
      <div
        ref={travellingPortraitRef}
        className="parallax-frame pointer-events-none absolute z-20 overflow-hidden border border-white/15 bg-neutral-900"
        aria-hidden="true"
      >
        <Image
          src="/kinar-profile.jpg"
          alt=""
          fill
          sizes="(max-width: 768px) 90vw, 440px"
          className="object-cover"
          priority
        />
      </div>

      {/* Main About-r content */}
      <div className="flex w-full flex-col px-[5.5vw] pt-20 pb-24 sm:pt-24">
        {/* Hero 5-line collage matching About-r (977) full-width scale */}
        <section
          aria-label="About introduction"
          className="about-hero-section bulge-container pt-2 pb-12 sm:pb-16"
        >
          <h1 className="sr-only">About Kinar Aurasae</h1>
          <div
            aria-hidden="true"
            className="font-sans text-[clamp(2.35rem,7.6vw,8.5rem)] leading-[1.12] font-normal tracking-[-0.025em] text-white"
          >
            {/* Line 1: [Hello >.There [photo] is */}
            <div className="about-hero-line flex flex-wrap items-center justify-between gap-x-[0.2em] gap-y-2">
              <span className="inline-flex items-center gap-x-[0.18em]">
                <span className="about-convex">
                  [<span data-scramble="Hello">Hello</span>
                </span>
                <span className="about-kinetic about-convex inline-block font-mono text-[#FACC15]">
                  &gt;
                </span>
                <span className="about-convex">.</span>
                <span data-scramble="There" className="about-convex font-light tracking-wide">
                  There
                </span>
              </span>
              <span
                ref={heroPortraitSlotRef}
                className="relative inline-block h-[1.14em] w-[1.14em] shrink-0 opacity-0"
              />
              <span className="about-convex">is</span>
            </div>

            {/* Line 2: a [ants] porto | You can" */}
            <div className="about-hero-line mt-2 flex flex-wrap items-center justify-between gap-x-[0.2em] gap-y-2">
              <span className="about-convex font-serif italic">a</span>
              <BulgeMedia
                src="/asset/about/ants.png"
                alt="Macro photograph of ants"
                className="about-kinetic about-convex inline-block h-[0.96em] w-[1.32em] shrink-0 border border-white/15 align-middle"
              />
              <span data-scramble="porto" className="about-convex">
                porto
              </span>
              <span className="about-convex font-thin text-white/80">|</span>
              <span className="about-convex">
                Yo<span className="font-serif text-[0.82em]">u</span>
              </span>
              <span className="about-convex font-serif italic">can&rdquo;</span>
            </div>

            {/* Line 3: watch, * any/ [bench] */}
            <div className="about-hero-line mt-2 flex flex-wrap items-center justify-between gap-x-[0.22em] gap-y-2">
              <span className="inline-flex items-center gap-x-[0.24em]">
                <span className="about-convex">
                  <span data-scramble="watch">watch</span>,
                </span>
                <span className="about-kinetic about-convex inline-block text-[0.95em] leading-none font-bold text-[#EF4444]">
                  &#10035;
                </span>
                <span className="about-convex">
                  an<span className="font-black">y</span>/
                </span>
              </span>
              <BulgeMedia
                src="/asset/about/bench.png"
                alt="Wooden bench"
                className="about-kinetic about-convex inline-block h-[0.9em] w-[1.52em] shrink-0 border border-white/15 align-middle"
              />
            </div>

            {/* Line 4: [hydrant] (left) ... My (right) */}
            <div className="about-hero-line mt-2 flex flex-wrap items-center justify-between gap-4">
              <BulgeMedia
                src="/asset/about/hydrant.png"
                alt="Red fire hydrant"
                className="about-kinetic about-convex inline-block h-[1.1em] w-[1.1em] shrink-0 border border-white/15 align-middle"
              />
              <span className="about-convex mr-[8vw]">
                <span className="font-bold text-[#EF4444]">M</span>y
              </span>
            </div>

            {/* Line 5: {creativity.} * :) */}
            <div className="about-hero-line mt-2 flex flex-wrap items-baseline gap-x-[0.18em]">
              <span className="about-convex">
                &#123;<span className="text-[#FACC15]">c</span>
                <span data-scramble="reativity">reativity</span>.&#125;
              </span>
              <span className="about-kinetic about-convex inline-block -translate-y-[0.35em] text-[0.85em] leading-none font-bold text-[#FACC15]">
                &#10033;
              </span>
              <span className="about-kinetic about-convex inline-block font-serif text-[0.75em] italic">
                :)
              </span>
            </div>
          </div>

          <div className="mt-12 flex justify-center sm:mt-16">
            <a
              href="#about-bio"
              className="font-sans text-xs tracking-wider text-white/80 transition-colors hover:text-white"
            >
              Click me
            </a>
          </div>
        </section>

        {/* About me + Portrait section */}
        <section
          id="about-bio"
          aria-labelledby="about-me-heading"
          className="grid grid-cols-1 items-center gap-10 py-16 md:grid-cols-12 md:gap-8 lg:py-24"
        >
          <div className="about-bio-reveal fluid-skew bulge-container md:col-span-5">
            <h2 id="about-me-heading" className="font-sans text-xs tracking-wider text-white/75">
              About me
            </h2>
            <p className="mt-5 max-w-md font-sans text-base leading-[1.65] text-white/95 sm:text-lg">
              Perkenalkan nama saya Kinar Aurasae, saya adalah Designer sekaligus Web Developer
              dengan membangun web antarmuka yang rapi, cepat dan mudah digunakan. Fokus saya adalah
              pada frontend, motion yang terasa halus, deployment yang stabil, dan detail kecil yang
              membuat portofolio terasa hidup.
            </p>
            <p className="mt-8 font-mono text-sm tracking-wide text-[#FACC15] sm:text-base">
              Design , designing in code
            </p>
          </div>

          <div className="about-bio-reveal flex items-center justify-start gap-2 md:col-span-2 md:justify-center">
            <span className="font-sans text-xs tracking-[0.2em] text-white/90 uppercase">ME</span>
            <ArrowRight className="h-7 w-7 stroke-[1.75] text-white" aria-hidden="true" />
          </div>

          <div className="md:col-span-5">
            <div
              ref={bioPortraitSlotRef}
              className="relative mx-auto aspect-square w-full max-w-[440px] overflow-hidden opacity-0"
              aria-hidden="true"
            />
          </div>
        </section>

        {/* Experience + Tools section */}
        <section
          id="about-experience"
          aria-label="Experience and Tools"
          className="grid grid-cols-1 gap-14 pt-12 md:grid-cols-12 md:gap-10 lg:pt-20"
        >
          {/* Experience */}
          <BulgeContainer className="about-bottom-reveal md:col-span-7">
            <h2 className="font-sans text-xs tracking-wider text-white/75">Experience</h2>
            <div className="mt-5 flex flex-col gap-3">
              {experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="group flex w-full items-center justify-between bg-transparent px-4 py-3 text-left text-white transition-colors duration-200 hover:bg-white hover:text-black"
                >
                  <div>
                    <p className="font-serif text-lg font-semibold tracking-tight sm:text-xl">
                      {exp.company}
                    </p>
                    <p className="mt-0.5 font-sans text-xs text-white/70 transition-colors duration-200 group-hover:text-black/75">
                      {exp.role}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="h-7 w-7 text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-black"
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>
          </BulgeContainer>

          {/* Tools */}
          <BulgeContainer className="about-bottom-reveal md:col-span-5">
            <h2 className="font-sans text-xs tracking-wider text-white/75">Tools</h2>
            <div className="mt-5 grid max-w-[360px] grid-cols-4 gap-4">
              {toolSlots.map((tool) => (
                <div
                  key={tool.id}
                  title={tool.name}
                  className={`about-convex relative flex aspect-square items-center justify-center overflow-hidden rounded-xl ${
                    tool.src
                      ? tool.lightBg
                        ? 'bg-white/95 ring-1 ring-white/25'
                        : 'bg-black/40 ring-1 ring-white/15'
                      : 'bg-[#D9D9D9]'
                  }`}
                >
                  {tool.src ? (
                    <Image
                      src={tool.src}
                      alt={tool.name}
                      fill
                      sizes="80px"
                      className="object-contain p-1.5"
                    />
                  ) : (
                    <span className="sr-only">{tool.name}</span>
                  )}
                </div>
              ))}
            </div>
          </BulgeContainer>
        </section>
      </div>

      {/* Scroll-driven collab marquee + zoom-through transition to Achievements */}
      <CollabZoomSection />

      {/* Achievement-r white editorial section */}
      <section
        id="about-achievement"
        aria-label="Achievements"
        className="w-full bg-white px-[5.5vw] py-20 text-[#050505] sm:py-28"
      >
        <div className="mx-auto max-w-[1380px]">
          <BulgeContainer className="about-achievement-reveal pb-16 sm:pb-24">
            <div className="font-sans text-[clamp(2.5rem,7.8vw,8rem)] leading-[1.08] font-normal tracking-[-0.025em]">
              {/* Line 1: This is [. [birds] */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span>
                  <span className="font-serif text-[#EAB308] italic">T</span>
                  <span className="font-serif italic">his</span>{' '}
                  <span className="font-black">is</span> [.
                </span>
                <BulgeMedia
                  src="/asset/about/birds.png"
                  alt="Two birds perched on a railing"
                  className="inline-block h-[1.15em] w-[1.15em] shrink-0 overflow-hidden bg-neutral-200 align-middle"
                />
              </div>

              {/* Line 2: My ach .] */}
              <div className="mt-1">My ach .]</div>

              {/* Line 3: ievement + curved arrow */}
              <div className="mt-1 flex flex-wrap items-center gap-x-[0.25em]">
                <span>
                  <span className="font-black">i</span>
                  <span className="font-serif">e</span>vement
                  <span className="font-bold text-[#EAB308]">t</span>
                </span>
                <Image
                  src="/asset/about/curved-arrow.svg"
                  alt=""
                  width={110}
                  height={72}
                  className="inline-block h-[0.75em] w-auto"
                />
              </div>
            </div>
          </BulgeContainer>

          <p className="about-achievement-reveal mb-4 font-mono text-xs tracking-[0.2em] text-black/55 uppercase">
            PENCAPAIAN
          </p>

          <div className="divide-y divide-black/25 border-t border-b border-black/25">
            {achievements.map((item) => (
              <div
                key={item.id}
                className="about-achievement-reveal group flex flex-col justify-between gap-3 py-5 transition-colors hover:bg-black/[0.03] sm:flex-row sm:items-center sm:px-2"
              >
                <div>
                  <h3 className="font-serif text-lg font-medium text-[#050505] sm:text-xl">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-sans text-xs text-black/60">
                    {item.meta} &middot; {item.date}
                  </p>
                </div>

                <ArrowUpRight
                  className="h-6 w-6 shrink-0 text-[#050505] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bright yellow AUGE-style ecosystem section below Achievement */}
      <footer
        aria-label="About ecosystem footer"
        className="relative flex min-h-[88vh] w-full flex-col justify-between bg-[#F9F488] px-[5.5vw] pt-24 pb-8 text-[#050505]"
      >
        <BulgeContainer className="my-auto flex w-full flex-col items-center text-center">
          <div className="font-sans text-[clamp(2.25rem,5.8vw,5.75rem)] leading-[1.06] font-black tracking-[-0.03em] text-[#050505]">
            <p>
              <span
                onMouseEnter={(e) => scrambleElementText(e.currentTarget, '©KINAR')}
                className="inline-block cursor-default transition-colors hover:text-[#D9381E]"
              >
                &copy;KINAR
              </span>{' '}
              <span
                onMouseEnter={(e) => scrambleElementText(e.currentTarget, 'Aurasae')}
                className="inline-block cursor-default font-serif font-normal italic transition-colors hover:text-[#D9381E]"
              >
                Aurasae
              </span>
            </p>
            <p
              onMouseEnter={(e) => scrambleElementText(e.currentTarget, 'PART OF THE')}
              className="cursor-default uppercase transition-colors hover:text-[#D9381E]"
            >
              PART OF THE
            </p>
            <p
              onMouseEnter={(e) =>
                scrambleElementText(e.currentTarget, 'CREATIVE ENGINEERING ECOSYSTEM.')
              }
              className="cursor-default uppercase transition-colors hover:text-[#D9381E]"
            >
              CREATIVE ENGINEERING ECOSYSTEM.
            </p>
            <p>
              <span
                onMouseEnter={(e) => scrambleElementText(e.currentTarget, 'UI/UX')}
                className="inline-block cursor-default transition-colors hover:text-[#D9381E]"
              >
                UI/UX
              </span>{' '}
              <span
                onMouseEnter={(e) => scrambleElementText(e.currentTarget, 'Design,')}
                className="inline-block cursor-default font-serif font-normal italic transition-colors hover:text-[#D9381E]"
              >
                Design,
              </span>
            </p>
            <p>
              <span
                onMouseEnter={(e) => scrambleElementText(e.currentTarget, 'WEB')}
                className="inline-block cursor-default transition-colors hover:text-[#D9381E]"
              >
                WEB
              </span>{' '}
              <span
                onMouseEnter={(e) => scrambleElementText(e.currentTarget, 'Development,')}
                className="inline-block cursor-default font-serif font-normal italic transition-colors hover:text-[#D9381E]"
              >
                Development,
              </span>
            </p>
            <p>
              <span
                onMouseEnter={(e) => scrambleElementText(e.currentTarget, 'DEVOPS')}
                className="inline-block cursor-default transition-colors hover:text-[#D9381E]"
              >
                DEVOPS
              </span>{' '}
              <span
                onMouseEnter={(e) => scrambleElementText(e.currentTarget, 'Engineering.')}
                className="inline-block cursor-default font-serif font-normal italic transition-colors hover:text-[#D9381E]"
              >
                Engineering.
              </span>
            </p>
          </div>
        </BulgeContainer>

        <SiteMicroFooter variant="navy" className="mt-16 font-mono" />
      </footer>
    </main>
  );
}
