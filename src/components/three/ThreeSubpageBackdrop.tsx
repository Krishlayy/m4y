"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Lightweight ambient Three.js WebGL backdrop for sub-pages so every page
 * stays fast and cohesive without heavy PMREM or excessive particle counts.
 */
export default function ThreeSubpageBackdrop() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    const isMobile = w < 768;
    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setFallback(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      queueMicrotask(() => setFallback(true));
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070a10);
    scene.fog = new THREE.FogExp2(0x070a10, 0.035);

    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 70);
    camera.position.set(0, 1.8, isMobile ? 11 : 9.4);

    const l1 = new THREE.DirectionalLight(0x14b8a6, 2.0);
    l1.position.set(5, 8, 6);
    const l2 = new THREE.PointLight(0xf97316, 2.2, 24);
    l2.position.set(-5, -2, 4);
    scene.add(new THREE.AmbientLight(0xffffff, 0.55), l1, l2);

    const knotGeo = new THREE.TorusKnotGeometry(1.9, 0.36, 90, 18);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.15,
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);
    knot.position.set(isMobile ? 0 : 3.4, 0.3, -2.8);
    scene.add(knot);

    const count = isMobile ? 220 : 450;
    const cols = isMobile ? 16 : 26;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const gx = (i % cols) - cols / 2;
      const gz = Math.floor(i / cols) - count / cols / 2;
      pos[i * 3] = gx * 0.65;
      pos[i * 3 + 1] = -2.6;
      pos[i * 3 + 2] = gz * 0.65;
    }
    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const waveMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(0x14b8a6) },
        uColorB: { value: new THREE.Color(0xf97316) },
      },
      vertexShader: `
        uniform float uTime;
        varying float vWave;
        void main() {
          vec3 p = position;
          float w = sin(p.x * 0.5 + uTime * 1.0) * cos(p.z * 0.5 + uTime * 0.85) * 0.7;
          p.y += w;
          vWave = w;
          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (18.0 / -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying float vWave;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          vec3 col = mix(uColorA, uColorB, clamp(vWave * 0.6 + 0.5, 0.0, 1.0));
          gl_FragColor = vec4(col, 0.7 * (1.0 - d * 1.6));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(waveGeo, waveMat));

    let mx = 0;
    let my = 0;
    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const onResize = () => {
      const nw = window.innerWidth;
      const nh = Math.max(window.innerHeight, 1);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let startTime: number | null = null;
    let rafId = 0;
    const animate = (now: number) => {
      if (startTime === null) startTime = now;
      const t = prefersReduced ? 0 : (now - startTime) * 0.001;
      waveMat.uniforms.uTime.value = t;
      knot.rotation.x = t * 0.12 + my * 0.2;
      knot.rotation.y = t * 0.18 + mx * 0.28;
      camera.position.x += (mx * 0.5 - camera.position.x) * 0.05;
      camera.position.y += (1.8 + my * 0.3 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, -1);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      knotGeo.dispose();
      knotMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#070A10]"
      />
    );
  }

  return <div ref={mountRef} className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true" />;
}
