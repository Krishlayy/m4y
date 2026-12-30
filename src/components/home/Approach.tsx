"use client";

import { motion } from "framer-motion";
import { ArrowRight, Code2, Cpu, Rocket, SearchCheck } from "lucide-react";
import Link from "next/link";

const steps = [
  {
    icon: Cpu,
    step: "01 · Pick Your Tech Stack",
    description:
      "Use our Custom Package Builder to select custom software, AI agents, Next.js website dev, mobile apps, or cloud APIs—zero bloated bundles.",
  },
  {
    icon: Code2,
    step: "02 · Free 48-Hour Prototype",
    description:
      "Instead of guessing from AI templates or free builders, preview a real interactive concept of your system in 48 hours.",
  },
  {
    icon: SearchCheck,
    step: "03 · Built For Google & AI Search",
    description:
      "Every web build ships with Schema.org JSON-LD, Core Web Vitals, and llms.txt so Google, ChatGPT, and Perplexity index you first.",
  },
  {
    icon: Rocket,
    step: "04 · Deploy, Own & Scale",
    description:
      "Launch on your own cloud infrastructure or app stores with 100% source code ownership, documentation, and direct engineering support.",
  },
];

export default function Approach() {
  return (
    <section className="bg-[#F4F4F5] text-black py-20 md:py-28 border-b-4 border-black overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="mb-14 max-w-3xl">
          <p className="font-black text-xs uppercase tracking-widest text-[#FF3B00] mb-3">
            02 · HOW WE WORK
          </p>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter mb-5 uppercase leading-[0.95]">
            Simple from{" "}
            <span className="text-white bg-[#FF3B00] px-3 py-1 border-4 border-black shadow-[4px_4px_0px_#000] inline-block mt-1">
              idea to launch.
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-black font-bold leading-relaxed border-l-4 border-[#FF3B00] pl-5">
            Custom packages, direct engineering, and 100% ownership from day one.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (index % 2) * 0.08 }}
                whileHover={{ x: -3, y: -3 }}
                className="border-4 border-black bg-white p-8 sm:p-10 flex flex-col justify-between shadow-[8px_8px_0px_#000] hover:shadow-[12px_12px_0px_#000] transition-all"
              >
                <div>
                  <motion.div
                    whileHover={{ rotate: -6, scale: 1.06 }}
                    className="text-[#FFD700] mb-6 bg-black inline-block p-4 border-4 border-black"
                  >
                    <Icon className="w-8 h-8" />
                  </motion.div>
                  <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-4">
                    {item.step}
                  </h3>
                  <p className="text-black/80 leading-relaxed font-bold text-base sm:text-lg mb-8">
                    {item.description}
                  </p>
                </div>

                <Link
                  href="/pricing#custom-builder"
                  className="inline-flex items-center gap-2 font-black uppercase tracking-wider text-sm border-b-4 border-black hover:text-[#FF3B00] hover:border-[#FF3B00] pb-1 w-fit transition-colors"
                >
                  Build Custom Package
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
