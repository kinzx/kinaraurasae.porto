'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface PageTransitionContextValue {
  navigate: (href: string, label?: string) => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue | null>(null);

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

interface RouteTheme {
  accentBg: string;
  primaryBg: string;
  textColor: string;
  invertWordmark: boolean;
  wordmarkSrc: string | null;
  wordmarkAlt: string;
  japaneseLabel: string;
}

const ROUTE_THEMES: Record<string, RouteTheme> = {
  '/about': {
    accentBg: '#050505',
    primaryBg: '#F9F488',
    textColor: '#050505',
    invertWordmark: true,
    wordmarkSrc: '/asset/about/about-wordmark.svg',
    wordmarkAlt: 'ABOUT',
    japaneseLabel: 'について',
  },
  '/projects': {
    accentBg: '#FACC15',
    primaryBg: '#050505',
    textColor: '#FFFFFF',
    invertWordmark: false,
    wordmarkSrc: '/asset/projects/project-wordmark.svg',
    wordmarkAlt: 'PROJECT',
    japaneseLabel: 'お問い合わせ',
  },
  '/contact': {
    accentBg: '#050505',
    primaryBg: '#FFFFFF',
    textColor: '#050505',
    invertWordmark: true,
    wordmarkSrc: '/asset/contact/contact-wordmark.svg',
    wordmarkAlt: 'CONTACT',
    japaneseLabel: 'お問い合わせ',
  },
  '/': {
    accentBg: '#FFFFFF',
    primaryBg: '#050505',
    textColor: '#FFFFFF',
    invertWordmark: false,
    wordmarkSrc: null,
    wordmarkAlt: 'KINAR',
    japaneseLabel: 'ポートフォリオ',
  },
};

function getThemeForHref(href: string): RouteTheme {
  const path = href.split('#')[0] || '/';
  return ROUTE_THEMES[path] ?? ROUTE_THEMES['/'];
}

/** Cinematic 2-layer colored curtain + FigCraft Loading-*-r HUD page transition. */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const lenis = useLenis();

  const stageRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const triangleRef = useRef<SVGPolygonElement>(null);
  const codeRef = useRef<HTMLParagraphElement>(null);

  const isTransitioningRef = useRef(false);
  const pendingEnterRef = useRef(false);
  const [theme, setTheme] = useState<RouteTheme>(ROUTE_THEMES['/about']);

  useEffect(() => {
    const accent = accentRef.current;
    const primary = primaryRef.current;
    const hud = hudRef.current;
    if (!accent || !primary || !hud) return;
    gsap.set([accent, primary], { yPercent: 100 });
    gsap.set(hud, { autoAlpha: 0 });
  }, []);

  const playEnter = useCallback(() => {
    const stage = stageRef.current;
    const accent = accentRef.current;
    const primary = primaryRef.current;
    const hud = hudRef.current;
    if (!stage || !accent || !primary || !hud) return;

    lenis?.scrollTo(0, { immediate: true });
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.refresh();
    }

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set([accent, primary], { yPercent: 100 });
        gsap.set(hud, { autoAlpha: 0 });
        gsap.set(stage, { clearProps: 'transform,opacity' });
        isTransitioningRef.current = false;
      },
    });

    tl.to(hud, { autoAlpha: 0, y: -14, duration: 0.25, ease: 'power2.out' })
      .to(primary, { yPercent: -100, duration: 0.65, ease: 'power4.inOut' }, '-=0.1')
      .to(accent, { yPercent: -100, duration: 0.65, ease: 'power4.inOut' }, '-=0.52')
      .fromTo(
        stage,
        { y: 40, scale: 0.98, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out' },
        '-=0.45',
      );
  }, [lenis]);

  useEffect(() => {
    if (!pendingEnterRef.current) return;
    pendingEnterRef.current = false;
    const raf = window.requestAnimationFrame(() => playEnter());
    return () => window.cancelAnimationFrame(raf);
  }, [pathname, playEnter]);

  const navigate = useCallback(
    (href: string) => {
      if (isTransitioningRef.current) return;

      const targetPath = href.split('#')[0] || '/';
      if (targetPath === pathname && !href.includes('#')) return;

      const reducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const stage = stageRef.current;
      const accent = accentRef.current;
      const primary = primaryRef.current;
      const hud = hudRef.current;
      const triangle = triangleRef.current;
      const codeEl = codeRef.current;

      if (reducedMotion || !stage || !accent || !primary || !hud || !triangle || !codeEl) {
        router.push(href);
        return;
      }

      isTransitioningRef.current = true;
      const nextTheme = getThemeForHref(href);
      setTheme(nextTheme);

      gsap.set([accent, primary], { yPercent: 100 });
      gsap.set(hud, { autoAlpha: 1, y: 0 });
      gsap.set(triangle, {
        strokeDasharray: 280,
        strokeDashoffset: 280,
        rotation: -12,
        transformOrigin: '50% 50%',
      });
      codeEl.textContent = '000';

      const countObj = { val: 0 };

      const tl = gsap.timeline({
        onComplete: () => {
          (window as Window & { __skipNextPageLoader?: boolean }).__skipNextPageLoader = true;
          pendingEnterRef.current = true;
          router.push(href);
        },
      });

      tl.to(stage, { y: -30, scale: 0.98, opacity: 0.4, duration: 0.45, ease: 'power3.in' }, 0)
        .to(accent, { yPercent: 0, duration: 0.6, ease: 'power4.inOut' }, 0)
        .to(primary, { yPercent: 0, duration: 0.6, ease: 'power4.inOut' }, 0.1)
        .to(
          triangle,
          { strokeDashoffset: 0, rotation: 0, duration: 0.65, ease: 'power3.out' },
          0.18,
        )
        .to(
          countObj,
          {
            val: 25,
            duration: 0.6,
            ease: 'power2.out',
            onUpdate: () => {
              codeEl.textContent = String(Math.round(countObj.val)).padStart(3, '0');
            },
          },
          0.18,
        );
    },
    [pathname, router],
  );

  return (
    <PageTransitionContext.Provider value={{ navigate }}>
      <div ref={stageRef} id="page-transition-stage" className="min-h-full w-full">
        {children}
      </div>

      {/* Fixed 2-layer colored curtain + FigCraft Loading-*-r HUD */}
      <div
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, zIndex: 9999, pointerEvents: 'none' }}
        className="overflow-hidden"
      >
        <div
          ref={accentRef}
          style={{ backgroundColor: theme.accentBg }}
          className="curtain-accent absolute inset-0 z-10"
        />
        <div
          ref={primaryRef}
          style={{ backgroundColor: theme.primaryBg }}
          className="curtain-primary absolute inset-0 z-20"
        />
        <div
          ref={hudRef}
          style={{ color: theme.textColor }}
          className="invisible absolute inset-0 z-30 flex flex-col items-center justify-center px-6 select-none"
        >
          {theme.wordmarkSrc ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={theme.wordmarkSrc}
              alt={theme.wordmarkAlt}
              className={`h-auto w-[min(76vw,440px)] ${theme.invertWordmark ? 'invert' : ''}`}
            />
          ) : (
            <p className="font-sans text-5xl font-black tracking-[0.14em] uppercase sm:text-7xl">
              {theme.wordmarkAlt}
            </p>
          )}

          <svg viewBox="0 0 110 110" className="mt-10 h-20 w-20 sm:h-24 sm:w-24">
            <polygon
              ref={triangleRef}
              points="55,10 100,96 10,96"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            />
          </svg>

          <p ref={codeRef} className="mt-4 font-sans text-base tracking-[0.06em] italic">
            025
          </p>
          <p className="mt-1 font-sans text-base tracking-[0.06em] opacity-90">
            {theme.japaneseLabel}
          </p>
        </div>
      </div>
    </PageTransitionContext.Provider>
  );
}
