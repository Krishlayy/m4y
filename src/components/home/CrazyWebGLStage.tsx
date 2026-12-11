"use client";

import React, { Component, Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/**
 * Interactive 3D Hyper-Neon TorusKnot Core + Orbiting Cyber Rings + Z-Space Particle Tunnel
 */
function HyperNeonCore() {
  const groupRef = useRef<THREE.Group>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const particlePositions = useMemo(() => {
    const count = 240;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic spiral distribution for pure render purity
      const angle = i * 0.45;
      const radius = 2.2 + ((i * 17) % 100) / 22;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = Math.sin(angle) * radius * 0.7;
      arr[i * 3 + 2] = -6 + ((i * 23) % 120) / 10;
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const scrollProgress =
      typeof window !== "undefined" ? Math.min(window.scrollY / 900, 1.5) : 0;

    if (groupRef.current) {
      const targetY = state.pointer.x * 0.6 + scrollProgress * 1.4;
      const targetX = -state.pointer.y * 0.45 + scrollProgress * 0.5;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        0.07
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        0.07
      );
      groupRef.current.position.y = Math.sin(t * 1.2) * 0.14;
    }

    if (wireRef.current) {
      wireRef.current.rotation.z = t * 0.25;
      wireRef.current.rotation.x = t * 0.18;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = -t * 0.55;
      ring1Ref.current.rotation.y = Math.sin(t * 0.6) * 0.4;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = t * 0.45;
      ring2Ref.current.rotation.z = t * 0.35;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.z = t * 0.06 + scrollProgress * 0.6;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central Iridescent Solid Core */}
      <mesh ref={wireRef} scale={1.08}>
        <torusKnotGeometry args={[1.05, 0.32, 128, 20]} />
        <meshStandardMaterial
          color="#0C0C10"
          metalness={0.85}
          roughness={0.18}
          emissive="#4F46E5"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Outer Acid Neon Volt Wireframe Cage */}
      <mesh scale={1.11} rotation={[0.4, 0.2, 0]}>
        <torusKnotGeometry args={[1.05, 0.32, 96, 14]} />
        <meshBasicMaterial color="#CCFF00" wireframe transparent opacity={0.85} />
      </mesh>

      {/* Neon Cyan Orbiting Gyro Ring */}
      <mesh ref={ring1Ref} rotation={[1.1, 0.3, 0]}>
        <torusGeometry args={[2.1, 0.025, 16, 100]} />
        <meshBasicMaterial color="#00F0FF" />
      </mesh>

      {/* Neon Magenta Orbiting Gyro Ring */}
      <mesh ref={ring2Ref} rotation={[-0.7, 0.8, 0.3]}>
        <torusGeometry args={[2.45, 0.02, 16, 100]} />
        <meshBasicMaterial color="#FF2A85" />
      </mesh>

      {/* 3D Neon Particle Field */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial color="#CCFF00" size={0.055} sizeAttenuation />
      </points>
    </group>
  );
}

function WebGLFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center relative">
      <div className="w-64 h-64 rounded-full border-2 border-[#CCFF00]/60 animate-spin" style={{ animationDuration: "14s" }} />
      <div className="absolute w-48 h-48 rounded-full border-2 border-[#00F0FF]/60 animate-spin" style={{ animationDuration: "9s", animationDirection: "reverse" }} />
      <div className="absolute w-32 h-32 rounded-full border-2 border-[#FF2A85]/80" />
    </div>
  );
}

export default function CrazyWebGLStage() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative w-full h-full min-h-[340px] sm:min-h-[440px] lg:min-h-[540px]">
      {failed ? (
        <WebGLFallback />
      ) : (
        <WebGLErrorBoundary fallback={<WebGLFallback />}>
          <Suspense fallback={<WebGLFallback />}>
            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: [0, 0, 5.4], fov: 46 }}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener("webglcontextlost", () =>
                  setFailed(true)
                );
              }}
              style={{ width: "100%", height: "100%" }}
            >
              <ambientLight intensity={0.9} />
              <pointLight position={[4, 4, 4]} intensity={3.5} color="#CCFF00" />
              <pointLight position={[-4, -3, 3]} intensity={3.0} color="#00F0FF" />
              <pointLight position={[0, 4, -3]} intensity={2.5} color="#FF2A85" />
              <HyperNeonCore />
            </Canvas>
          </Suspense>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
