'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface PageLoadingOverlayProps {
  wordmarkSrc: string;
  wordmarkAlt: string;
  japaneseLabel: string;
  ariaLabel: string;
  wordmarkWidth?: number;
  wordmarkHeight?: number;
}

/** Full-screen dark loading overlay matching FigCraft Loading-*-r frames. */
export function PageLoadingOverlay({
  wordmarkSrc,
  wordmarkAlt,
  japaneseLabel,
  ariaLabel,
  wordmarkWidth = 515,
  wordmarkHeight = 116,
}: PageLoadingOverlayProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window !== 'undefined') {
      const win = window as Window & { __skipNextPageLoader?: boolean };
      if (win.__skipNextPageLoader) {
        win.__skipNextPageLoader = false;
        return false;
      }
    }
    return true;
  });

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, prefersReducedMotion ? 150 : 1200);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={ariaLabel}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setVisible(false)}
          role="status"
          aria-label={ariaLabel}
          className="fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-center bg-[#050505] px-6 select-none"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="flex flex-col items-center"
          >
            <Image
              src={wordmarkSrc}
              alt={wordmarkAlt}
              width={wordmarkWidth}
              height={wordmarkHeight}
              priority
              className="h-auto w-[min(78vw,460px)]"
            />

            <svg
              viewBox="0 0 110 110"
              className="mt-10 h-20 w-20 sm:h-24 sm:w-24"
              aria-hidden="true"
            >
              <polygon points="55,10 100,96 10,96" fill="none" stroke="#FFFFFF" strokeWidth="2" />
            </svg>

            <p className="mt-4 font-sans text-base tracking-[0.06em] text-white italic">025</p>
            <p className="mt-1 font-sans text-base tracking-[0.06em] text-white/90">
              {japaneseLabel}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
