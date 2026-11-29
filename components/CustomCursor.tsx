'use client';

import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [role="button"]';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return;

    const dot = dotRef.current;
    if (!dot) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let currentScale = 1;
    let targetScale = 1;
    let visible = false;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.25;
      currentY += (targetY - currentY) * 0.25;
      currentScale += (targetScale - currentScale) * 0.22;

      dot.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${currentScale})`;
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
        dot.style.opacity = '1';
      }
      const isInteractive = Boolean((e.target as Element | null)?.closest(INTERACTIVE_SELECTOR));
      targetScale = isInteractive ? 2 : 1;
    };

    const onPointerDown = () => {
      targetScale = 0.75;
    };

    const onPointerUp = (e: PointerEvent) => {
      const isInteractive = Boolean((e.target as Element | null)?.closest(INTERACTIVE_SELECTOR));
      targetScale = isInteractive ? 2 : 1;
    };

    const onPointerLeave = () => {
      visible = false;
      dot.style.opacity = '0';
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      data-testid="custom-cursor"
      className="pointer-events-none fixed top-0 left-0 z-[9999] h-3 w-3 rounded-full bg-white opacity-0 mix-blend-difference transition-opacity duration-150 will-change-transform"
    />
  );
}
