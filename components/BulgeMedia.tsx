'use client';

import { useEffect, useRef, useState } from 'react';
import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import gsap from 'gsap';

interface BulgeMediaProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  strength?: number;
  radius?: number;
  chromatic?: number;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexture;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uStrength;
  uniform float uRadius;
  uniform float uChromatic;
  uniform float uAspect;
  uniform float uVelocity;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;

    // Aspect-corrected space so the radial lens is always circular
    vec2 aspectUv = vec2(uv.x * uAspect, uv.y);
    vec2 aspectMouse = vec2(uMouse.x * uAspect, uMouse.y);

    vec2 delta = aspectUv - aspectMouse;
    float dist = length(delta);
    float bulge = smoothstep(uRadius, 0.0, dist);
    vec2 dir = dist > 0.0001 ? delta / dist : vec2(0.0);

    // Pull UVs toward cursor to create convex 3D glass magnification
    vec2 lensOffset = dir * bulge * uStrength * uHover;
    lensOffset.x /= max(uAspect, 0.001);

    // Subtle vertical wave driven by Lenis scroll velocity
    float wave = sin(uv.y * 10.0) * clamp(uVelocity * 0.0004, -0.012, 0.012);
    vec2 sampleUv = clamp(uv - lensOffset + vec2(0.0, wave), 0.001, 0.999);

    // Chromatic aberration stronger along the curved lens rim
    float edgeFactor = bulge * (1.0 - bulge * 0.6) * uHover;
    vec2 chromaShift = dir * uChromatic * edgeFactor;
    chromaShift.x /= max(uAspect, 0.001);

    float r = texture2D(uTexture, clamp(sampleUv + chromaShift, 0.001, 0.999)).r;
    vec4 base = texture2D(uTexture, sampleUv);
    float b = texture2D(uTexture, clamp(sampleUv - chromaShift, 0.001, 0.999)).b;

    gl_FragColor = vec4(r, base.g, b, base.a);
  }
`;

/** WebGL GLSL radial bulge + chromatic aberration media surface synced to GSAP ticker & Lenis. */
export function BulgeMedia({
  src,
  alt,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  strength = 0.38,
  radius = 0.48,
  chromatic = 0.015,
}: BulgeMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let renderer: Renderer | null = null;
    try {
      renderer = new Renderer({
        alpha: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    if (!gl) return;

    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    container.appendChild(canvas);

    const texture = new Texture(gl, {
      generateMipmaps: true,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    });

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => {
      texture.image = img;
      setWebglReady(true);
    };

    const targetMouse = { x: 0.5, y: 0.5 };
    const currentMouse = { x: 0.5, y: 0.5 };
    const hoverState = { value: 0 };

    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      transparent: true,
      uniforms: {
        uTexture: { value: texture },
        uMouse: { value: [0.5, 0.5] },
        uHover: { value: 0 },
        uStrength: { value: strength },
        uRadius: { value: radius },
        uChromatic: { value: chromatic },
        uAspect: { value: 1 },
        uVelocity: { value: 0 },
      },
    });

    const geometry = new Triangle(gl);
    const mesh = new Mesh(gl, { geometry, program });

    const updateSize = () => {
      if (!renderer) return;
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      renderer.setSize(width, height);
      program.uniforms.uAspect.value = width / height;
    };

    updateSize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    resizeObserver?.observe(container);

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetMouse.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      targetMouse.y = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    };

    const onMouseEnter = (e: MouseEvent) => {
      onMouseMove(e);
      gsap.to(hoverState, {
        value: 1,
        duration: 0.65,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    const onMouseLeave = () => {
      gsap.to(hoverState, {
        value: 0,
        duration: 0.85,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    container.addEventListener('mouseenter', onMouseEnter);
    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('mouseleave', onMouseLeave);

    const renderTick = () => {
      if (!renderer || !texture.image) return;
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.1;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.1;

      const rawVel = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--scroll-velocity') || '0',
      );

      program.uniforms.uMouse.value[0] = currentMouse.x;
      program.uniforms.uMouse.value[1] = currentMouse.y;
      program.uniforms.uHover.value = hoverState.value;
      program.uniforms.uVelocity.value = Number.isFinite(rawVel) ? rawVel : 0;

      renderer.render({ scene: mesh });
    };

    gsap.ticker.add(renderTick);

    return () => {
      gsap.ticker.remove(renderTick);
      gsap.killTweensOf(hoverState);
      resizeObserver?.disconnect();
      container.removeEventListener('mouseenter', onMouseEnter);
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('mouseleave', onMouseLeave);
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      setWebglReady(false);
    };
  }, [src, strength, radius, chromatic]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      {/* SEO & screen-reader fallback image; hidden once WebGL canvas takes over */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className={`${imgClassName} ${webglReady ? 'pointer-events-none opacity-0' : ''}`}
      />
    </div>
  );
}
