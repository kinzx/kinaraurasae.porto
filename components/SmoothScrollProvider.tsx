'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { ReactLenis, type LenisRef } from 'lenis/react';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface SmoothScrollProviderProps {
  children: ReactNode;
}

/** Root ReactLenis smooth scroll synchronized with GSAP ticker and ScrollTrigger. */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    let dampedVelocity = 0;

    const onScroll = ({ velocity }: { velocity: number }) => {
      ScrollTrigger.update();
      dampedVelocity += (velocity - dampedVelocity) * 0.12;
      document.documentElement.style.setProperty('--scroll-velocity', dampedVelocity.toFixed(4));
    };

    const onTick = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };

    const lenis = lenisRef.current?.lenis;
    lenis?.on('scroll', onScroll);

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis?.off('scroll', onScroll);
      document.documentElement.style.setProperty('--scroll-velocity', '0');
    };
  }, []);

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{
        autoRaf: false,
        lerp: 0.06,
        wheelMultiplier: 0.85,
        smoothWheel: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
