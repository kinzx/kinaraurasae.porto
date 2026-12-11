'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Box, Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from 'ogl';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { ShowcaseProject } from '@/lib/projectsData';

const ROOM_HALF = 5;
const ROOM_HEIGHT = 4.6;
const EYE_HEIGHT = 1.65;
const WALK_BOUND = ROOM_HALF - 1.1;
const WALK_SPEED = 4.5;

const GRID_VERTEX = /* glsl */ `
  attribute vec3 position;
  attribute vec2 uv;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GRID_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uBaseColor;
  uniform vec3 uLineColor;
  uniform float uCells;
  void main() {
    vec2 cell = abs(fract(vUv * uCells - 0.5) - 0.5);
    float line = 1.0 - smoothstep(0.0, 0.035, min(cell.x, cell.y));
    float border = step(0.985, max(abs(vUv.x - 0.5) * 2.0, abs(vUv.y - 0.5) * 2.0));
    vec3 color = mix(uBaseColor, uLineColor, max(line * 0.65, border * 0.85));
    gl_FragColor = vec4(color, 1.0);
  }
`;

const POSTER_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tMap;
  uniform float uLoaded;
  void main() {
    if (uLoaded < 0.5) {
      gl_FragColor = vec4(0.12, 0.12, 0.12, 1.0);
      return;
    }
    gl_FragColor = texture2D(tMap, vUv);
  }
`;

const CENTER_CUBE_VERTEX = /* glsl */ `
  attribute vec3 position;
  attribute vec3 normal;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform mat3 normalMatrix;
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CENTER_CUBE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  void main() {
    float light = dot(vNormal, normalize(vec3(0.6, 0.8, 0.5))) * 0.5 + 0.5;
    vec3 col = mix(vec3(0.08, 0.08, 0.1), vec3(0.92, 0.92, 0.9), light);
    gl_FragColor = vec4(col, 1.0);
  }
`;

type MoveKey = 'forward' | 'backward' | 'left' | 'right';

export function CubeWalkClient({ projects }: { projects: ShowcaseProject[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<Record<MoveKey, boolean>>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });
  const poseRef = useRef({ x: 0, z: 2.2, yaw: 0, pitch: 0 });
  const [coords, setCoords] = useState({ x: '0.0', z: '2.2' });

  const resetPose = () => {
    poseRef.current = { x: 0, z: 2.2, yaw: 0, pitch: 0 };
    setCoords({ x: '0.0', z: '2.2' });
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        antialias: true,
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0.02, 0.02, 0.02, 1);
    container.appendChild(gl.canvas);

    const camera = new Camera(gl, { fov: 70, near: 0.1, far: 50 });
    const scene = new Transform();

    const makeGridProgram = (base: [number, number, number], line: [number, number, number], cells: number) =>
      new Program(gl, {
        vertex: GRID_VERTEX,
        fragment: GRID_FRAGMENT,
        cullFace: null,
        uniforms: {
          uBaseColor: { value: base },
          uLineColor: { value: line },
          uCells: { value: cells },
        },
      });

    // Floor & ceiling
    const floor = new Mesh(gl, {
      geometry: new Plane(gl, { width: ROOM_HALF * 2, height: ROOM_HALF * 2 }),
      program: makeGridProgram([0.04, 0.04, 0.045], [0.28, 0.28, 0.3], 10),
    });
    floor.rotation.x = -Math.PI / 2;
    floor.setParent(scene);

    const ceiling = new Mesh(gl, {
      geometry: new Plane(gl, { width: ROOM_HALF * 2, height: ROOM_HALF * 2 }),
      program: makeGridProgram([0.025, 0.025, 0.03], [0.16, 0.16, 0.18], 10),
    });
    ceiling.position.y = ROOM_HEIGHT;
    ceiling.rotation.x = Math.PI / 2;
    ceiling.setParent(scene);

    // 4 Cube walls + 1 framed project poster on each wall
    const wallSpecs: Array<{
      pos: [number, number, number];
      rotY: number;
      posterOffset: [number, number, number];
    }> = [
      { pos: [0, ROOM_HEIGHT / 2, -ROOM_HALF], rotY: 0, posterOffset: [0, ROOM_HEIGHT / 2, -ROOM_HALF + 0.05] },
      { pos: [ROOM_HALF, ROOM_HEIGHT / 2, 0], rotY: -Math.PI / 2, posterOffset: [ROOM_HALF - 0.05, ROOM_HEIGHT / 2, 0] },
      { pos: [0, ROOM_HEIGHT / 2, ROOM_HALF], rotY: Math.PI, posterOffset: [0, ROOM_HEIGHT / 2, ROOM_HALF - 0.05] },
      { pos: [-ROOM_HALF, ROOM_HEIGHT / 2, 0], rotY: Math.PI / 2, posterOffset: [-ROOM_HALF + 0.05, ROOM_HEIGHT / 2, 0] },
    ];

    const wallGeo = new Plane(gl, { width: ROOM_HALF * 2, height: ROOM_HEIGHT });
    const posterGeo = new Plane(gl, { width: 2.6, height: 3.2 });
    const wallProjects = projects.slice(0, 4);

    wallSpecs.forEach((spec, idx) => {
      const wall = new Mesh(gl, {
        geometry: wallGeo,
        program: makeGridProgram([0.055, 0.055, 0.06], [0.2, 0.2, 0.22], 6),
      });
      wall.position.set(...spec.pos);
      wall.rotation.y = spec.rotY;
      wall.setParent(scene);

      const item = wallProjects[idx];
      if (!item) return;

      const texture = new Texture(gl, { generateMipmaps: false });
      const posterProgram = new Program(gl, {
        vertex: GRID_VERTEX,
        fragment: POSTER_FRAGMENT,
        cullFace: null,
        uniforms: {
          tMap: { value: texture },
          uLoaded: { value: 0 },
        },
      });
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.src = item.image;
      img.onload = () => {
        texture.image = img;
        posterProgram.uniforms.uLoaded.value = 1;
      };

      const poster = new Mesh(gl, { geometry: posterGeo, program: posterProgram });
      poster.position.set(...spec.posterOffset);
      poster.rotation.y = spec.rotY;
      poster.setParent(scene);
    });

    // Small floating reference cube in the center for spatial depth
    const centerCube = new Mesh(gl, {
      geometry: new Box(gl, { width: 0.75, height: 0.75, depth: 0.75 }),
      program: new Program(gl, {
        vertex: CENTER_CUBE_VERTEX,
        fragment: CENTER_CUBE_FRAGMENT,
      }),
    });
    centerCube.position.set(0, 1.35, 0);
    centerCube.setParent(scene);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      camera.perspective({ aspect: w / h });
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    // Keyboard walk controls
    const mapKey = (code: string): MoveKey | null => {
      if (code === 'KeyW' || code === 'ArrowUp') return 'forward';
      if (code === 'KeyS' || code === 'ArrowDown') return 'backward';
      if (code === 'KeyA' || code === 'ArrowLeft') return 'left';
      if (code === 'KeyD' || code === 'ArrowRight') return 'right';
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = mapKey(e.code);
      if (k) keysRef.current[k] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = mapKey(e.code);
      if (k) keysRef.current[k] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Drag to look 360
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      gl.canvas.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      poseRef.current.yaw += dx * 0.0045;
      poseRef.current.pitch = Math.max(-1.1, Math.min(1.1, poseRef.current.pitch + dy * 0.0045));
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      gl.canvas.releasePointerCapture?.(e.pointerId);
    };

    gl.canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    let prevTime = performance.now();
    let hudTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const pose = poseRef.current;
      const keys = keysRef.current;
      const forwardInput = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
      const strafeInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

      if (forwardInput !== 0 || strafeInput !== 0) {
        const sin = Math.sin(pose.yaw);
        const cos = Math.cos(pose.yaw);
        const vx = -sin * forwardInput + cos * strafeInput;
        const vz = -cos * forwardInput - sin * strafeInput;
        const len = Math.hypot(vx, vz) || 1;

        pose.x = Math.max(-WALK_BOUND, Math.min(WALK_BOUND, pose.x + (vx / len) * WALK_SPEED * dt));
        pose.z = Math.max(-WALK_BOUND, Math.min(WALK_BOUND, pose.z + (vz / len) * WALK_SPEED * dt));
      }

      camera.position.set(pose.x, EYE_HEIGHT, pose.z);
      camera.rotation.set(pose.pitch, pose.yaw, 0);

      centerCube.rotation.y += dt * 0.65;
      centerCube.rotation.x += dt * 0.35;

      renderer.render({ scene, camera });

      hudTimer += dt;
      if (hudTimer > 0.12) {
        hudTimer = 0;
        setCoords({ x: pose.x.toFixed(1), z: pose.z.toFixed(1) });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      gl.canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
    };
  }, [projects]);

  const bindTouchKey = (key: MoveKey) => ({
    onPointerDown: () => {
      keysRef.current[key] = true;
    },
    onPointerUp: () => {
      keysRef.current[key] = false;
    },
    onPointerLeave: () => {
      keysRef.current[key] = false;
    },
  });

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#050505] text-white select-none">
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Top HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-5 sm:px-8">
        <div className="pointer-events-auto flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.18em] text-white/85 uppercase backdrop-blur-md transition hover:border-white/40 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <Link
            href="/projects"
            className="rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.18em] text-white/75 uppercase backdrop-blur-md transition hover:border-white/40 hover:text-white"
          >
            /Projects
          </Link>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <span className="rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white/75 backdrop-blur-md">
            X:{coords.x} · Z:{coords.z}
          </span>
          <button
            type="button"
            onClick={resetPose}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white/85 uppercase backdrop-blur-md transition hover:border-white/40 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </header>

      {/* Bottom instructions */}
      <div className="pointer-events-none fixed bottom-6 left-5 z-10 rounded-full border border-white/15 bg-black/60 px-4 py-2 font-mono text-[11px] tracking-[0.16em] text-white/75 uppercase backdrop-blur-md sm:left-8">
        Drag to look 360° · WASD / Arrows to walk
      </div>

      {/* Touch / Click D-pad */}
      <div className="fixed right-5 bottom-6 z-10 grid grid-cols-3 gap-1.5 sm:right-8">
        <div />
        <button
          type="button"
          aria-label="Walk forward"
          {...bindTouchKey('forward')}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-black/70 font-mono text-xs text-white/90 backdrop-blur-md active:bg-white active:text-black"
        >
          W
        </button>
        <div />
        <button
          type="button"
          aria-label="Walk left"
          {...bindTouchKey('left')}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-black/70 font-mono text-xs text-white/90 backdrop-blur-md active:bg-white active:text-black"
        >
          A
        </button>
        <button
          type="button"
          aria-label="Walk backward"
          {...bindTouchKey('backward')}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-black/70 font-mono text-xs text-white/90 backdrop-blur-md active:bg-white active:text-black"
        >
          S
        </button>
        <button
          type="button"
          aria-label="Walk right"
          {...bindTouchKey('right')}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-black/70 font-mono text-xs text-white/90 backdrop-blur-md active:bg-white active:text-black"
        >
          D
        </button>
      </div>
    </main>
  );
}
