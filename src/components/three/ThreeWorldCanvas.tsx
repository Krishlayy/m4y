"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BoxLineGeometry } from "three/examples/jsm/geometries/BoxLineGeometry.js";
import { GrannyKnot } from "three/examples/jsm/curves/CurveExtras.js";
import {
  useThreeWorld,
  SceneMode,
  AtmosphereMood,
} from "./ThreeWorldContext";

const MOOD_PALETTES: Record<
  AtmosphereMood,
  { primary: number; secondary: number }
> = {
  studio: { primary: 0x14b8a6, secondary: 0xf97316 },
  solar: { primary: 0xf59e0b, secondary: 0xf43f5e },
  arctic: { primary: 0x38bdf8, secondary: 0x34d399 },
};

export default function ThreeWorldCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { stateRef, setMode, setActiveZone, orbitInspect } = useThreeWorld();
  const [fallback, setFallback] = useState(false);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.enabled = orbitInspect;
    }
  }, [orbitInspect]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = window.innerWidth;
    const height = Math.max(window.innerHeight, 1);
    const isMobile = width < 768;
    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      queueMicrotask(() => setFallback(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      queueMicrotask(() => setFallback(true));
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070a10);
    scene.fog = new THREE.FogExp2(0x070a10, 0.022);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 110);
    camera.position.set(0, 0.4, isMobile ? 12.2 : 9.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.5;
    controls.maxDistance = 20;
    controls.enabled = stateRef.current.orbitInspect;
    controlsRef.current = controls;

    // Lightweight Studio Lighting (no heavy PMREM or extra mirror pass)
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x14b8a6, 2.4);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf97316, 2.6, 36);
    rimLight.position.set(-7, -3, 7);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.9);
    fillLight.position.set(-4, 6, -6);
    scene.add(fillLight);

    // =========================================================================
    // CHAMBER 0: HERO (y = 0)
    // =========================================================================
    const chamber0 = new THREE.Group();
    chamber0.position.set(isMobile ? 0 : 2.65, isMobile ? -1.4 : 0.1, 0);
    scene.add(chamber0);

    const cageGeo = new BoxLineGeometry(11.0, 7.2, 11.0, 6, 4, 6);
    const cageMat = new THREE.LineBasicMaterial({
      color: 0x14b8a6,
      transparent: true,
      opacity: 0.1,
    });
    chamber0.add(new THREE.LineSegments(cageGeo, cageMat));

    const knotCurve = new GrannyKnot();
    const knotGeo = new THREE.TubeGeometry(knotCurve, 110, 0.044, 8, true);
    knotGeo.scale(0.082, 0.082, 0.082);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.18,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    knotMesh.userData.interactiveMode = "all" as SceneMode;
    chamber0.add(knotMesh);

    // Custom GLSL Liquid Iridescent Core
    const liquidCoreGeo = new THREE.IcosahedronGeometry(1.06, 14);
    const liquidCoreMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBurst: { value: 0 },
        uColorA: { value: new THREE.Color(0x14b8a6) },
        uColorB: { value: new THREE.Color(0xf97316) },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uBurst;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying float vNoise;
        void main() {
          float n = sin(position.x * 3.0 + uTime * 1.4)
                  * cos(position.y * 3.0 - uTime * 1.1)
                  * sin(position.z * 3.0 + uTime * 1.0);
          float disp = n * (0.12 + uBurst * 0.14);
          vec3 displaced = position + normal * disp;
          vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
          vViewPos = -mvPos.xyz;
          vNormal = normalize(normalMatrix * normal);
          vNoise = n;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying float vNoise;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormal)), 0.0), 2.3);
          vec3 base = vec3(0.05, 0.08, 0.13);
          vec3 irid = mix(uColorA, uColorB, clamp(vNoise * 0.7 + 0.5, 0.0, 1.0));
          vec3 col = mix(base, irid * 1.35, clamp(fresnel * 1.15 + 0.14, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const liquidCore = new THREE.Mesh(liquidCoreGeo, liquidCoreMat);
    liquidCore.userData.interactiveMode = "all" as SceneMode;
    chamber0.add(liquidCore);

    const gimbalGeo = new THREE.TorusGeometry(1.56, 0.026, 12, 56);
    const gimbalMat = new THREE.MeshStandardMaterial({
      color: 0xf5f2eb,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.2,
    });
    const gimbalRing = new THREE.Mesh(gimbalGeo, gimbalMat);
    gimbalRing.rotation.x = Math.PI * 0.32;
    chamber0.add(gimbalRing);

    const pickTargets: THREE.Object3D[] = [liquidCore, knotMesh];

    // Satellite 1: AI & Agents Neural Core
    const satAiGroup = new THREE.Group();
    satAiGroup.userData.interactiveMode = "ai" as SceneMode;
    satAiGroup.userData.basePos = new THREE.Vector3(-2.15, 1.4, 0.85);
    satAiGroup.position.copy(satAiGroup.userData.basePos);
    const aiOrbGeo = new THREE.OctahedronGeometry(0.48, 0);
    const aiOrbMat = new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.5,
      metalness: 0.75,
      roughness: 0.18,
    });
    const aiOrb = new THREE.Mesh(aiOrbGeo, aiOrbMat);
    aiOrb.userData.interactiveMode = "ai" as SceneMode;
    const aiRingGeo = new THREE.TorusGeometry(0.74, 0.032, 10, 40);
    const aiRingMat = new THREE.MeshStandardMaterial({
      color: 0xf5f2eb,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.7,
    });
    const aiRing = new THREE.Mesh(aiRingGeo, aiRingMat);
    aiRing.rotation.x = Math.PI * 0.35;
    satAiGroup.add(aiOrb, aiRing);
    chamber0.add(satAiGroup);
    pickTargets.push(aiOrb);

    // Satellite 2: Web & Mobile Apps Screen Frame
    const satWebGeo = new RoundedBoxGeometry(1.18, 0.84, 0.18, 4, 0.08);
    const satWebMat = new THREE.MeshStandardMaterial({
      color: 0xf5f2eb,
      emissive: 0x0d9488,
      emissiveIntensity: 0.4,
      metalness: 0.7,
      roughness: 0.2,
    });
    const satWeb = new THREE.Mesh(satWebGeo, satWebMat);
    satWeb.userData.interactiveMode = "web" as SceneMode;
    satWeb.userData.basePos = new THREE.Vector3(2.3, 1.2, -0.7);
    satWeb.position.copy(satWeb.userData.basePos);
    chamber0.add(satWeb);
    pickTargets.push(satWeb);

    // Satellite 3: Meta Ads & Design Signal Bars
    const satAdsGroup = new THREE.Group();
    satAdsGroup.userData.interactiveMode = "ads" as SceneMode;
    satAdsGroup.userData.basePos = new THREE.Vector3(0.3, -1.95, 1.35);
    satAdsGroup.position.copy(satAdsGroup.userData.basePos);
    const adsBarMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.6,
      metalness: 0.5,
      roughness: 0.2,
    });
    const adsBarGeos: THREE.BufferGeometry[] = [];
    [0.48, 0.88, 1.24].forEach((h, idx) => {
      const bg = new RoundedBoxGeometry(0.26, h, 0.26, 3, 0.05);
      adsBarGeos.push(bg);
      const bm = new THREE.Mesh(bg, adsBarMat);
      bm.position.set((idx - 1) * 0.34, h / 2 - 0.5, 0);
      bm.userData.interactiveMode = "ads" as SceneMode;
      satAdsGroup.add(bm);
      pickTargets.push(bm);
    });
    chamber0.add(satAdsGroup);

    // =========================================================================
    // CHAMBER 1: CAPABILITIES (y = -14)
    // =========================================================================
    const chamber1 = new THREE.Group();
    chamber1.position.set(0, -14, 0);
    scene.add(chamber1);

    const pillarAi = new THREE.Group();
    pillarAi.position.set(isMobile ? -1.8 : -3.4, 0.4, -0.5);
    const pAiOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.84, 1),
      new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0d9488,
        emissiveIntensity: 0.55,
        metalness: 0.85,
        roughness: 0.15,
      })
    );
    const pAiRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.26, 0.04, 12, 48),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xf97316,
        emissiveIntensity: 0.75,
      })
    );
    pillarAi.add(pAiOrb, pAiRing);
    chamber1.add(pillarAi);

    const pillarWeb = new THREE.Group();
    pillarWeb.position.set(0, 0.2, 0.3);
    const pWebFrame = new THREE.Mesh(
      new RoundedBoxGeometry(2.1, 1.4, 0.14, 4, 0.08),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x14b8a6,
        emissiveIntensity: 0.4,
        metalness: 0.75,
        roughness: 0.2,
      })
    );
    const holoScreenMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x14b8a6) } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float scan = sin(vUv.y * 36.0 - uTime * 3.0) * 0.5 + 0.5;
          float grid = smoothstep(0.92, 1.0, sin(vUv.x * 20.0) * sin(vUv.y * 14.0));
          vec3 col = uColor * (0.28 + 0.35 * scan + grid * 0.8);
          gl_FragColor = vec4(col, 0.75);
        }
      `,
      transparent: true,
    });
    const holoScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.08), holoScreenMat);
    holoScreen.position.z = 0.08;
    pillarWeb.add(pWebFrame, holoScreen);
    chamber1.add(pillarWeb);

    const pillarAds = new THREE.Group();
    pillarAds.position.set(isMobile ? 1.8 : 3.4, 0.2, -0.5);
    const pAdsMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.55,
      metalness: 0.55,
      roughness: 0.2,
    });
    const pAdsBars: THREE.Mesh[] = [];
    [0.65, 1.08, 1.48, 1.9].forEach((h, idx) => {
      const bm = new THREE.Mesh(new RoundedBoxGeometry(0.32, h, 0.32, 3, 0.06), pAdsMat);
      bm.position.set((idx - 1.5) * 0.46, h / 2 - 0.55, 0);
      pAdsBars.push(bm);
      pillarAds.add(bm);
    });
    chamber1.add(pillarAds);

    // =========================================================================
    // CHAMBER 2: PROCESS FLOW (y = -28) - Lightweight Orbital Neural Rings + Curve
    // =========================================================================
    const chamber2 = new THREE.Group();
    chamber2.position.set(0, -28, 0);
    scene.add(chamber2);

    const hubGroup = new THREE.Group();
    hubGroup.position.set(isMobile ? 0 : -2.6, 0.2, 0);
    const hubCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.95, 1),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x14b8a6,
        emissiveIntensity: 0.55,
        metalness: 0.85,
        roughness: 0.15,
        wireframe: true,
      })
    );
    const hubRingA = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.035, 10, 48),
      new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x14b8a6,
        emissiveIntensity: 0.8,
      })
    );
    const hubRingB = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.03, 10, 48),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xf97316,
        emissiveIntensity: 0.8,
      })
    );
    hubRingB.rotation.x = Math.PI / 2.4;
    hubGroup.add(hubCore, hubRingA, hubRingB);
    chamber2.add(hubGroup);

    const flowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.5, -1.6, -1.2),
      new THREE.Vector3(-2.4, 1.3, 0.8),
      new THREE.Vector3(0.5, -0.6, 0.6),
      new THREE.Vector3(4.2, 1.7, -1.0),
    ]);
    const flowTubeGeo = new THREE.TubeGeometry(flowCurve, 64, 0.048, 8, false);
    const flowTubeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf97316,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.72,
    });
    chamber2.add(new THREE.Mesh(flowTubeGeo, flowTubeMat));

    const packetMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const packetGeo = new THREE.SphereGeometry(0.14, 12, 12);
    const packets = [0, 0.33, 0.66].map((offset) => {
      const m = new THREE.Mesh(packetGeo, packetMat);
      m.userData.offset = offset;
      chamber2.add(m);
      return m;
    });

    // =========================================================================
    // CHAMBER 3: BEFORE & AFTER (y = -42) - Lightweight 64-Voxel Matrix
    // =========================================================================
    const chamber3 = new THREE.Group();
    chamber3.position.set(0, -42, 0);
    scene.add(chamber3);

    const VOXEL_COUNT = 64;
    const voxelGeo = new RoundedBoxGeometry(0.4, 0.4, 0.4, 2, 0.05);
    const voxelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.65,
      roughness: 0.22,
    });
    const voxels = new THREE.InstancedMesh(voxelGeo, voxelMat, VOXEL_COUNT);
    const dummy = new THREE.Object3D();
    const voxelChaoticPos: THREE.Vector3[] = [];
    const voxelGridPos: THREE.Vector3[] = [];
    const primaryCol = new THREE.Color(MOOD_PALETTES.studio.primary);
    const secondaryCol = new THREE.Color(MOOD_PALETTES.studio.secondary);
    const colorChaos = new THREE.Color(0x475569);

    for (let i = 0; i < VOXEL_COUNT; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 24634.6345;
      const s3 = Math.sin(i * 39.425) * 19283.4812;
      voxelChaoticPos.push(
        new THREE.Vector3(
          (s1 - Math.floor(s1) - 0.5) * 9.0,
          (s2 - Math.floor(s2) - 0.5) * 3.8,
          (s3 - Math.floor(s3) - 0.5) * 4.5
        )
      );

      const col = i % 16;
      const row = Math.floor(i / 16);
      voxelGridPos.push(new THREE.Vector3((col - 7.5) * 0.6, (row - 1.5) * 0.6, 0));
      voxels.setColorAt(i, i % 2 === 0 ? primaryCol : secondaryCol);
    }
    if (voxels.instanceColor) voxels.instanceColor.needsUpdate = true;
    chamber3.add(voxels);

    // =========================================================================
    // CHAMBER 4: FOUNDERS & CTA (y = -56) - Lightweight Wave + Crystals
    // =========================================================================
    const chamber4 = new THREE.Group();
    chamber4.position.set(0, -56, 0);
    scene.add(chamber4);

    const waveCount = isMobile ? 240 : 480;
    const wavePositions = new Float32Array(waveCount * 3);
    const cols = isMobile ? 20 : 30;
    for (let i = 0; i < waveCount; i++) {
      const gx = (i % cols) - cols / 2;
      const gz = Math.floor(i / cols) - waveCount / cols / 2;
      wavePositions[i * 3] = gx * 0.52;
      wavePositions[i * 3 + 1] = -2.1;
      wavePositions[i * 3 + 2] = gz * 0.52;
    }
    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute("position", new THREE.BufferAttribute(wavePositions, 3));
    const waveMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(0x14b8a6) },
        uColorB: { value: new THREE.Color(0xf97316) },
      },
      vertexShader: `
        uniform float uTime;
        varying float vElevation;
        void main() {
          vec3 p = position;
          float wave = sin(p.x * 0.6 + uTime * 1.2) * cos(p.z * 0.6 + uTime * 1.0) * 0.85;
          p.y += wave;
          vElevation = wave;
          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (22.0 / -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying float vElevation;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float t = clamp(vElevation * 0.5 + 0.5, 0.0, 1.0);
          vec3 col = mix(uColorA, uColorB, t);
          gl_FragColor = vec4(col, 0.8 * (1.0 - d * 1.6));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    chamber4.add(new THREE.Points(waveGeo, waveMat));

    const crystalA = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.9, 0),
      new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0d9488,
        emissiveIntensity: 0.45,
        metalness: 0.8,
        roughness: 0.15,
      })
    );
    crystalA.position.set(isMobile ? -1.4 : -3.2, 0.6, -1);
    const crystalB = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.9, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 0.45,
        metalness: 0.8,
        roughness: 0.15,
      })
    );
    crystalB.position.set(isMobile ? 1.4 : 3.2, 0.6, -1);
    chamber4.add(crystalA, crystalB);

    // =========================================================================
    // LIGHTWEIGHT AMBIENT STARFIELD DUST
    // =========================================================================
    const dustCount = isMobile ? 150 : 320;
    const dustPos = new Float32Array(dustCount * 3);
    const dustCol = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const a = Math.sin(i * 19.31) * 43758.54;
      const b = Math.sin(i * 47.17) * 19283.11;
      const c = Math.sin(i * 91.53) * 31415.92;
      dustPos[i * 3] = (a - Math.floor(a) - 0.5) * 26;
      dustPos[i * 3 + 1] = 10 - (b - Math.floor(b)) * 82;
      dustPos[i * 3 + 2] = (c - Math.floor(c) - 0.5) * 16 - 3;

      const tint = i % 3 === 0 ? primaryCol : i % 3 === 1 ? secondaryCol : new THREE.Color(0x94a3b8);
      dustCol[i * 3] = tint.r;
      dustCol[i * 3 + 1] = tint.g;
      dustCol[i * 3 + 2] = tint.b;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute("color", new THREE.BufferAttribute(dustCol, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // =========================================================================
    // POINTER INTERACTION
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    let targetMouseX = 0;
    let targetMouseY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragDist = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let hoveredMode: SceneMode | null = null;

    const isInteractiveHtmlTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(
        target.closest("a, button, input, select, textarea, label, [role='button']")
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerNdc.set(nx, ny);
      targetMouseX = nx;
      targetMouseY = ny;

      if (isDragging && !stateRef.current.orbitInspect) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragDist += Math.hypot(dx, dy);
        dragRotY += dx * 0.0045;
        dragRotX = THREE.MathUtils.clamp(dragRotX + dy * 0.003, -0.5, 0.5);
        dragStartX = e.clientX;
        dragStartY = e.clientY;
      }

      if (!isInteractiveHtmlTarget(e.target)) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(pickTargets, false);
        hoveredMode =
          hits.length > 0 ? (hits[0].object.userData.interactiveMode as SceneMode) : null;
        document.body.style.cursor =
          hoveredMode && !stateRef.current.orbitInspect ? "pointer" : "";
      } else {
        hoveredMode = null;
        document.body.style.cursor = "";
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isInteractiveHtmlTarget(e.target) || stateRef.current.orbitInspect) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragDist = 0;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDist < 6 && !isInteractiveHtmlTarget(e.target)) {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
        const hits = raycaster.intersectObjects(pickTargets, false);
        if (hits.length > 0) {
          const picked = hits[0].object.userData.interactiveMode as SceneMode | undefined;
          if (picked) {
            setMode(picked);
          }
        }
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // =========================================================================
    // ANIMATION LOOP
    // =========================================================================
    let startTime: number | null = null;
    let rafId = 0;
    let lastReportedZone = -1;
    let lastMood: AtmosphereMood = stateRef.current.mood;
    let smoothMorph = 1;
    let smoothScrollProgress = 0;

    const applyMood = (mood: AtmosphereMood) => {
      const pal = MOOD_PALETTES[mood];
      primaryCol.setHex(pal.primary);
      secondaryCol.setHex(pal.secondary);
      keyLight.color.setHex(pal.primary);
      rimLight.color.setHex(pal.secondary);
      cageMat.color.setHex(pal.primary);
      liquidCoreMat.uniforms.uColorA.value.setHex(pal.primary);
      liquidCoreMat.uniforms.uColorB.value.setHex(pal.secondary);
      waveMat.uniforms.uColorA.value.setHex(pal.primary);
      waveMat.uniforms.uColorB.value.setHex(pal.secondary);
      holoScreenMat.uniforms.uColor.value.setHex(pal.primary);
    };

    const animate = (now: number) => {
      if (startTime === null) startTime = now;
      const t = prefersReduced ? 0 : (now - startTime) * 0.001;

      const cur = stateRef.current;
      cur.burst = Math.max(0, cur.burst * 0.92);

      if (cur.mood !== lastMood) {
        applyMood(cur.mood);
        lastMood = cur.mood;
      }

      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const rawScroll = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
      smoothScrollProgress += (rawScroll - smoothScrollProgress) * 0.085;

      const camTargetY = -smoothScrollProgress * 56;
      const nextZone = Math.min(4, Math.floor(smoothScrollProgress * 4.99));
      if (nextZone !== lastReportedZone) {
        lastReportedZone = nextZone;
        setActiveZone(nextZone);
      }

      if (cur.orbitInspect) {
        controls.target.set(0, nextZone * -14, 0);
        controls.update();
      } else {
        const targetCamX =
          Math.sin(smoothScrollProgress * Math.PI * 2) * (isMobile ? 0.3 : 0.75) +
          targetMouseX * 0.45;
        const targetCamY = camTargetY + (isMobile ? 0 : 0.35) - targetMouseY * 0.3;
        const targetCamZ = (isMobile ? 12.2 : 9.8) + cur.burst * 0.4;
        camera.position.x += (targetCamX - camera.position.x) * 0.07;
        camera.position.y += (targetCamY - camera.position.y) * 0.1;
        camera.position.z += (targetCamZ - camera.position.z) * 0.07;
        camera.lookAt(targetMouseX * 0.3, camTargetY + targetMouseY * 0.18, 0);
      }

      // Chamber 0 Hero
      if (Math.abs(camera.position.y) < 18 || cur.orbitInspect) {
        chamber0.rotation.y = dragRotY + t * 0.08;
        chamber0.rotation.x = dragRotX;
        liquidCoreMat.uniforms.uTime.value = t;
        liquidCoreMat.uniforms.uBurst.value = cur.burst;
        liquidCore.rotation.y = t * 0.24;
        gimbalRing.rotation.z = t * 0.35;
        gimbalRing.rotation.y = -t * 0.22;
        knotMesh.rotation.z = t * 0.16;
        knotMesh.rotation.x = Math.sin(t * 0.3) * 0.18;

        const explodeFactor = (cur.exploded ? 1.5 : 1.0) + cur.burst * 0.25;
        const sats: { obj: THREE.Object3D; mode: SceneMode; phase: number }[] = [
          { obj: satAiGroup, mode: "ai", phase: 0 },
          { obj: satWeb, mode: "web", phase: 2.1 },
          { obj: satAdsGroup, mode: "ads", phase: 4.2 },
        ];
        sats.forEach(({ obj, mode, phase }) => {
          const base = obj.userData.basePos as THREE.Vector3;
          const targetPos = base
            .clone()
            .multiplyScalar(explodeFactor)
            .add(new THREE.Vector3(0, Math.sin(t * 1.4 + phase) * 0.16, 0));
          obj.position.lerp(targetPos, 0.09);
          const focused =
            cur.mode === mode || cur.mode === "all" || hoveredMode === mode;
          const s = (focused ? 1.15 : 0.82) + (cur.mode === mode ? 0.14 : 0);
          obj.scale.lerp(new THREE.Vector3(s, s, s), 0.1);
          obj.rotation.y += 0.01;
        });
        aiRing.rotation.z = t * 1.1;
      }

      // Chamber 1 Capabilities
      if (Math.abs(camera.position.y - -14) < 18 || cur.orbitInspect) {
        holoScreenMat.uniforms.uTime.value = t;
        pillarAi.rotation.y = t * 0.42;
        pAiRing.rotation.x = t * 0.85;
        pillarWeb.rotation.y = Math.sin(t * 0.65) * 0.22 + dragRotY * 0.35;
        pAdsBars.forEach((b, idx) => {
          const boost = cur.highlightedService === 3 ? 1.28 : 1.0;
          b.scale.y = (0.85 + Math.sin(t * 2.0 + idx * 0.7) * 0.2) * boost;
        });

        const pillars = [pillarAi, pillarWeb, pillarAds];
        pillars.forEach((p, idx) => {
          const isLit =
            cur.highlightedService === idx ||
            (cur.highlightedService === 2 && idx === 1) ||
            (cur.highlightedService === 3 && idx === 2);
          const sc = isLit ? 1.2 : cur.highlightedService === null ? 1.0 : 0.88;
          p.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.1);
        });
      }

      // Chamber 2 Process Hub + Packets
      if (Math.abs(camera.position.y - -28) < 18 || cur.orbitInspect) {
        hubCore.rotation.y = t * 0.35;
        hubCore.rotation.x = t * 0.2;
        hubRingA.rotation.z = t * 0.55;
        hubRingB.rotation.y = -t * 0.48;
        packets.forEach((pkt) => {
          const u = (t * 0.22 + (pkt.userData.offset as number)) % 1;
          flowCurve.getPointAt(u, pkt.position);
        });
      }

      // Chamber 3 Before & After Voxel Matrix
      if (Math.abs(camera.position.y - -42) < 18 || cur.orbitInspect) {
        const targetMorph = cur.proofState === "after" ? 1 : 0;
        smoothMorph += (targetMorph - smoothMorph) * 0.08;
        chamber3.rotation.y = dragRotY * 0.45 + Math.sin(t * 0.35) * 0.16;

        for (let i = 0; i < VOXEL_COUNT; i++) {
          const pA = voxelChaoticPos[i];
          const pB = voxelGridPos[i];
          const waveZ = Math.sin(pB.x * 0.8 + t * 2.0 + pB.y * 0.7) * 0.75 * smoothMorph;
          dummy.position.set(
            THREE.MathUtils.lerp(pA.x, pB.x, smoothMorph),
            THREE.MathUtils.lerp(pA.y, pB.y, smoothMorph),
            THREE.MathUtils.lerp(pA.z, pB.z + waveZ, smoothMorph)
          );
          const spin = (1 - smoothMorph) * t * 0.45 + smoothMorph * (waveZ * 0.5);
          dummy.rotation.set(spin, spin * 0.7, 0);
          const vs = THREE.MathUtils.lerp(0.68, 1.0 + waveZ * 0.2, smoothMorph);
          dummy.scale.setScalar(vs);
          dummy.updateMatrix();
          voxels.setMatrixAt(i, dummy.matrix);
          voxels.setColorAt(
            i,
            smoothMorph < 0.35 ? colorChaos : i % 3 === 0 ? secondaryCol : primaryCol
          );
        }
        voxels.instanceMatrix.needsUpdate = true;
        if (voxels.instanceColor) voxels.instanceColor.needsUpdate = true;
      }

      // Chamber 4 Builders Horizon
      if (Math.abs(camera.position.y - -56) < 20 || cur.orbitInspect) {
        waveMat.uniforms.uTime.value = t;
        crystalA.rotation.y = t * 0.45;
        crystalA.position.y = 0.6 + Math.sin(t * 1.3) * 0.22;
        crystalB.rotation.y = -t * 0.45;
        crystalB.position.y = 0.6 + Math.cos(t * 1.3) * 0.22;
      }

      dustPoints.rotation.y = t * 0.012;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.cursor = "";
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      controls.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });

      adsBarGeos.forEach((g) => g.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [stateRef, setMode, setActiveZone]);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#070A10]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 75% 25%, rgba(20,184,166,0.16), transparent 45%), radial-gradient(circle at 20% 75%, rgba(249,115,22,0.14), transparent 45%)",
        }}
      />
    );
  }

  return <div ref={mountRef} className="fixed inset-0 z-0" aria-hidden="true" />;
}
