'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const MAP_SIZE = 256;
const LENS_SIZE = 260;

/** Builds a 256x256 radial red-green displacement map data URL for convex lens distortion. */
function createConvexDisplacementMap(): string {
  const canvas = document.createElement('canvas');
  canvas.width = MAP_SIZE;
  canvas.height = MAP_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imgData = ctx.createImageData(MAP_SIZE, MAP_SIZE);
  const data = imgData.data;
  const half = MAP_SIZE / 2;

  for (let y = 0; y < MAP_SIZE; y += 1) {
    for (let x = 0; x < MAP_SIZE; x += 1) {
      const nx = (x - half) / half;
      const ny = (y - half) / half;
      const dist = Math.hypot(nx, ny);
      const idx = (y * MAP_SIZE + x) * 4;

      if (dist < 1) {
        const falloff = (1 - dist * dist) * (1 - dist);
        const r = Math.round(128 + nx * falloff * 127);
        const g = Math.round(128 + ny * falloff * 127);
        data[idx] = Math.min(255, Math.max(0, r));
        data[idx + 1] = Math.min(255, Math.max(0, g));
      } else {
        data[idx] = 128;
        data[idx + 1] = 128;
      }
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

/** Global SVG <feDisplacementMap> convex lens filter controller synced with GSAP ticker. */
export function BulgeFilterProvider() {
  const feImageRef = useRef<SVGFEImageElement>(null);
  const dispMapRef = useRef<SVGFEDisplacementMapElement>(null);

  useEffect(() => {
    const feImage = feImageRef.current;
    const dispMap = dispMapRef.current;
    if (
      !feImage ||
      !dispMap ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const mapUrl = createConvexDisplacementMap();
    if (!mapUrl) return;
    feImage.setAttribute('href', mapUrl);
    feImage.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', mapUrl);

    let activeEl: HTMLElement | null = null;
    const targetPos = { x: 0, y: 0 };
    const currentPos = { x: 0, y: 0 };
    const dispState = { scale: 0 };

    const setActiveFilter = (el: HTMLElement | null) => {
      if (activeEl && activeEl !== el) {
        activeEl.style.filter = '';
      }
      activeEl = el;
      if (activeEl) {
        activeEl.style.filter = 'url(#fluid-bulge-filter)';
      }
    };

    const handlePointerOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const container = target?.closest<HTMLElement>('.bulge-container') ?? null;
      if (!container || container === activeEl) return;

      const rect = container.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      targetPos.x = lx;
      targetPos.y = ly;
      currentPos.x = lx;
      currentPos.y = ly;

      setActiveFilter(container);
      gsap.to(dispState, {
        scale: 42,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!activeEl) return;
      const rect = activeEl.getBoundingClientRect();
      targetPos.x = e.clientX - rect.left;
      targetPos.y = e.clientY - rect.top;
    };

    const handlePointerOut = (e: PointerEvent) => {
      if (!activeEl) return;
      const related = e.relatedTarget as HTMLElement | null;
      if (related && activeEl.contains(related)) return;

      const leavingEl = activeEl;
      gsap.to(dispState, {
        scale: 0,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
        onComplete: () => {
          if (activeEl === leavingEl) {
            setActiveFilter(null);
          } else {
            leavingEl.style.filter = '';
          }
        },
      });
    };

    const onTick = () => {
      currentPos.x += (targetPos.x - currentPos.x) * 0.12;
      currentPos.y += (targetPos.y - currentPos.y) * 0.12;

      feImage.setAttribute('x', (currentPos.x - LENS_SIZE / 2).toFixed(1));
      feImage.setAttribute('y', (currentPos.y - LENS_SIZE / 2).toFixed(1));
      dispMap.setAttribute('scale', dispState.scale.toFixed(2));
    };

    document.addEventListener('pointerover', handlePointerOver);
    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerout', handlePointerOut);
    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      gsap.killTweensOf(dispState);
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerout', handlePointerOut);
      setActiveFilter(null);
    };
  }, []);

  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
    >
      <defs>
        <filter
          id="fluid-bulge-filter"
          colorInterpolationFilters="sRGB"
          primitiveUnits="userSpaceOnUse"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feFlood floodColor="rgb(128, 128, 128)" result="neutral" />
          <feImage
            ref={feImageRef}
            result="bulgeMap"
            x="0"
            y="0"
            width={LENS_SIZE}
            height={LENS_SIZE}
            preserveAspectRatio="none"
          />
          <feMerge result="fullMap">
            <feMergeNode in="neutral" />
            <feMergeNode in="bulgeMap" />
          </feMerge>
          <feDisplacementMap
            ref={dispMapRef}
            in="SourceGraphic"
            in2="fullMap"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
