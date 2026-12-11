"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type HeroFocusMode = "ai" | "web" | "cloud" | "meta";

function addMeshWithEdges(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  color: number,
  edgeColor = 0x000000,
  metalness = 0.08,
  roughness = 0.35
) {
  const material = new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness,
  });
  const mesh = new THREE.Mesh(geometry, material);
  const edges = new THREE.EdgesGeometry(geometry);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: edgeColor })
  );
  mesh.add(line);
  parent.add(mesh);
  return mesh;
}

function buildAiGroup(): THREE.Group {
  const g = new THREE.Group();
  // Faceted black architectural cage + vermilion neural core + gold orbital satellites
  const core = addMeshWithEdges(g, new THREE.IcosahedronGeometry(1.18, 0), 0xff3b00, 0x000000);
  core.name = "spinA";

  const cageGeo = new THREE.DodecahedronGeometry(1.62, 0);
  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(cageGeo),
    new THREE.LineBasicMaterial({ color: 0x000000 })
  );
  cageGeo.dispose();
  cage.name = "spinB";
  g.add(cage);

  const ringMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.4 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.045, 10, 64), ringMat);
  ring.rotation.x = Math.PI * 0.34;
  ring.name = "ringA";
  g.add(ring);

  // Orbiting agent nodes
  const satGroup = new THREE.Group();
  satGroup.name = "satellites";
  const offsets: [number, number, number, number][] = [
    [2.1, 0.35, 0, 0x0044ff],
    [-1.7, -0.8, 1.0, 0xffffff],
    [0.2, 1.4, -1.6, 0x000000],
  ];
  offsets.forEach(([x, y, z, col]) => {
    const sat = addMeshWithEdges(
      satGroup,
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      col,
      0x000000
    );
    sat.position.set(x, y, z);
  });
  g.add(satGroup);
  return g;
}

function buildWebGroup(): THREE.Group {
  const g = new THREE.Group();
  g.rotation.set(0.28, -0.45, 0);

  // Stacked isometric browser & app UI cards
  const backPlate = addMeshWithEdges(g, new THREE.BoxGeometry(2.7, 1.75, 0.16), 0x000000, 0xffffff);
  backPlate.position.set(-0.25, -0.15, -0.45);
  backPlate.name = "plate0";

  const mainBrowser = addMeshWithEdges(g, new THREE.BoxGeometry(2.65, 1.7, 0.18), 0xffffff, 0x000000);
  mainBrowser.position.set(0.05, 0.08, 0.1);
  mainBrowser.name = "plate1";

  const accentTile = addMeshWithEdges(g, new THREE.BoxGeometry(1.15, 0.9, 0.2), 0xffd700, 0x000000);
  accentTile.position.set(-0.6, 0.12, 0.52);
  accentTile.name = "plate2";

  const mobileFrame = addMeshWithEdges(g, new THREE.BoxGeometry(0.88, 1.5, 0.22), 0xff3b00, 0x000000);
  mobileFrame.position.set(1.05, -0.18, 0.68);
  mobileFrame.name = "plate3";

  return g;
}

function buildCloudGroup(): THREE.Group {
  const g = new THREE.Group();
  // Wireframe geodesic cloud globe + bold gold/cyan telemetry rings
  const globeGeo = new THREE.IcosahedronGeometry(1.38, 1);
  const globeWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(globeGeo),
    new THREE.LineBasicMaterial({ color: 0xffd700 })
  );
  globeGeo.dispose();
  globeWire.name = "spinA";
  g.add(globeWire);

  const innerCore = addMeshWithEdges(g, new THREE.OctahedronGeometry(0.68, 0), 0x0044ff, 0xffd700);
  innerCore.name = "spinB";

  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(1.98, 0.04, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xff3b00 })
  );
  ringA.rotation.set(Math.PI * 0.4, 0.2, 0);
  ringA.name = "ringA";
  g.add(ringA);

  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(2.28, 0.03, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  ringB.rotation.set(-Math.PI * 0.25, Math.PI * 0.3, 0);
  ringB.name = "ringB";
  g.add(ringB);

  return g;
}

function buildMetaGroup(): THREE.Group {
  const g = new THREE.Group();
  // Kinetic creative pyramid prism + floating social frame blocks
  const prism = addMeshWithEdges(g, new THREE.OctahedronGeometry(1.35, 0), 0xffd700, 0x000000);
  prism.name = "spinA";

  const frameA = addMeshWithEdges(g, new THREE.BoxGeometry(1.3, 1.3, 0.16), 0xffffff, 0x000000);
  frameA.position.set(-1.15, 0.65, -0.35);
  frameA.rotation.z = -0.25;
  frameA.name = "plate2";

  const frameB = addMeshWithEdges(g, new THREE.BoxGeometry(1.05, 1.35, 0.16), 0x0044ff, 0x000000);
  frameB.position.set(1.2, -0.55, 0.35);
  frameB.rotation.z = 0.2;
  frameB.name = "plate3";

  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.045, 10, 64),
    new THREE.MeshStandardMaterial({ color: 0x000000 })
  );
  orbitRing.rotation.x = Math.PI * 0.38;
  orbitRing.name = "ringA";
  g.add(orbitRing);

  return g;
}

function disposeGroup(group: THREE.Object3D) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry?.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material?.dispose();
      }
    }
  });
}

/**
 * Interactive Three.js Neo-Brutalist 3D Stage supporting drag-to-orbit, click pulse & distinct sculptures per capability mode.
 */
export default function HeroTechCanvas({ focusMode = "ai" }: { focusMode?: HeroFocusMode }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<HeroFocusMode>(focusMode);

  useEffect(() => {
    modeRef.current = focusMode;
  }, [focusMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const updateSize = () => {
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 320;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h);
      return { w, h };
    };

    const { w, h } = updateSize();
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 40);
    camera.position.set(0, 0, 6.2);

    // Studio Lighting for crisp architectural shading
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x222222, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffd700, 0.8);
    rimLight.position.set(-5, -3, 3);
    scene.add(rimLight);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const buildByMode = (m: HeroFocusMode): THREE.Group => {
      if (m === "web") return buildWebGroup();
      if (m === "cloud") return buildCloudGroup();
      if (m === "meta") return buildMetaGroup();
      return buildAiGroup();
    };

    let currentMode: HeroFocusMode = modeRef.current;
    let activeSculpture = buildByMode(currentMode);
    stageGroup.add(activeSculpture);

    let dragRotX = 0;
    let dragRotY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let isDragging = false;
    let lastPX = 0;
    let lastPY = 0;
    let hoverX = 0;
    let hoverY = 0;
    let popScale = 1.08;

    const dom = renderer.domElement;
    dom.style.cursor = "grab";

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPX = e.clientX;
      lastPY = e.clientY;
      popScale = 1.09;
      dom.style.cursor = "grabbing";
    };

    const onPointerMove = (e: PointerEvent) => {
      hoverX = (e.clientX / window.innerWidth) * 2 - 1;
      hoverY = -(e.clientY / window.innerHeight) * 2 + 1;
      if (isDragging) {
        const dx = e.clientX - lastPX;
        const dy = e.clientY - lastPY;
        targetRotY += dx * 0.011;
        targetRotX = Math.max(-0.9, Math.min(0.9, targetRotX + dy * 0.011));
        lastPX = e.clientX;
        lastPY = e.clientY;
      }
    };

    const onPointerUp = () => {
      isDragging = false;
      dom.style.cursor = "grab";
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      const size = updateSize();
      camera.aspect = size.w / Math.max(size.h, 1);
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    let start: number | null = null;
    let rafId = 0;

    const animate = (now: number) => {
      if (start === null) start = now;
      const t = prefersReduced ? 0 : (now - start) * 0.001;

      // Hot-swap 3D sculpture on focusMode change with punchy pop scale
      if (modeRef.current !== currentMode) {
        currentMode = modeRef.current;
        stageGroup.remove(activeSculpture);
        disposeGroup(activeSculpture);
        activeSculpture = buildByMode(currentMode);
        stageGroup.add(activeSculpture);
        targetRotX = 0;
        targetRotY = 0;
        popScale = 1.18;
      }

      popScale += (1 - popScale) * 0.1;
      stageGroup.scale.setScalar(popScale);

      dragRotX += (targetRotX - dragRotX) * 0.1;
      dragRotY += (targetRotY - dragRotY) * 0.1;

      stageGroup.rotation.y = dragRotY + hoverX * 0.25 + (isDragging ? 0 : t * 0.32);
      stageGroup.rotation.x = dragRotX - hoverY * 0.18;

      activeSculpture.traverse((obj) => {
        if (obj.name === "spinA") {
          obj.rotation.y = t * 0.55;
          obj.rotation.x = t * 0.3;
        } else if (obj.name === "spinB") {
          obj.rotation.y = -t * 0.45;
          obj.rotation.z = t * 0.25;
        } else if (obj.name === "ringA") {
          obj.rotation.z = t * 0.6;
        } else if (obj.name === "ringB") {
          obj.rotation.z = -t * 0.48;
        } else if (obj.name === "satellites") {
          obj.rotation.y = t * 0.7;
          obj.rotation.z = Math.sin(t * 0.8) * 0.18;
        } else if (obj.name === "plate1") {
          obj.position.y = 0.08 + Math.sin(t * 1.8) * 0.06;
        } else if (obj.name === "plate2") {
          obj.position.z = 0.52 + Math.sin(t * 2.2) * 0.08;
        } else if (obj.name === "plate3") {
          obj.position.y = -0.18 + Math.cos(t * 2.0) * 0.08;
        }
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      disposeGroup(activeSculpture);
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="w-full h-full touch-none" />;
}
