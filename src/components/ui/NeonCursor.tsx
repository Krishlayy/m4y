"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Smooth GPU-accelerated custom neon ring cursor for desktop pointers.
 * Expands and shows contextual labels on elements with `data-cursor="LABEL"`.
 */
export default function NeonCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>("");
  const [active, setActive] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReduced) return;

    const pos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      setActive(true);

      const target = (e.target as HTMLElement | null)?.closest("[data-cursor], a, button");
      if (target) {
        const custom = target.getAttribute("data-cursor");
        setLabel(custom || "GO ↗");
      } else {
        setLabel("");
      }
    };

    const onLeave = () => setActive(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    const loop = () => {
      ring.x += (pos.x - ring.x) * 0.16;
      ring.y += (pos.y - ring.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!active) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="hidden md:block pointer-events-none fixed top-0 left-0 z-[9999] w-2.5 h-2.5 rounded-full bg-[#CCFF00] mix-blend-difference"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`hidden md:flex pointer-events-none fixed top-0 left-0 z-[9998] rounded-full border transition-[width,height,background-color,border-color] duration-200 items-center justify-center font-mono text-[10px] font-black tracking-wider ${
          label
            ? "w-16 h-16 bg-[#CCFF00] border-[#CCFF00] text-[#050507] shadow-[0_0_25px_rgba(204,255,0,0.5)]"
            : "w-10 h-10 border-[#CCFF00]/70 bg-transparent text-transparent"
        }`}
      >
        {label}
      </div>
    </>
  );
}
