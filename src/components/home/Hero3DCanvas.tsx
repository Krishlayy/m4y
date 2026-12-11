"use client";

import React, { Component, Suspense, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Float } from "@react-three/drei";
import * as THREE from "three";

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Interactive 3D Neo-Brutalist "Website + Growth Machine" sculpture rendered in Three.js.
 * Reacts smoothly to both cursor position and page scroll progress.
 */
function BrutalistGrowthSculpture() {
  const rootRef = useRef<THREE.Group>(null);
  const bar1Ref = useRef<THREE.Mesh>(null);
  const bar2Ref = useRef<THREE.Mesh>(null);
  const bar3Ref = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const sparkRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const scrollProgress =
      typeof window !== "undefined" ? Math.min(window.scrollY / 700, 1.5) : 0;

    if (rootRef.current) {
      const targetRotY = -0.35 + state.pointer.x * 0.45 + scrollProgress * 1.15;
      const targetRotX = 0.18 - state.pointer.y * 0.28 + scrollProgress * 0.35;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        0.08
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        0.08
      );
      rootRef.current.position.y = Math.sin(t * 1.4) * 0.08;
    }

    if (bar1Ref.current) {
      bar1Ref.current.scale.y = 1 + Math.sin(t * 2.2) * 0.08;
    }
    if (bar2Ref.current) {
      bar2Ref.current.scale.y = 1 + Math.sin(t * 2.2 + 0.9) * 0.1;
    }
    if (bar3Ref.current) {
      bar3Ref.current.scale.y = 1 + Math.sin(t * 2.2 + 1.8) * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.45;
      ringRef.current.rotation.x = 0.9 + Math.sin(t * 0.8) * 0.15;
    }
    if (sparkRef.current) {
      sparkRef.current.rotation.y = t * 1.1;
      sparkRef.current.rotation.x = t * 0.7;
    }
  });

  return (
    <group ref={rootRef} scale={0.85} position={[-0.1, 0, 0]}>
      <Float speed={1.8} rotationIntensity={0.12} floatIntensity={0.3}>
        {/* Main 3D Website Browser Slab */}
        <group position={[-0.25, 0.05, 0]}>
          {/* White browser card base */}
          <mesh>
            <boxGeometry args={[2.5, 1.75, 0.22]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
            <Edges linewidth={2} color="#000000" />
          </mesh>

          {/* Black browser top bar */}
          <mesh position={[0, 0.72, 0.13]}>
            <boxGeometry args={[2.32, 0.24, 0.08]} />
            <meshStandardMaterial color="#000000" roughness={0.4} />
            <Edges linewidth={1.5} color="#000000" />
          </mesh>

          {/* Top bar dots (Yellow, Red, Blue) */}
          <mesh position={[-0.95, 0.72, 0.19]}>
            <boxGeometry args={[0.1, 0.1, 0.06]} />
            <meshStandardMaterial color="#FF3B00" />
          </mesh>
          <mesh position={[-0.78, 0.72, 0.19]}>
            <boxGeometry args={[0.1, 0.1, 0.06]} />
            <meshStandardMaterial color="#FFD700" />
          </mesh>
          <mesh position={[-0.61, 0.72, 0.19]}>
            <boxGeometry args={[0.1, 0.1, 0.06]} />
            <meshStandardMaterial color="#0044FF" />
          </mesh>

          {/* Yellow Hero Block inside 3D site */}
          <mesh position={[-0.35, 0.14, 0.15]}>
            <boxGeometry args={[1.55, 0.68, 0.12]} />
            <meshStandardMaterial color="#FFD700" roughness={0.35} />
            <Edges linewidth={1.5} color="#000000" />
          </mesh>

          {/* Electric Blue Side Card */}
          <mesh position={[0.78, 0.14, 0.17]}>
            <boxGeometry args={[0.56, 0.68, 0.15]} />
            <meshStandardMaterial color="#0044FF" roughness={0.35} />
            <Edges linewidth={1.5} color="#000000" />
          </mesh>

          {/* Red CTA Button popping forward in Z */}
          <mesh position={[-0.55, -0.48, 0.22]}>
            <boxGeometry args={[1.15, 0.32, 0.16]} />
            <meshStandardMaterial color="#FF3B00" roughness={0.3} />
            <Edges linewidth={1.5} color="#000000" />
          </mesh>

          {/* Secondary Pastel Blue card */}
          <mesh position={[0.58, -0.48, 0.16]}>
            <boxGeometry args={[0.92, 0.32, 0.1]} />
            <meshStandardMaterial color="#D0E5FF" roughness={0.4} />
            <Edges linewidth={1.5} color="#000000" />
          </mesh>
        </group>

        {/* 3D Rising Growth Bars on the right */}
        <group position={[1.42, -0.55, 0.3]}>
          <mesh ref={bar1Ref} position={[-0.36, 0.35, 0]}>
            <boxGeometry args={[0.28, 0.7, 0.28]} />
            <meshStandardMaterial color="#0044FF" roughness={0.35} />
            <Edges linewidth={1.5} color="#000000" />
          </mesh>
          <mesh ref={bar2Ref} position={[0, 0.58, 0]}>
            <boxGeometry args={[0.28, 1.15, 0.28]} />
            <meshStandardMaterial color="#FFD700" roughness={0.35} />
            <Edges linewidth={1.5} color="#000000" />
          </mesh>
          <mesh ref={bar3Ref} position={[0.36, 0.85, 0]}>
            <boxGeometry args={[0.28, 1.7, 0.28]} />
            <meshStandardMaterial color="#FF3B00" roughness={0.35} />
            <Edges linewidth={1.5} color="#000000" />
          </mesh>
        </group>

        {/* Orbiting Yellow Ring */}
        <mesh ref={ringRef} position={[-1.45, -0.65, -0.35]}>
          <torusGeometry args={[0.42, 0.11, 12, 28]} />
          <meshStandardMaterial color="#FFD700" roughness={0.3} />
          <Edges linewidth={1.5} color="#000000" />
        </mesh>

        {/* Floating Spark Octahedron */}
        <mesh ref={sparkRef} position={[1.35, 1.05, -0.25]}>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color="#FF3B00" roughness={0.25} />
          <Edges linewidth={1.5} color="#000000" />
        </mesh>
      </Float>
    </group>
  );
}

/**
 * Pure CSS 3D Isometric fallback if WebGL is disabled or unsupported.
 */
function Hero3DFallback() {
  return (
    <div
      className="w-full h-full flex items-center justify-center p-6"
      style={{ perspective: "1000px" }}
    >
      <div
        className="w-full max-w-md bg-white border-4 border-black shadow-[10px_10px_0_#000] p-5 transition-transform duration-500 hover:rotate-0"
        style={{ transform: "rotateY(-12deg) rotateX(6deg)" }}
      >
        <div className="bg-black text-white px-3 py-2 flex items-center justify-between mb-4 border-2 border-black">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 bg-[#FF3B00] border border-white" />
            <span className="w-3 h-3 bg-[#FFD700] border border-white" />
            <span className="w-3 h-3 bg-[#0044FF] border border-white" />
          </div>
          <span className="text-[11px] font-black uppercase tracking-widest text-[#FFD700]">
            YOURWEBSITE.COM
          </span>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="col-span-2 bg-[#FFD700] border-4 border-black p-4">
            <div className="text-xs font-black uppercase mb-1">Your Business</div>
            <div className="text-lg font-black uppercase leading-none">
              More Calls &amp; Sales
            </div>
          </div>
          <div className="bg-[#0044FF] text-white border-4 border-black p-3 flex flex-col justify-end">
            <span className="text-2xl font-black leading-none">3.8x</span>
            <span className="text-[10px] font-bold uppercase mt-1">Growth</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="bg-[#FF3B00] text-white border-4 border-black px-4 py-2 font-black text-xs uppercase shadow-[4px_4px_0_#000]">
            Chat on WhatsApp →
          </div>
          <div className="bg-[#D0E5FF] border-4 border-black px-3 py-2 font-black text-xs uppercase">
            24/7 Live
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero3DCanvas() {
  const [webglFailed, setWebglFailed] = useState(false);

  return (
    <div className="relative w-full h-[360px] sm:h-[430px] lg:h-[500px] border-4 border-black bg-[#D0E5FF] grid-bg shadow-[10px_10px_0_#000] overflow-hidden">
      {/* Top window label */}
      <div className="absolute top-3 left-3 z-20 bg-black text-[#FFD700] px-3 py-1 border-2 border-black font-black text-[11px] uppercase tracking-widest">
        INTERACTIVE 3D PREVIEW
      </div>

      {/* Bottom interaction hint */}
      <div className="absolute bottom-3 right-3 z-20 bg-white text-black px-3 py-1 border-2 border-black font-black text-[11px] uppercase tracking-wider shadow-[3px_3px_0_#000]">
        Move Mouse or Scroll ↕
      </div>

      {webglFailed ? (
        <Hero3DFallback />
      ) : (
        <WebGLErrorBoundary fallback={<Hero3DFallback />}>
          <Suspense fallback={<Hero3DFallback />}>
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 0.15, 6.2], fov: 42 }}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener("webglcontextlost", () =>
                  setWebglFailed(true)
                );
              }}
              style={{ width: "100%", height: "100%" }}
            >
              <ambientLight intensity={1.15} />
              <directionalLight position={[5, 7, 5]} intensity={1.35} />
              <directionalLight position={[-4, -3, 3]} intensity={0.45} color="#FFD700" />
              <BrutalistGrowthSculpture />
            </Canvas>
          </Suspense>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
