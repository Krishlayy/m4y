"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const steps = [
  {
    num: "01",
    tag: "15-MIN TECH CALL",
    title: "Map your workflow or product",
    desc: "Tell us what manual tasks slow you down—or what website, mobile app, or AI agent you want to launch.",
    color: "#14B8A6",
  },
  {
    num: "02",
    tag: "48-HOUR PROTOTYPE",
    title: "We architect & build fast",
    desc: "You see an interactive working preview in days, then we engineer the full AI pipeline, web platform, or mobile app.",
    color: "#F97316",
  },
  {
    num: "03",
    tag: "LAUNCH & SCALE",
    title: "Deploy, automate & reach buyers",
    desc: "Go live with full code ownership, SEO + AI search indexing, and optional Meta Ads & post designs to drive traffic.",
    color: "#F5F2EB",
  },
];

export default function HowItWorks3D() {
  return (
    <section
      id="how-it-works"
      className="py-20 sm:py-28 border-b border-white/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Open Window exposing 3D Pipeline Hub */}
          <div className="lg:col-span-5 min-h-[220px] lg:min-h-[420px] flex flex-col justify-end pointer-events-auto">
            <div className="hud-panel p-6 sm:p-8 max-w-md">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F97316] font-semibold mb-2">
                ENGINEERING SPEED
              </p>
              <h3 className="font-display text-2xl font-bold text-white mb-2">
                Built directly by engineers.
              </h3>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed mb-5">
                No agency account layers or weeks of slide decks. We ship real software, AI agents, and clean Meta creatives fast.
              </p>
              <Link href="/work" className="btn-outline !py-2.5 !px-5 text-sm">
                See Tech Blueprints
                <ArrowUpRight className="w-4 h-4 ml-1.5" />
              </Link>
            </div>
          </div>

          {/* Right Large Step Cards */}
          <div className="lg:col-span-7">
            <div className="mb-8 pointer-events-auto">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F97316] font-semibold mb-3">
                02 · HOW WE SHIP
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-3">
                From idea to live{" "}
                <span className="text-gradient-brand">production tech.</span>
              </h2>
              <p className="text-base text-white/75">
                Clear milestones, transparent pricing, and 100% ownership from day one.
              </p>
            </div>

            <div className="space-y-5">
              {steps.map((step, i) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="hud-panel p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 pointer-events-auto"
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center font-display text-2xl font-extrabold shrink-0 border border-white/15 bg-white/5"
                    style={{ color: step.color }}
                  >
                    {step.num}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                        {step.title}
                      </h3>
                      <span className="font-mono text-xs uppercase tracking-widest text-white/55 shrink-0">
                        {step.tag}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
