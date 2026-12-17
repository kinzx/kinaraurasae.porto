'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Box, Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from 'ogl';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { SiteMicroFooter } from '@/components/SiteMicroFooter';
import type { ShowcaseProject } from '@/lib/projectsData';

// Room dimensions (meters): cozy bedroom matching the reference photo
const HALF_X = 2.15;
const HALF_Z = 2.9;
const ROOM_H = 3.15;
const EYE_HEIGHT = 1.48;
const WALK_BOUND_X = HALF_X - 0.55;
const WALK_BOUND_Z = HALF_Z - 0.55;
const WALK_SPEED = 3.2;

const LIT_VERTEX = /* glsl */ `
  attribute vec3 position;
  attribute vec3 normal;
  attribute vec2 uv;
  uniform mat4 modelMatrix;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform mat3 normalMatrix;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LIT_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform vec3 uEmissive;
  uniform sampler2D tMap;
  uniform float uHasMap;

  void main() {
    vec3 base = uHasMap > 0.5 ? texture2D(tMap, vUv).rgb : uColor;

    // Warm lamp at (1.15, 2.25, -2.65) + soft daylight from left glass door (-2.15, 1.5, -0.4)
    vec3 lampPos = vec3(1.15, 2.25, -2.65);
    vec3 toLamp = lampPos - vWorldPos;
    float lampDist = length(toLamp);
    float lampAtten = 1.0 / (1.0 + 0.28 * lampDist * lampDist);

    vec3 sunPos = vec3(-2.4, 1.8, -0.3);
    vec3 toSun = sunPos - vWorldPos;
    float sunDist = length(toSun);
    float sunAtten = 1.0 / (1.0 + 0.14 * sunDist * sunDist);

    vec3 n = normalize(vNormal);
    float hemi = n.y * 0.14 + 0.48;
    float lampDiff = max(dot(n, normalize(toLamp)), 0.0) * lampAtten * 0.95;
    float sunDiff = max(dot(n, normalize(toSun)), 0.0) * sunAtten * 0.85;

    vec3 light = vec3(0.42, 0.43, 0.46) * hemi
               + vec3(1.0, 0.82, 0.56) * lampDiff
               + vec3(0.88, 0.96, 1.0) * sunDiff;

    vec3 col = base * clamp(light, 0.28, 1.35) + uEmissive;
    gl_FragColor = vec4(col, 1.0);
  }
`;

type MoveKey = 'forward' | 'backward' | 'left' | 'right';

function makeCanvasTexture(
  gl: Renderer['gl'],
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const tex = new Texture(gl, { generateMipmaps: false });
  tex.image = canvas;
  return tex;
}

export function CubeWalkClient({ projects: _projects }: { projects?: ShowcaseProject[] }) {
  void _projects;
  const containerRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<Record<MoveKey, boolean>>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });
  // Start near foot of bed looking toward the cinderblock wall, red painting, lamp & desk
  const poseRef = useRef({ x: -0.1, z: 2.15, yaw: 0.04, pitch: -0.04 });
  const [coords, setCoords] = useState({ x: '-0.1', z: '2.2' });
  const [locked, setLocked] = useState(false);

  const resetPose = () => {
    poseRef.current = { x: -0.1, z: 2.15, yaw: 0.04, pitch: -0.04 };
    setCoords({ x: '-0.1', z: '2.2' });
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
    gl.clearColor(0.08, 0.09, 0.1, 1);
    container.appendChild(gl.canvas);

    const camera = new Camera(gl, { fov: 68, near: 0.08, far: 40 });
    const scene = new Transform();

    const dummyTex = new Texture(gl);
    const makeMat = (
      color: [number, number, number],
      opts?: { emissive?: [number, number, number]; map?: Texture; doubleSided?: boolean },
    ) =>
      new Program(gl, {
        vertex: LIT_VERTEX,
        fragment: LIT_FRAGMENT,
        cullFace: opts?.doubleSided ? null : gl.BACK,
        uniforms: {
          uColor: { value: color },
          uEmissive: { value: opts?.emissive ?? [0, 0, 0] },
          tMap: { value: opts?.map ?? dummyTex },
          uHasMap: { value: opts?.map ? 1 : 0 },
        },
      });

    const addBox = (
      size: [number, number, number],
      pos: [number, number, number],
      color: [number, number, number],
      opts?: {
        rot?: [number, number, number];
        emissive?: [number, number, number];
        map?: Texture;
      },
    ) => {
      const mesh = new Mesh(gl, {
        geometry: new Box(gl, { width: size[0], height: size[1], depth: size[2] }),
        program: makeMat(color, opts),
      });
      mesh.position.set(...pos);
      if (opts?.rot) mesh.rotation.set(...opts.rot);
      mesh.setParent(scene);
      return mesh;
    };

    const addPlane = (
      size: [number, number],
      pos: [number, number, number],
      rot: [number, number, number],
      color: [number, number, number],
      opts?: { map?: Texture; emissive?: [number, number, number]; doubleSided?: boolean },
    ) => {
      const mesh = new Mesh(gl, {
        geometry: new Plane(gl, { width: size[0], height: size[1] }),
        program: makeMat(color, { ...opts, doubleSided: opts?.doubleSided ?? true }),
      });
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      mesh.setParent(scene);
      return mesh;
    };

    // Procedural textures for bedroom realism
    const blockWallTex = makeCanvasTexture(gl, 512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#cfcdc7';
      ctx.fillRect(0, 0, w, h);
      const rows = 12;
      const cols = 6;
      const bh = h / rows;
      const bw = w / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (bw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const shade = 212 + ((r * 7 + c * 13) % 14);
          ctx.fillStyle = `rgb(${shade}, ${shade - 2}, ${shade - 6})`;
          ctx.fillRect(c * bw + offset + 2, r * bh + 2, bw - 4, bh - 4);
        }
      }
    });

    const redPaintingTex = makeCanvasTexture(gl, 256, 384, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#9e1c1c');
      grad.addColorStop(0.5, '#c12727');
      grad.addColorStop(1, '#7a1212');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(20, 8, 8, 0.72)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(42, 36);
      ctx.bezierCurveTo(190, 95, 55, 220, 200, 320);
      ctx.stroke();
      ctx.fillStyle = 'rgba(25, 10, 10, 0.65)';
      ctx.beginPath();
      ctx.arc(168, 178, 22, 0, Math.PI * 2);
      ctx.arc(96, 325, 18, 0, Math.PI * 2);
      ctx.fill();
    });

    const babyPhotoTex = makeCanvasTexture(gl, 256, 192, (ctx, w, h) => {
      ctx.fillStyle = '#e7e4dc';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#5a5047';
      ctx.fillRect(26, 22, w - 52, h - 44);
      ctx.fillStyle = '#f2c8a2';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 - 4, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d241e';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 - 20, 30, Math.PI, Math.PI * 2);
      ctx.fill();
    });

    const gardenWindowTex = makeCanvasTexture(gl, 512, 512, (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#d8f0f6');
      sky.addColorStop(0.55, '#eef8f2');
      sky.addColorStop(1, '#849e72');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      // Tropical green foliage outside balcony
      const greens = ['#4e8c3f', '#66a94e', '#3c7231', '#84bf63'];
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = greens[i % greens.length];
        ctx.beginPath();
        ctx.ellipse(
          ((i * 73) % (w * 0.72)),
          140 + ((i * 59) % (h - 160)),
          28 + (i % 4) * 14,
          14 + (i % 3) * 8,
          (i % 5) * 0.4,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      // Balcony deck slats
      ctx.fillStyle = '#8b7355';
      for (let y = 390; y < h; y += 16) {
        ctx.fillRect(0, y, w, 10);
      }
      // Sliding glass aluminum mullions
      ctx.fillStyle = '#cfd3d6';
      ctx.fillRect(w * 0.34, 0, 14, h);
      ctx.fillRect(w * 0.68, 0, 14, h);
      ctx.fillRect(0, h * 0.48, w, 12);
    });

    // 1. Room Shell: Floor, Ceiling, Back Cinderblock Wall, Right Plaster Wall, Left Glass Door, Front Wall
    addPlane([HALF_X * 2, HALF_Z * 2], [0, 0, 0], [-Math.PI / 2, 0, 0], [0.22, 0.24, 0.27]); // Grey carpet
    addPlane([HALF_X * 2, HALF_Z * 2], [0, ROOM_H, 0], [Math.PI / 2, 0, 0], [0.84, 0.83, 0.8]); // Ceiling
    addPlane([HALF_X * 2, ROOM_H], [0, ROOM_H / 2, -HALF_Z], [0, 0, 0], [0.85, 0.84, 0.82], {
      map: blockWallTex,
    }); // Back cinderblock wall
    addPlane([HALF_Z * 2, ROOM_H], [HALF_X, ROOM_H / 2, 0], [0, -Math.PI / 2, 0], [0.86, 0.85, 0.82]); // Right wall
    addPlane([HALF_Z * 2, ROOM_H], [-HALF_X, ROOM_H / 2, 0], [0, Math.PI / 2, 0], [0.95, 0.98, 0.96], {
      map: gardenWindowTex,
      emissive: [0.16, 0.19, 0.17],
    }); // Left glass sliding door
    addPlane([HALF_X * 2, ROOM_H], [0, ROOM_H / 2, HALF_Z], [0, Math.PI, 0], [0.8, 0.79, 0.76]); // Behind camera wall

    // Curtains flanking the left glass door
    addBox([0.16, ROOM_H - 0.1, 0.38], [-HALF_X + 0.09, ROOM_H / 2, -HALF_Z + 0.25], [0.58, 0.47, 0.4]);
    addBox([0.16, ROOM_H - 0.1, 0.38], [-HALF_X + 0.09, ROOM_H / 2, HALF_Z - 0.25], [0.58, 0.47, 0.4]);

    // 2. Orange Floor Mattress + Pillows & Bolsters (exact layout from photo)
    addBox([2.15, 0.22, 2.55], [-0.45, 0.11, 0.85], [0.89, 0.42, 0.2]); // Orange mattress
    addBox([0.85, 0.14, 0.45], [-0.88, 0.27, 1.85], [0.9, 0.46, 0.24]); // Orange pillow front-left
    addBox([0.82, 0.15, 0.44], [-0.05, 0.28, 1.75], [0.15, 0.16, 0.18]); // Black pillow front-right
    addBox([0.24, 0.2, 0.95], [-1.32, 0.28, 1.15], [0.88, 0.44, 0.22], { rot: [0, 0.2, 0] }); // Orange bolster left
    addBox([1.05, 0.2, 0.28], [-0.28, 0.28, -0.1], [0.14, 0.15, 0.17]); // Black bolster back

    // 3. Back Wall (-Z): AC unit, Red Painting, Diamond Lamp, Framed Baby Photo, Bags, Chair
    addBox([0.92, 0.26, 0.2], [0, ROOM_H - 0.18, -HALF_Z + 0.11], [0.9, 0.9, 0.88]); // AC Unit
    addBox([0.92, 1.25, 0.04], [-0.02, 2.15, -HALF_Z + 0.03], [0.65, 0.14, 0.14], {
      map: redPaintingTex,
    }); // Red painting
    addBox([0.52, 0.4, 0.03], [1.05, 1.88, -HALF_Z + 0.025], [0.88, 0.87, 0.85], {
      map: babyPhotoTex,
    }); // Framed baby photo

    // Diamond wall lamp + warm glowing bulb
    addBox([0.04, 0.28, 0.28], [1.05, 2.48, -HALF_Z + 0.15], [0.12, 0.12, 0.13]); // Lamp bracket
    addBox([0.11, 0.13, 0.11], [1.05, 2.28, -HALF_Z + 0.22], [1.0, 0.92, 0.65], {
      emissive: [0.95, 0.82, 0.45],
    }); // Glowing bulb

    // Photo collage + hanging bags on back-left wall
    addBox([0.48, 0.34, 0.02], [-1.02, 1.85, -HALF_Z + 0.02], [0.82, 0.84, 0.8]);
    addBox([0.28, 0.38, 0.12], [-0.72, 1.15, -HALF_Z + 0.08], [0.14, 0.14, 0.16]); // Black backpack 1
    addBox([0.28, 0.38, 0.12], [-0.25, 1.15, -HALF_Z + 0.08], [0.16, 0.16, 0.18]); // Black backpack 2
    addBox([0.22, 0.24, 0.09], [-1.22, 1.0, -HALF_Z + 0.06], [0.64, 0.58, 0.48]); // Beige bag

    // White chair in front of back wall
    addBox([0.52, 0.06, 0.48], [0.35, 0.44, -HALF_Z + 0.42], [0.48, 0.18, 0.16]); // Seat cushion
    addBox([0.54, 0.44, 0.06], [0.35, 0.68, -HALF_Z + 0.19], [0.84, 0.83, 0.8]); // Backrest
    addBox([0.06, 0.44, 0.06], [0.12, 0.22, -HALF_Z + 0.22], [0.84, 0.83, 0.8]);
    addBox([0.06, 0.44, 0.06], [0.58, 0.22, -HALF_Z + 0.22], [0.84, 0.83, 0.8]);
    addBox([0.06, 0.44, 0.06], [0.12, 0.22, -HALF_Z + 0.62], [0.84, 0.83, 0.8]);
    addBox([0.06, 0.44, 0.06], [0.58, 0.22, -HALF_Z + 0.62], [0.84, 0.83, 0.8]);

    // 4. Right Wall (+X): Desk, Laptop, Under-desk Shelf, Wall Sketchboard
    addBox([0.66, 0.05, 1.28], [HALF_X - 0.35, 0.76, -1.65], [0.72, 0.58, 0.44]); // Desk top
    addBox([0.05, 0.76, 0.05], [HALF_X - 0.64, 0.38, -2.24], [0.86, 0.86, 0.86]); // Desk leg
    addBox([0.05, 0.76, 0.05], [HALF_X - 0.64, 0.38, -1.06], [0.86, 0.86, 0.86]); // Desk leg
    addBox([0.45, 0.42, 0.55], [HALF_X - 0.32, 0.21, -1.5], [0.16, 0.16, 0.18]); // Under-desk shelf
    addBox([0.28, 0.2, 0.36], [HALF_X - 0.34, 0.9, -1.95], [0.2, 0.21, 0.24], {
      rot: [0, 0, -0.25],
    }); // Laptop on stand
    addBox([0.26, 0.04, 0.34], [HALF_X - 0.34, 0.81, -1.35], [0.28, 0.29, 0.32]); // Second laptop / tablet
    addBox([0.02, 0.62, 0.55], [HALF_X - 0.02, 1.25, -0.58], [0.15, 0.15, 0.16]); // Sketchboard on right wall
    addBox([0.03, 0.48, 0.42], [HALF_X - 0.03, 1.25, -0.58], [0.92, 0.91, 0.88]); // Sketches paper

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      camera.perspective({ aspect: w / h });
    };
    handleResize();
    window.addEventListener('resize', handleResize);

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

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerLockChange = () => {
      setLocked(document.pointerLockElement === gl.canvas);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && document.pointerLockElement !== gl.canvas) {
        gl.canvas.requestPointerLock?.();
      }
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (document.pointerLockElement === gl.canvas) {
        poseRef.current.yaw -= e.movementX * 0.0024;
        poseRef.current.pitch = Math.max(-1.05, Math.min(1.05, poseRef.current.pitch - e.movementY * 0.0024));
        return;
      }
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      poseRef.current.yaw += dx * 0.0045;
      poseRef.current.pitch = Math.max(-1.05, Math.min(1.05, poseRef.current.pitch + dy * 0.0045));
    };

    const onPointerUp = () => {
      dragging = false;
    };

    document.addEventListener('pointerlockchange', onPointerLockChange);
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

        pose.x = Math.max(-WALK_BOUND_X, Math.min(WALK_BOUND_X, pose.x + (vx / len) * WALK_SPEED * dt));
        pose.z = Math.max(-WALK_BOUND_Z, Math.min(WALK_BOUND_Z, pose.z + (vz / len) * WALK_SPEED * dt));
      }

      camera.position.set(pose.x, EYE_HEIGHT, pose.z);
      camera.rotation.set(pose.pitch, pose.yaw, 0);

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
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      gl.canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (document.pointerLockElement === gl.canvas) {
        document.exitPointerLock?.();
      }
      if (gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
    };
  }, []);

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
    <main className="relative h-screen w-screen overflow-hidden bg-[#0e1012] text-white select-none">
      <div ref={containerRef} className="h-full w-full cursor-crosshair" />

      {/* Center crosshair when pointer-locked */}
      {locked && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-1/2 left-1/2 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80 bg-white/40"
        />
      )}

      {/* Top minimal navigation */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8">
        <div className="pointer-events-auto flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 border border-white/20 bg-[#111111]/85 px-3 py-1.5 font-sans text-[10px] tracking-[0.18em] text-white/80 uppercase backdrop-blur-sm transition-colors hover:border-[#D9381E] hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>HOME</span>
          </Link>
          <Link
            href="/projects"
            className="border border-white/20 bg-[#111111]/85 px-3 py-1.5 font-sans text-[10px] tracking-[0.18em] text-white/75 uppercase backdrop-blur-sm transition-colors hover:border-[#D9381E] hover:text-white"
          >
            /PROJECTS
          </Link>
        </div>

        <span className="border border-white/15 bg-[#111111]/85 px-3 py-1.5 font-sans text-[10px] tracking-[0.18em] text-white/65 uppercase backdrop-blur-sm">
          X:{coords.x} &middot; Z:{coords.z}
        </span>
      </header>

      {/* Bottom Swiss Editorial HUD (matching /projects) */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col gap-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-5 pt-8 pb-4 sm:px-8 sm:pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xs border-l border-[#D9381E] pl-3">
            <p className="font-sans text-[10px] tracking-[0.2em] text-[#D9381E] uppercase">
              01 {'//'} STUDIO ROOM.
            </p>
            <p className="mt-0.5 truncate font-sans text-xs text-white/65">
              {locked ? 'Cursor Locked · First-Person Walk' : 'Spatial Bedroom Archive · 360° View'}
            </p>
          </div>

          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
            <span className="hidden font-sans text-[10px] tracking-[0.18em] text-white/40 uppercase lg:inline">
              {locked
                ? 'MOVE MOUSE TO LOOK · ESC TO UNLOCK · WASD TO WALK'
                : 'CLICK ROOM TO LOCK CURSOR · WASD TO WALK'}
            </span>

            <div className="inline-flex items-center border border-white/20 bg-[#111111]/85 backdrop-blur-sm">
              <button
                type="button"
                aria-label="Walk left"
                {...bindTouchKey('left')}
                className="px-2.5 py-1.5 font-sans text-[10px] font-bold tracking-wider text-white/80 transition-colors hover:bg-white hover:text-black active:bg-white active:text-black"
              >
                A
              </button>
              <button
                type="button"
                aria-label="Walk forward"
                {...bindTouchKey('forward')}
                className="border-x border-white/15 px-2.5 py-1.5 font-sans text-[10px] font-bold tracking-wider text-white/80 transition-colors hover:bg-white hover:text-black active:bg-white active:text-black"
              >
                W
              </button>
              <button
                type="button"
                aria-label="Walk backward"
                {...bindTouchKey('backward')}
                className="border-r border-white/15 px-2.5 py-1.5 font-sans text-[10px] font-bold tracking-wider text-white/80 transition-colors hover:bg-white hover:text-black active:bg-white active:text-black"
              >
                S
              </button>
              <button
                type="button"
                aria-label="Walk right"
                {...bindTouchKey('right')}
                className="px-2.5 py-1.5 font-sans text-[10px] font-bold tracking-wider text-white/80 transition-colors hover:bg-white hover:text-black active:bg-white active:text-black"
              >
                D
              </button>
            </div>

            <button
              type="button"
              onClick={resetPose}
              className="inline-flex items-center gap-1.5 border border-white/20 bg-[#111111]/85 px-3 py-1.5 font-sans text-[10px] tracking-[0.18em] text-white/80 uppercase backdrop-blur-sm transition-colors hover:border-[#D9381E] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>RESET VIEW</span>
            </button>
          </div>
        </div>

        <SiteMicroFooter
          variant="dark"
          className="pointer-events-auto border-t border-white/10 pt-2.5"
        />
      </footer>
    </main>
  );
}
