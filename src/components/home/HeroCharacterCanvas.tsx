"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type BitmojiExpression = "smirk" | "wink" | "hyped" | "focused";

interface HeroCharacterCanvasProps {
  expression: BitmojiExpression;
  onTapExpression: () => void;
  onDragStateChange: (dragging: boolean) => void;
  onScrollImpulse?: () => void;
}

function addInkOutline(
  target: THREE.Mesh,
  thickness = 1.045,
  color = 0x000000
): THREE.Mesh {
  const outlineMat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const outline = new THREE.Mesh(target.geometry, outlineMat);
  outline.scale.setScalar(thickness);
  outline.renderOrder = 0;
  target.renderOrder = 1;
  target.add(outline);
  return outline;
}

/**
 * Creative Interactive 3D Human Bitmoji + Hologram-Projecting AI Robot Companion:
 * - Articulated eyes & AI Robot visor track cursor AND dart left <-> right when scrolling
 * - Articulated hands react per mood (wave, cheer, shock-clutch on drag)
 * - Tap/click cycles expressions with spring squash & stretch
 * - Drag pulls him in 3D, flares jaw open with straight clenched teeth, triggers AI bot alert & floating 3D sparks
 */
export default function HeroCharacterCanvas({
  expression,
  onTapExpression,
  onDragStateChange,
  onScrollImpulse,
}: HeroCharacterCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const exprRef = useRef<BitmojiExpression>(expression);
  const onTapRef = useRef(onTapExpression);
  const onDragRef = useRef(onDragStateChange);
  const onScrollImpulseRef = useRef(onScrollImpulse);

  useEffect(() => {
    exprRef.current = expression;
  }, [expression]);

  useEffect(() => {
    onTapRef.current = onTapExpression;
    onDragRef.current = onDragStateChange;
    onScrollImpulseRef.current = onScrollImpulse;
  }, [onTapExpression, onDragStateChange, onScrollImpulse]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 320;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      return { w, h };
    };

    const { w, h } = updateSize();
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.4, 30);
    camera.position.set(0.14, 0.04, 6.4);

    // Warm Studio 3-Point Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xffd7b5, 1.45);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff8f0, 1.35);
    keyLight.position.set(3.5, 5.5, 6);
    scene.add(keyLight);

    const rimBlue = new THREE.DirectionalLight(0x0044ff, 0.6);
    rimBlue.position.set(-5, 2.5, -3);
    scene.add(rimBlue);

    const bounceGold = new THREE.DirectionalLight(0xffd700, 0.4);
    bounceGold.position.set(2, -4, 3);
    scene.add(bounceGold);

    const root = new THREE.Group();
    scene.add(root);

    const human = new THREE.Group();
    human.position.set(-0.24, -0.1, 0);
    root.add(human);

    // Shared Vinyl Materials
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf3b892,
      roughness: 0.62,
      metalness: 0.0,
    });
    const warmSkinMat = new THREE.MeshStandardMaterial({
      color: 0xe69f76,
      roughness: 0.58,
      metalness: 0.0,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x16161b,
      roughness: 0.48,
      metalness: 0.06,
    });
    const hoodieMat = new THREE.MeshStandardMaterial({
      color: 0x111114,
      roughness: 0.65,
      metalness: 0.05,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      roughness: 0.3,
      metalness: 0.12,
    });
    const blueMat = new THREE.MeshStandardMaterial({
      color: 0x0044ff,
      roughness: 0.25,
      metalness: 0.15,
    });
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xff3b00,
      roughness: 0.25,
      metalness: 0.12,
    });
    const scleraMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.18,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: 0x2c1608,
      roughness: 0.25,
    });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lipMat = new THREE.MeshStandardMaterial({
      color: 0x993d39,
      roughness: 0.5,
    });
    const darkMouthMat = new THREE.MeshBasicMaterial({ color: 0x26060b });
    const tongueMat = new THREE.MeshStandardMaterial({
      color: 0xff6b7a,
      roughness: 0.5,
    });
    const toothMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.15,
    });
    const toothLineMat = new THREE.MeshBasicMaterial({ color: 0x1e1e24 });
    const blushMat = new THREE.MeshBasicMaterial({
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.32,
    });

    // 1. Torso / M4Y Hoodie & Neck
    const torsoGroup = new THREE.Group();
    human.add(torsoGroup);

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 1.08, 1.25, 32),
      hoodieMat
    );
    torso.position.set(0, -1.55, -0.04);
    torso.scale.set(1.08, 1, 0.72);
    addInkOutline(torso, 1.035);
    torsoGroup.add(torso);

    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.12, 14, 32),
      goldMat
    );
    collar.position.set(0, -1.03, 0.02);
    collar.rotation.x = Math.PI * 0.48;
    addInkOutline(collar, 1.055);
    torsoGroup.add(collar);

    const stringL = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.032, 0.36, 6, 12),
      goldMat
    );
    stringL.position.set(-0.18, -1.32, 0.56);
    const stringR = stringL.clone();
    stringR.position.set(0.18, -1.32, 0.56);
    torsoGroup.add(stringL, stringR);

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.55, 24),
      skinMat
    );
    neck.position.set(0, -0.96, -0.02);
    torsoGroup.add(neck);

    // 1b. Articulated Expressive 3D Hands (Wave / Cheer / Shock-Clutch on Drag!)
    const createHand = (side: -1 | 1) => {
      const hPivot = new THREE.Group();
      hPivot.position.set(side * 1.18, -1.32, 0.38);

      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 18), skinMat);
      palm.scale.set(0.95, 1.15, 0.72);
      addInkOutline(palm, 1.07);
      hPivot.add(palm);

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.22, 16), hoodieMat);
      cuff.position.set(0, -0.22, 0);
      addInkOutline(cuff, 1.07);
      hPivot.add(cuff);

      // Cute stylized thumb sticking inward cleanly
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.14, 6, 10), skinMat);
      thumb.position.set(-side * 0.18, 0.06, 0.04);
      thumb.rotation.z = side * 0.65;
      addInkOutline(thumb, 1.09);
      hPivot.add(thumb);

      human.add(hPivot);
      return hPivot;
    };

    const handL = createHand(-1);
    const handR = createHand(1);

    // 2. Head Pivot
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.08, 0);
    human.add(headPivot);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(1.0, 48, 44), skinMat);
    headMesh.scale.set(0.92, 1.05, 0.9);
    addInkOutline(headMesh, 1.035);
    headPivot.add(headMesh);

    const earGeo = new THREE.SphereGeometry(0.2, 20, 18);
    const earL = new THREE.Mesh(earGeo, warmSkinMat);
    earL.position.set(-0.91, -0.02, -0.05);
    earL.scale.set(0.52, 1.05, 0.62);
    addInkOutline(earL, 1.07);
    const earR = new THREE.Mesh(earGeo, warmSkinMat);
    earR.position.set(0.91, -0.02, -0.05);
    earR.scale.set(0.52, 1.05, 0.62);
    addInkOutline(earR, 1.07);
    headPivot.add(earL, earR);

    // 3. Sculpted Modern Hair
    const hairGroup = new THREE.Group();
    headPivot.add(hairGroup);

    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(1.02, 36, 28, 0, Math.PI * 2, 0, Math.PI * 0.54),
      hairMat
    );
    hairCap.position.set(0, 0.14, -0.06);
    hairCap.scale.set(0.96, 1.05, 0.95);
    hairCap.rotation.x = -0.32;
    addInkOutline(hairCap, 1.03);
    hairGroup.add(hairCap);

    const tuftConfigs: [number, number, number, number, number, number, number][] = [
      [-0.52, 0.72, 0.42, 0.28, 0.22, -0.35, 0.12],
      [-0.2, 0.86, 0.55, 0.35, 0.25, -0.14, 0.14],
      [0.18, 0.86, 0.55, 0.35, 0.25, 0.14, 0.14],
      [0.52, 0.72, 0.42, 0.28, 0.22, 0.35, 0.12],
      [0.0, 1.02, 0.2, 0.44, 0.28, 0.0, -0.1],
    ];
    tuftConfigs.forEach(([x, y, z, rx, ry, rz, tiltX]) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(rx, 24, 20), hairMat);
      tuft.position.set(x, y, z);
      tuft.scale.set(1.2, ry / rx, 1.0);
      tuft.rotation.set(tiltX, 0, rz);
      hairGroup.add(tuft);
    });

    // Stylised Tech Headphones Band on Hair when "Locked In"
    const headsetGroup = new THREE.Group();
    headPivot.add(headsetGroup);
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.98, 0.055, 10, 32, Math.PI),
      blueMat
    );
    band.position.set(0, 0.18, -0.02);
    addInkOutline(band, 1.06);
    headsetGroup.add(band);

    const cupL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 20), goldMat);
    cupL.rotation.z = Math.PI / 2;
    cupL.position.set(-0.98, 0.04, -0.02);
    addInkOutline(cupL, 1.07);
    const cupR = cupL.clone();
    cupR.position.set(0.98, 0.04, -0.02);
    headsetGroup.add(cupL, cupR);

    // Nose & Cheek Blush
    const nose = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.075, 0.13, 12, 20),
      warmSkinMat
    );
    nose.position.set(0, -0.02, 0.91);
    nose.rotation.x = 0.24;
    headPivot.add(nose);

    const blushGeo = new THREE.CircleGeometry(0.13, 20);
    const blushL = new THREE.Mesh(blushGeo, blushMat);
    blushL.position.set(-0.5, -0.14, 0.79);
    blushL.rotation.y = -0.44;
    const blushR = new THREE.Mesh(blushGeo, blushMat);
    blushR.position.set(0.5, -0.14, 0.79);
    blushR.rotation.y = 0.44;
    headPivot.add(blushL, blushR);

    // 4. Eyes (Sclera + Look Pivot + Eyelids + Brows)
    interface EyeRig {
      group: THREE.Group;
      lookPivot: THREE.Group;
      upperLid: THREE.Mesh;
      brow: THREE.Mesh;
      baseBrowY: number;
      side: -1 | 1;
    }

    const createEye = (side: -1 | 1): EyeRig => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.32, 0.17, 0.74);
      headPivot.add(eyeGroup);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.195, 32, 28), scleraMat);
      sclera.scale.set(1, 1.06, 0.88);
      addInkOutline(sclera, 1.065);
      eyeGroup.add(sclera);

      const lookPivot = new THREE.Group();
      eyeGroup.add(lookPivot);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 20), irisMat);
      iris.position.set(0, 0, 0.155);
      iris.scale.set(1, 1, 0.36);
      lookPivot.add(iris);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.056, 20, 18), pupilMat);
      pupil.position.set(0, 0, 0.178);
      pupil.scale.set(1, 1, 0.36);
      lookPivot.add(pupil);

      const catchlight = new THREE.Mesh(
        new THREE.SphereGeometry(0.023, 12, 12),
        catchlightMat
      );
      catchlight.position.set(0.032, 0.036, 0.194);
      lookPivot.add(catchlight);

      const upperLid = new THREE.Mesh(
        new THREE.SphereGeometry(0.207, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.5),
        warmSkinMat
      );
      upperLid.scale.set(1.03, 1.08, 0.92);
      upperLid.rotation.x = -1.3;
      eyeGroup.add(upperLid);

      const brow = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.044, 0.25, 10, 16),
        hairMat
      );
      const baseBrowY = 0.43;
      brow.position.set(side * 0.33, baseBrowY, 0.85);
      brow.rotation.z = Math.PI / 2 - side * 0.08;
      brow.rotation.y = side * 0.24;
      headPivot.add(brow);

      return { group: eyeGroup, lookPivot, upperLid, brow, baseBrowY, side };
    };

    const leftEye = createEye(-1);
    const rightEye = createEye(1);

    // 5. Expressive Mouth + Closed Smile + Straight-Out Clenched Teeth!
    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, -0.34, 0.82);
    headPivot.add(mouthGroup);

    const closedSmile = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.022, 10, 24, Math.PI * 0.72),
      darkMouthMat
    );
    closedSmile.position.set(0, 0.05, 0.04);
    closedSmile.rotation.z = Math.PI * 1.14;
    mouthGroup.add(closedSmile);

    const openMouthGroup = new THREE.Group();
    mouthGroup.add(openMouthGroup);

    const mouthInterior = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.22, 0.08),
      darkMouthMat
    );
    mouthInterior.position.set(0, 0, -0.025);
    openMouthGroup.add(mouthInterior);

    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 14), tongueMat);
    tongue.position.set(0, -0.06, 0.01);
    tongue.scale.set(1.2, 0.55, 0.5);
    openMouthGroup.add(tongue);

    const upperTeethGroup = new THREE.Group();
    upperTeethGroup.position.set(0, 0.052, 0.018);
    openMouthGroup.add(upperTeethGroup);

    const lowerTeethGroup = new THREE.Group();
    lowerTeethGroup.position.set(0, -0.052, 0.018);
    openMouthGroup.add(lowerTeethGroup);

    const toothXOffsets = [-0.145, -0.048, 0.048, 0.145];
    toothXOffsets.forEach((tx, idx) => {
      const uTooth = new THREE.Mesh(
        new THREE.BoxGeometry(0.088, 0.078, 0.08),
        toothMat
      );
      uTooth.position.set(tx, 0, 0);
      upperTeethGroup.add(uTooth);

      const lTooth = new THREE.Mesh(
        new THREE.BoxGeometry(0.088, 0.072, 0.08),
        toothMat
      );
      lTooth.position.set(tx, 0, 0);
      lowerTeethGroup.add(lTooth);

      if (idx < 3) {
        const div = new THREE.Mesh(
          new THREE.BoxGeometry(0.012, 0.078, 0.084),
          toothLineMat
        );
        div.position.set(tx + 0.048, 0, 0);
        upperTeethGroup.add(div);
        lowerTeethGroup.add(div.clone());
      }
    });

    const topLip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.032, 0.38, 8, 16),
      lipMat
    );
    topLip.rotation.z = Math.PI / 2;
    topLip.position.set(0, 0.095, 0.055);
    openMouthGroup.add(topLip);

    const bottomLip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.034, 0.34, 8, 16),
      lipMat
    );
    bottomLip.rotation.z = Math.PI / 2;
    bottomLip.position.set(0, -0.095, 0.055);
    openMouthGroup.add(bottomLip);

    // 6. Floating Mini AI Robot Companion + Hologram Projection Cube!
    const botGroup = new THREE.Group();
    botGroup.position.set(1.42, 0.56, 0.12);
    root.add(botGroup);

    const botBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.58), goldMat);
    addInkOutline(botBody, 1.06);
    botGroup.add(botBody);

    const botScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.34, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x09090b })
    );
    botScreen.position.set(0, 0.02, 0.285);
    botGroup.add(botScreen);

    const botEyeMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const botEyeL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.04), botEyeMat);
    botEyeL.position.set(-0.13, 0.02, 0.31);
    const botEyeR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.04), botEyeMat);
    botEyeR.position.set(0.13, 0.02, 0.31);
    botGroup.add(botEyeL, botEyeR);

    const antennaStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.24, 12),
      hairMat
    );
    antennaStem.position.set(0, 0.39, 0);
    const antennaTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xff3b00 })
    );
    antennaTip.position.set(0, 0.52, 0);
    botGroup.add(antennaStem, antennaTip);

    // Projected Spinning 3D Hologram Cube Below Robot!
    const holoGroup = new THREE.Group();
    holoGroup.position.set(0, -0.78, 0.06);
    botGroup.add(holoGroup);

    const holoCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.55, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
      })
    );
    holoCone.position.set(0, 0.26, 0);
    holoGroup.add(holoCone);

    const holoCubeGeo = new THREE.OctahedronGeometry(0.24, 0);
    const holoCube = new THREE.LineSegments(
      new THREE.EdgesGeometry(holoCubeGeo),
      new THREE.LineBasicMaterial({ color: 0x000000 })
    );
    holoCubeGeo.dispose();
    const holoInner = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), redMat);
    holoGroup.add(holoCube, holoInner);

    // 7. Orbiting 3D Shock Sparks / Creative Starbursts (explode outward on Drag & Hyped!)
    const sparkGroup = new THREE.Group();
    sparkGroup.position.set(-0.22, 0.12, 0);
    root.add(sparkGroup);

    const sparks: THREE.Mesh[] = [];
    const sparkPositions: [number, number, number][] = [
      [-1.55, 0.95, 0.2],
      [1.25, 1.32, 0.1],
      [-1.65, -0.25, 0.3],
      [0.45, 1.55, -0.1],
    ];
    sparkPositions.forEach(([sx, sy, sz], i) => {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.13, 0),
        i % 2 === 0 ? goldMat : blueMat
      );
      m.position.set(sx, sy, sz);
      addInkOutline(m, 1.12);
      sparkGroup.add(m);
      sparks.push(m);
    });

    // Interaction State
    let cursorX = 0;
    let cursorY = 0;
    let scrollBiasX = 0;
    let lastScrollY = window.scrollY;
    let lastScrollTriggerAt = 0;

    let isDragging = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let dragAmountX = 0;
    let dragAmountY = 0;
    let dragIntensity = 0;
    let bounceScaleY = 1;
    let lastExpr: BitmojiExpression = exprRef.current;

    let blinkTimer = 3.0;
    let blinkAmount = 0;

    const dom = renderer.domElement;
    dom.style.cursor = "grab";

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = "grabbing";
      onDragRef.current(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.44;
      const cy = rect.top + rect.height * 0.44;
      cursorX = Math.max(-1.25, Math.min(1.25, (e.clientX - cx) / 220));
      cursorY = Math.max(-1.0, Math.min(1.0, -(e.clientY - cy) / 220));

      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        dragAmountX = Math.max(-0.85, Math.min(0.85, dragAmountX + dx * 0.006));
        dragAmountY = Math.max(-0.55, Math.min(0.55, dragAmountY + dy * 0.005));
        lastX = e.clientX;
        lastY = e.clientY;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      const movedDist = Math.hypot(e.clientX - downX, e.clientY - downY);
      isDragging = false;
      dom.style.cursor = "grab";
      onDragRef.current(false);

      if (movedDist < 7) {
        bounceScaleY = 1.15;
        onTapRef.current();
      }
    };

    const triggerScrollReaction = () => {
      const now = performance.now();
      if (now - lastScrollTriggerAt > 600) {
        lastScrollTriggerAt = now;
        onScrollImpulseRef.current?.();
      }
    };

    const onWheel = (e: WheelEvent) => {
      const sweep = Math.max(-0.95, Math.min(0.95, e.deltaY * 0.014));
      scrollBiasX = Math.max(-1, Math.min(1, scrollBiasX + sweep));
      if (Math.abs(e.deltaY) > 10) triggerScrollReaction();
    };

    const onScroll = () => {
      const curr = window.scrollY;
      const delta = curr - lastScrollY;
      lastScrollY = curr;
      scrollBiasX = Math.max(-1, Math.min(1, scrollBiasX + delta * 0.024));
    };

    dom.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      const s = updateSize();
      camera.aspect = s.w / Math.max(s.h, 1);
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;
      const t = now * 0.001;

      if (exprRef.current !== lastExpr) {
        lastExpr = exprRef.current;
        bounceScaleY = 1.12;
      }

      scrollBiasX *= Math.pow(0.06, dt);
      if (!isDragging) {
        dragAmountX *= Math.pow(0.001, dt);
        dragAmountY *= Math.pow(0.001, dt);
      }
      const targetDragIntensity = isDragging ? 1 : 0;
      dragIntensity += (targetDragIntensity - dragIntensity) * Math.min(1, dt * 14);
      bounceScaleY += (1 - bounceScaleY) * Math.min(1, dt * 12);

      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        blinkAmount = 1;
        blinkTimer = 2.6 + Math.random() * 2.4;
      }
      blinkAmount *= Math.pow(0.0004, dt);

      const expr = exprRef.current;

      const finalLookX = Math.max(-1, Math.min(1, cursorX * 0.9 + scrollBiasX));
      const finalLookY = Math.max(-0.85, Math.min(0.85, cursorY * 0.75 - dragAmountY * 0.4));

      const eyeRotY = finalLookX * 0.52;
      const eyeRotX = -finalLookY * 0.34;
      leftEye.lookPivot.rotation.set(eyeRotX, eyeRotY, 0);
      rightEye.lookPivot.rotation.set(eyeRotX, eyeRotY, 0);

      const teethTremble = dragIntensity > 0.35 ? Math.sin(t * 48) * 0.025 * dragIntensity : 0;
      const targetHeadRotY = finalLookX * 0.24 + dragAmountX * 0.75 + teethTremble;
      const targetHeadRotX =
        -finalLookY * 0.16 + dragAmountY * 0.45 + (expr === "hyped" ? -0.06 : 0);
      const targetHeadRotZ =
        dragAmountX * -0.18 + (expr === "smirk" ? 0.05 : expr === "focused" ? -0.05 : 0);

      headPivot.rotation.y += (targetHeadRotY - headPivot.rotation.y) * Math.min(1, dt * 12);
      headPivot.rotation.x += (targetHeadRotX - headPivot.rotation.x) * Math.min(1, dt * 12);
      headPivot.rotation.z += (targetHeadRotZ - headPivot.rotation.z) * Math.min(1, dt * 12);

      const breath = Math.sin(t * 2.1) * 0.022;
      human.position.y = -0.1 + breath;
      human.scale.set(1 / Math.sqrt(bounceScaleY), bounceScaleY + dragIntensity * 0.04, 1);

      // Show Tech Headset ONLY in "focused" mode (or subtle tuck)
      const wantHeadset = expr === "focused" && dragIntensity < 0.4;
      headsetGroup.scale.setScalar(wantHeadset ? 1 : 0.001);
      headsetGroup.visible = wantHeadset;

      // Expressive Hands Animation!
      const dragHandLift = dragIntensity * 0.85;
      const hypedWave = expr === "hyped" ? Math.sin(t * 9) * 0.28 + 0.55 : 0;
      const winkWave = expr === "wink" ? Math.sin(t * 7) * 0.22 + 0.42 : 0;

      handL.position.y +=
        (-1.32 + dragHandLift + hypedWave + Math.sin(t * 2.5) * 0.04 - handL.position.y) *
        Math.min(1, dt * 12);
      handR.position.y +=
        (-1.32 + dragHandLift + Math.max(hypedWave, winkWave) + Math.cos(t * 2.5) * 0.04 - handR.position.y) *
        Math.min(1, dt * 12);
      handL.rotation.z = dragIntensity * 0.55 + Math.sin(t * 6) * (dragIntensity * 0.18);
      handR.rotation.z = -dragIntensity * 0.55 - Math.cos(t * 6) * (dragIntensity * 0.18 + winkWave * 0.5);

      const winkAmt = expr === "wink" && dragIntensity < 0.3 ? 1 : 0;
      const squintAmt = dragIntensity > 0.2 ? 0.2 * dragIntensity : expr === "focused" ? 0.26 : 0;
      const hypedRaise = expr === "hyped" && dragIntensity < 0.3 ? 0.12 : 0;

      leftEye.upperLid.rotation.x =
        -1.3 - hypedRaise * 1.5 + Math.max(blinkAmount, winkAmt) * 1.24 + squintAmt;
      rightEye.upperLid.rotation.x =
        -1.3 - hypedRaise * 1.5 + blinkAmount * 1.24 + squintAmt;

      const dragBrowDrop = dragIntensity * 0.065;
      leftEye.brow.position.y =
        leftEye.baseBrowY + (expr === "hyped" ? 0.06 : expr === "smirk" ? 0.04 : 0) - dragBrowDrop;
      rightEye.brow.position.y =
        rightEye.baseBrowY + (expr === "hyped" ? 0.06 : 0) - dragBrowDrop;

      leftEye.brow.rotation.z =
        Math.PI / 2 - leftEye.side * (0.08 + dragIntensity * 0.32 + (expr === "focused" ? 0.16 : 0));
      rightEye.brow.rotation.z =
        Math.PI / 2 - rightEye.side * (0.08 + dragIntensity * 0.32 + (expr === "focused" ? 0.16 : 0));

      // MOUTH & TEETH
      const isTeethDrag = dragIntensity > 0.08;
      const isOpenExpr = expr === "wink" || expr === "hyped";

      closedSmile.visible = !isTeethDrag && !isOpenExpr;
      openMouthGroup.visible = isTeethDrag || isOpenExpr;

      if (!isTeethDrag && !isOpenExpr) {
        closedSmile.rotation.z = expr === "focused" ? Math.PI * 1.02 : Math.PI * 1.14;
        closedSmile.scale.y = expr === "focused" ? 0.32 : 1;
      }

      const targetMouthScaleX = 1 + dragIntensity * 0.28 + (expr === "hyped" ? 0.08 : 0);
      const targetMouthScaleY =
        isTeethDrag ? 0.92 + dragIntensity * 0.42 : expr === "hyped" ? 1.25 : 0.92;

      openMouthGroup.scale.x += (targetMouthScaleX - openMouthGroup.scale.x) * Math.min(1, dt * 15);
      openMouthGroup.scale.y += (targetMouthScaleY - openMouthGroup.scale.y) * Math.min(1, dt * 15);

      const teethOutZ = 0.018 + dragIntensity * 0.08;
      upperTeethGroup.position.z += (teethOutZ - upperTeethGroup.position.z) * Math.min(1, dt * 16);
      lowerTeethGroup.position.z += (teethOutZ - lowerTeethGroup.position.z) * Math.min(1, dt * 16);

      const targetSpread = dragIntensity * 0.01 + (expr === "hyped" ? 0.032 : 0);
      upperTeethGroup.position.y = 0.044 + targetSpread;
      lowerTeethGroup.position.y = -0.044 - targetSpread;
      lowerTeethGroup.visible = isTeethDrag || expr === "hyped";
      tongue.visible = !isTeethDrag && expr === "hyped";

      topLip.position.y = 0.085 + dragIntensity * 0.04;
      bottomLip.position.y = -0.085 - dragIntensity * 0.04;

      // AI Robot Buddy + Hologram Cube
      botGroup.position.y = 0.62 + Math.sin(t * 2.8 + 1) * 0.08 + dragAmountY * -0.25;
      botGroup.position.x = 1.44 + dragAmountX * 0.25;
      botGroup.rotation.y = -0.25 + finalLookX * 0.35;
      botGroup.rotation.x = -finalLookY * 0.22;
      botGroup.rotation.z = Math.sin(t * 2.2) * 0.06;

      holoCube.rotation.y = t * 1.4;
      holoCube.rotation.x = t * 0.9;
      holoInner.rotation.y = -t * 2.0;

      botEyeL.position.x = -0.13 + finalLookX * 0.055;
      botEyeR.position.x = 0.13 + finalLookX * 0.055;
      botEyeMat.color.setHex(
        dragIntensity > 0.3 ? 0xff3b00 : expr === "hyped" ? 0xffd700 : 0x00f0ff
      );

      // Orbiting 3D Sparks react dynamically to Drag / Hyped!
      const sparkScale = dragIntensity > 0.2 ? 1.25 : expr === "hyped" ? 1.05 : 0.68;
      sparkGroup.rotation.z = Math.sin(t * 0.8) * 0.08;
      sparks.forEach((sp, i) => {
        sp.rotation.y = t * (1.5 + i * 0.4);
        sp.rotation.x = t * (1.1 + i * 0.3);
        sp.scale.setScalar(sparkScale + Math.sin(t * 4 + i) * 0.14);
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D Developer Bitmoji and AI Robot Buddy"
      className="w-full h-full touch-none select-none"
    />
  );
}
