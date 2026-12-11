"use client";

import { useThreeWorld, AtmosphereMood } from "./ThreeWorldContext";
import { Orbit, Sparkles, X } from "lucide-react";

const ZONES = [
  { idx: 0, label: "01 Studio" },
  { idx: 1, label: "02 Technologies" },
  { idx: 2, label: "03 Process" },
  { idx: 3, label: "04 Impact" },
  { idx: 4, label: "05 Founders" },
];

const MOODS: { id: AtmosphereMood; dot: string; label: string }[] = [
  { id: "studio", dot: "#14B8A6", label: "Teal" },
  { id: "solar", dot: "#F97316", label: "Solar" },
  { id: "arctic", dot: "#38BDF8", label: "Arctic" },
];

export default function ThreeHudBar() {
  const {
    mood,
    setMood,
    exploded,
    toggleExplode,
    orbitInspect,
    setOrbitInspect,
    activeZone,
    scrollToZone,
  } = useThreeWorld();

  return (
    <>
      {orbitInspect && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-40 pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-full bg-[#0E131D]/90 backdrop-blur-xl border border-[#14B8A6]/50 text-xs font-mono text-white shadow-2xl">
          <span className="w-2 h-2 rounded-full bg-[#14B8A6] animate-pulse" />
          <span>3D ORBIT MODE · DRAG TO ROTATE</span>
          <button
            type="button"
            onClick={() => setOrbitInspect(false)}
            className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#F97316] px-2.5 py-0.5 text-[11px] font-semibold text-white cursor-pointer hover:bg-[#EA580C]"
          >
            <X className="w-3 h-3" />
            Exit
          </button>
        </div>
      )}

      {/* Minimal Right-Edge Chapter Dots */}
      <nav
        aria-label="Page sections"
        className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2.5 pointer-events-auto"
      >
        {ZONES.map((z) => {
          const isActive = activeZone === z.idx;
          return (
            <button
              key={z.idx}
              type="button"
              onClick={() => scrollToZone(z.idx)}
              aria-label={z.label}
              className="group flex items-center gap-2 py-1 pl-2 pr-1 cursor-pointer"
            >
              <span className="opacity-0 group-hover:opacity-100 transition-opacity px-2.5 py-0.5 rounded-full bg-[#0B0F17]/95 border border-white/15 font-mono text-[10px] uppercase tracking-widest text-white pointer-events-none">
                {z.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  isActive
                    ? "w-2.5 h-2.5 bg-[#14B8A6] shadow-[0_0_10px_#14B8A6]"
                    : "w-2 h-2 bg-white/30 group-hover:bg-white"
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Compact Bottom-Left 3D Controls (Desktop) */}
      <div className="hidden md:flex fixed bottom-6 left-6 z-40 pointer-events-auto items-center gap-2 p-1.5 rounded-full bg-[#0C111A]/85 backdrop-blur-xl border border-white/15 shadow-2xl">
        <div className="flex items-center gap-1.5 pl-2.5 pr-1">
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-label={`Set ${m.label} theme`}
              onClick={() => setMood(m.id)}
              className={`w-4 h-4 rounded-full transition-transform cursor-pointer border ${
                mood === m.id ? "scale-125 border-white" : "border-white/25 opacity-65 hover:opacity-100"
              }`}
              style={{ backgroundColor: m.dot }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={toggleExplode}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider border transition-all cursor-pointer ${
            exploded
              ? "bg-[#F97316] text-white border-[#F97316]"
              : "bg-white/5 text-white/85 border-white/15 hover:border-[#F97316]"
          }`}
        >
          <Sparkles className="w-3 h-3" />
          {exploded ? "Assemble" : "Explode"}
        </button>

        <button
          type="button"
          onClick={() => setOrbitInspect(!orbitInspect)}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider border transition-all cursor-pointer ${
            orbitInspect
              ? "bg-white text-[#080A0E] border-white font-bold"
              : "bg-white/5 text-white/85 border-white/15 hover:border-[#14B8A6]"
          }`}
        >
          <Orbit className="w-3 h-3" />
          {orbitInspect ? "Lock 3D" : "Orbit 3D"}
        </button>
      </div>
    </>
  );
}
