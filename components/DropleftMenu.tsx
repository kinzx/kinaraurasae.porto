'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { TransitionLink } from '@/components/TransitionLink';

const menuItems = [
  { label: 'ABOUT', href: '/about' },
  { label: 'PROJECT', href: '/projects' },
  { label: 'CONTACT', href: '/contact' },
];

/** Floating Dropleft hover menu driven by an interruptible GSAP timeline. */
export function DropleftMenu() {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    if (
      !root ||
      !panel ||
      !trigger ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      const items = panel.querySelectorAll('.dropleft-item');
      gsap.set(panel, {
        autoAlpha: 0,
        scale: 0.86,
        x: 16,
        y: 8,
        transformOrigin: '100% 100%',
      });
      gsap.set(items, { y: 14, opacity: 0 });

      const tl = gsap.timeline({ paused: true });
      tl.to(trigger, {
        autoAlpha: 0,
        scale: 0.82,
        duration: 0.22,
        ease: 'power2.inOut',
      })
        .to(
          panel,
          {
            autoAlpha: 1,
            scale: 1,
            x: 0,
            y: 0,
            duration: 0.42,
            ease: 'power3.out',
          },
          0.04,
        )
        .to(
          items,
          {
            y: 0,
            opacity: 1,
            duration: 0.34,
            stagger: 0.045,
            ease: 'power3.out',
          },
          0.12,
        );

      tlRef.current = tl;
    }, root);

    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      tlRef.current = null;
      ctx.revert();
    };
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpen = () => {
    clearCloseTimer();
    setOpen(true);
    tlRef.current?.timeScale(1).play();
  };

  const handleScheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      setHovered(null);
      tlRef.current?.timeScale(1.25).reverse();
    }, 90);
  };

  return (
    <div
      ref={rootRef}
      onMouseLeave={handleScheduleClose}
      className={`fixed right-6 bottom-6 z-40 sm:right-10 sm:bottom-10 ${
        open ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div className="relative flex items-end justify-end">
        {/* Expanded black Dropleft panel */}
        <nav
          ref={panelRef}
          id="dropleft-menu"
          aria-label="Dropleft navigation"
          aria-hidden={!open}
          onMouseEnter={handleOpen}
          className={`w-[240px] rounded-[5px] bg-black p-2 shadow-2xl ring-1 ring-white/15 sm:w-[289px] ${
            open ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <ul className="flex flex-col gap-1">
            {menuItems.map((item) => {
              const isHighlighted = hovered === item.label;
              return (
                <li key={item.label} className="dropleft-item">
                  <TransitionLink
                    href={item.href}
                    transitionLabel={item.label}
                    tabIndex={open ? 0 : -1}
                    onClick={() => {
                      clearCloseTimer();
                      setOpen(false);
                      tlRef.current?.reverse();
                    }}
                    onMouseEnter={() => setHovered(item.label)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => {
                      handleOpen();
                      setHovered(item.label);
                    }}
                    onBlur={() => setHovered(null)}
                    className={`block rounded-[5px] px-4 py-2.5 font-sans text-3xl leading-tight font-normal tracking-tight transition-all duration-200 ease-out sm:text-[40px] ${
                      isHighlighted
                        ? 'translate-x-1 bg-[#F7F7EF] text-black'
                        : 'bg-transparent text-white'
                    }`}
                  >
                    {item.label}
                  </TransitionLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Hamburger trigger pinned at bottom-right */}
        <button
          ref={triggerRef}
          type="button"
          onMouseEnter={handleOpen}
          onClick={handleOpen}
          onFocus={handleOpen}
          aria-expanded={open}
          aria-controls="dropleft-menu"
          aria-label="Open dropleft menu"
          tabIndex={open ? -1 : 0}
          className={`absolute right-0 bottom-0 flex h-12 w-20 shrink-0 flex-col items-center justify-center gap-1.5 rounded-[6px] bg-[#D9D9D9] px-3 shadow-lg transition-transform duration-200 ease-out hover:scale-105 active:scale-95 sm:h-[58px] sm:w-[96px] ${
            open ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <span className="block h-[3px] w-full bg-black" />
          <span className="block h-[3px] w-full bg-black" />
          <span className="block h-[3px] w-full bg-black" />
          <span className="block h-[3px] w-full bg-black" />
        </button>
      </div>
    </div>
  );
}
