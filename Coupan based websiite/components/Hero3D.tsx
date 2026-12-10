'use client';

import { useEffect, useRef } from 'react';
import {
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { gsap } from 'gsap';

interface TicketSpec {
  title: string;
  sub: string;
  body: string;
  ink: string;
  accent: string;
  qr?: boolean;
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  phase: number;
}

const TICKETS: TicketSpec[] = [
  {
    title: '20% OFF',
    sub: 'Wood-fired pizza',
    body: '#c2410c',
    ink: '#ffffff',
    accent: '#fed7aa',
    pos: [-0.2, 0.55, 0.4],
    rot: [0.08, 0.22, -0.1],
    scale: 1.15,
    phase: 0,
  },
  {
    title: 'FREE',
    sub: '2nd coffee on us',
    body: '#fff4eb',
    ink: '#9a3412',
    accent: '#c2410c',
    pos: [1.9, 1.7, -0.6],
    rot: [-0.1, -0.3, 0.14],
    scale: 0.9,
    phase: 1.4,
  },
  {
    title: '₹100 OFF',
    sub: 'Min bill ₹500',
    body: '#15803d',
    ink: '#ffffff',
    accent: '#bbf7d0',
    pos: [-2, -1.2, -0.3],
    rot: [0.12, 0.34, 0.12],
    scale: 0.95,
    phase: 2.6,
  },
  {
    title: 'BUY 1 GET 1',
    sub: 'Fresh bakes',
    body: '#b45309',
    ink: '#ffffff',
    accent: '#fde68a',
    pos: [2.1, -0.9, 0.2],
    rot: [-0.06, -0.26, -0.12],
    scale: 0.85,
    phase: 3.8,
  },
  {
    title: 'SCAN',
    sub: 'Show at the counter',
    body: '#1c1917',
    ink: '#ffffff',
    accent: '#fb923c',
    qr: true,
    pos: [-2.3, 1.7, -1.1],
    rot: [0.05, 0.4, 0.2],
    scale: 0.75,
    phase: 5,
  },
];

const W = 2.4;
const H = 1.3;
const DEPTH = 0.09;

/** Ticket outline: rounded rectangle with a semicircle punched out of each side. */
function ticketShape(): Shape {
  const r = 0.12;
  const n = 0.13;
  const x = W / 2;
  const y = H / 2;
  const s = new Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, -n);
  s.absarc(x, 0, n, -Math.PI / 2, Math.PI / 2, true);
  s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, n);
  s.absarc(-x, 0, n, Math.PI / 2, -Math.PI / 2, true);
  s.lineTo(-x, -y + r);
  s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}

function faceTexture(t: TicketSpec): CanvasTexture {
  const cw = 1024;
  const ch = Math.round((cw * H) / W);
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const g = c.getContext('2d')!;
  const font = '"Inter","Segoe UI",system-ui,sans-serif';

  g.fillStyle = t.accent;
  g.globalAlpha = 0.16;
  g.beginPath();
  g.arc(cw * 0.86, ch * 0.18, ch * 0.5, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;

  // perforation line
  g.strokeStyle = t.accent;
  g.globalAlpha = 0.7;
  g.lineWidth = 5;
  g.setLineDash([16, 14]);
  g.beginPath();
  g.moveTo(cw * 0.72, ch * 0.12);
  g.lineTo(cw * 0.72, ch * 0.88);
  g.stroke();
  g.setLineDash([]);
  g.globalAlpha = 1;

  g.textBaseline = 'middle';
  g.fillStyle = t.ink;
  g.font = `800 ${t.title.length > 8 ? 104 : 134}px ${font}`;
  g.fillText(t.title, cw * 0.07, ch * 0.42, cw * 0.6);
  g.font = `600 44px ${font}`;
  g.globalAlpha = 0.85;
  g.fillText(t.sub, cw * 0.07, ch * 0.74, cw * 0.6);
  g.globalAlpha = 1;

  // right stub: QR-like pattern or CODE label
  const sx = cw * 0.76;
  const sy = ch * 0.2;
  const sz = ch * 0.6;
  if (t.qr) {
    const cells = 9;
    const cs = sz / cells;
    g.fillStyle = '#ffffff';
    g.fillRect(sx - 8, sy - 8, sz + 16, sz + 16);
    g.fillStyle = '#1c1917';
    let seed = 7;
    for (let i = 0; i < cells; i++) {
      for (let j = 0; j < cells; j++) {
        seed = (seed * 9301 + 49297) % 233280;
        const finder = (i < 3 && j < 3) || (i > 5 && j < 3) || (i < 3 && j > 5);
        if (finder || seed / 233280 > 0.5) {
          g.fillRect(sx + i * cs, sy + j * cs, cs - 2, cs - 2);
        }
      }
    }
  } else {
    g.fillStyle = t.accent;
    g.font = `800 42px ${font}`;
    g.save();
    g.translate(sx + sz * 0.45, ch * 0.5);
    g.rotate(-Math.PI / 2);
    g.textAlign = 'center';
    g.fillText('SLICEPERK', 0, 0);
    g.restore();
  }

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function Hero3D({ onUnsupported }: { onUnsupported?: () => void }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onUnsupported?.();
      return;
    }

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';

    const scene = new Scene();
    const camera = new PerspectiveCamera(38, 1, 0.1, 50);
    camera.position.set(0, 0, 9);

    scene.add(new AmbientLight(0xfff1e6, 1.5));
    const key = new DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 4, 6);
    scene.add(key);
    const warm = new PointLight(0xfb923c, 18, 14);
    warm.position.set(-3, -2, 3);
    scene.add(warm);

    const disposables: Array<{ dispose: () => void }> = [];
    const group = new Group();
    scene.add(group);

    const shape = ticketShape();
    const bodyGeo = new ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 16,
    });
    bodyGeo.translate(0, 0, -DEPTH / 2);
    const faceGeo = new PlaneGeometry(W - 0.1, H - 0.1);
    disposables.push(bodyGeo, faceGeo);

    const tickets = TICKETS.map((spec) => {
      const holder = new Group();
      const bodyMat = new MeshStandardMaterial({
        color: new Color(spec.body),
        roughness: 0.38,
        metalness: 0.08,
      });
      const tex = faceTexture(spec);
      const faceMat = new MeshBasicMaterial({
        map: tex,
        transparent: true,
        toneMapped: false,
      });
      disposables.push(bodyMat, tex, faceMat);

      holder.add(new Mesh(bodyGeo, bodyMat));
      const face = new Mesh(faceGeo, faceMat);
      face.position.z = DEPTH / 2 + 0.03;
      holder.add(face);

      holder.position.set(...spec.pos);
      holder.rotation.set(...spec.rot);
      holder.scale.setScalar(reduceMotion ? spec.scale : 0.0001);
      group.add(holder);
      return { holder, spec };
    });

    // Sparkles
    const COUNT = 140;
    const pos = new Float32Array(COUNT * 3);
    const speed = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
      speed[i] = 0.1 + Math.random() * 0.25;
    }
    const sparkGeo = new BufferGeometry();
    sparkGeo.setAttribute('position', new BufferAttribute(pos, 3));
    const sparkMat = new PointsMaterial({
      color: 0xfb923c,
      size: 0.05,
      transparent: true,
      opacity: 0.85,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(sparkGeo, sparkMat);
    const sparkles = new Points(sparkGeo, sparkMat);
    scene.add(sparkles);

    if (!reduceMotion) {
      tickets.forEach(({ holder, spec }, i) => {
        gsap.to(holder.scale, {
          x: spec.scale,
          y: spec.scale,
          z: spec.scale,
          duration: 1.1,
          delay: 0.15 + i * 0.12,
          ease: 'back.out(1.6)',
        });
      });
    }

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // The cluster is ~8.4 units wide and ~5.6 tall; back the camera off until both fit.
      const halfTan = Math.tan((camera.fov * Math.PI) / 360);
      camera.position.z = Math.max(
        5.6 / (2 * halfTan),
        7.4 / (2 * halfTan * camera.aspect)
      );
      camera.updateProjectionMatrix();
      if (reduceMotion || !running) renderer.render(scene, camera);
    };

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      target.x = ((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 2;
      target.y = ((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * 2;
    };

    let running = false;
    let raf = 0;
    let inView = true;
    let tabVisible = !document.hidden;
    const t0 = performance.now();

    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;

      group.rotation.y = current.x * 0.35;
      group.rotation.x = current.y * 0.2;

      tickets.forEach(({ holder, spec }) => {
        holder.position.y = spec.pos[1] + Math.sin(t * 0.8 + spec.phase) * 0.14;
        holder.rotation.z = spec.rot[2] + Math.sin(t * 0.5 + spec.phase) * 0.04;
        holder.rotation.y = spec.rot[1] + Math.cos(t * 0.45 + spec.phase) * 0.06;
      });

      const arr = sparkGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < COUNT; i++) {
        arr[i * 3 + 1] += speed[i] * 0.01;
        if (arr[i * 3 + 1] > 3.5) arr[i * 3 + 1] = -3.5;
      }
      sparkGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };

    const sync = () => {
      const shouldRun = !reduceMotion && inView && tabVisible;
      if (shouldRun && !running) {
        running = true;
        raf = requestAnimationFrame(frame);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(host);
    const onVis = () => {
      tabVisible = !document.hidden;
      sync();
    };
    document.addEventListener('visibilitychange', onVis);
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    if (!reduceMotion) window.addEventListener('pointermove', onPointer);

    resize();
    sync();
    if (reduceMotion) renderer.render(scene, camera);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onPointer);
      tickets.forEach(({ holder }) => gsap.killTweensOf(holder.scale));
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onUnsupported]);

  return <div ref={hostRef} aria-hidden="true" className="h-full w-full" />;
}
