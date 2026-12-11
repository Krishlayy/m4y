"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check, X, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useThreeWorld } from "@/components/three/ThreeWorldContext";

const comparison = {
  before: {
    badge: "WITHOUT M4Y TECH",
    headline: "Manual ops, slow template site, and missed leads.",
    items: [
      "Manual WhatsApp replies & copy-pasting into spreadsheets",
      "Heavy template website invisible to Google & AI search",
      "Scattered marketing with unclear buttons and wasted Meta spend",
    ],
  },
  after: {
    badge: "WITH M4Y STUDIO",
    headline: "Automated AI agents, fast web & mobile tech, and clean Meta creative.",
    items: [
      "24/7 AI agents & automations qualify leads and book calls instantly",
      "Fast Next.js / 3D web & mobile apps indexed by Google & AI platforms",
      "High-contrast post designs & Meta ads built for measurable inquiries",
    ],
  },
};

export default function InteractiveProof() {
  const { proofState, setProofState } = useThreeWorld();
  const current = comparison[proofState];

  return (
    <section id="proof" className="py-20 sm:py-28 border-b border-white/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 pointer-events-auto">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#14B8A6] font-semibold mb-3">
              03 · THE UPGRADE
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Legacy setup vs.{" "}
              <span className="text-gradient-brand">M4Y Tech Stack.</span>
            </h2>
          </div>

          <div className="inline-flex p-1.5 rounded-full bg-[#0C111A]/90 backdrop-blur-md border border-white/20 w-fit">
            <button
              type="button"
              onClick={() => setProofState("before")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                proofState === "before"
                  ? "bg-[#F97316] text-white"
                  : "text-white/75 hover:text-white"
              }`}
            >
              Without M4Y
            </button>
            <button
              type="button"
              onClick={() => setProofState("after")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                proofState === "after"
                  ? "bg-[#14B8A6] text-[#070A10] font-bold"
                  : "text-white/75 hover:text-white"
              }`}
            >
              With M4Y
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={proofState}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className={`hud-panel p-8 sm:p-12 pointer-events-auto ${
              proofState === "after" ? "border-[#14B8A6]/50" : "border-[#F97316]/50"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-white/10">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white max-w-2xl">
                {current.headline}
              </h3>
              <span
                className={`font-mono text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full ${
                  proofState === "after"
                    ? "bg-[#14B8A6]/15 text-[#14B8A6] border border-[#14B8A6]/40"
                    : "bg-[#F97316]/15 text-[#F97316] border border-[#F97316]/40"
                }`}
              >
                {current.badge}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              {current.items.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl bg-[#070A10]/80 border border-white/12 p-6 flex items-start gap-3.5"
                >
                  {proofState === "after" ? (
                    <Check className="w-5 h-5 text-[#14B8A6] mt-0.5 shrink-0" />
                  ) : (
                    <X className="w-5 h-5 text-[#F97316] mt-0.5 shrink-0" />
                  )}
                  <p className="text-base font-medium text-white/90 leading-snug">
                    {item}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-sm text-white/65">
                Want to see how this applies to your business?
              </p>
              <Link href="/book-call" className="btn-accent text-sm sm:text-base">
                Get Your Free Tech Plan
                <ArrowUpRight className="w-4 h-4 ml-1.5" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
