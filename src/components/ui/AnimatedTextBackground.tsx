"use client";

import { motion } from "framer-motion";

export default function AnimatedTextBackground() {
  return (
    <div
      className="absolute inset-0 z-0 overflow-hidden bg-white pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Crisp Architectural Coordinate Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0, 0, 0, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.055) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Signature Diagonal M4Y Kinetic Watermark */}
      <div className="absolute inset-0 flex flex-col justify-center opacity-100 -rotate-2 scale-105">
        <motion.div
          animate={{ x: ["-50%", "0%"] }}
          transition={{ ease: "linear", duration: 30, repeat: Infinity }}
          className="whitespace-nowrap font-black text-[9.5vw] leading-[0.88] text-black/[0.035] tracking-tighter w-[200vw]"
        >
          AI AGENTS • AUTOMATIONS • WEBSITES • APPS • AI AGENTS • AUTOMATIONS •
        </motion.div>

        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ ease: "linear", duration: 24, repeat: Infinity }}
          className="whitespace-nowrap font-black text-[11.5vw] leading-[0.88] text-transparent tracking-tighter w-[200vw] mt-4"
          style={{ WebkitTextStroke: "2px rgba(0, 0, 0, 0.06)" }}
        >
          MARKETING FOR YOU • M4Y TECH • MARKETING FOR YOU • M4Y TECH •
        </motion.div>

        <motion.div
          animate={{ x: ["-50%", "0%"] }}
          transition={{ ease: "linear", duration: 22, repeat: Infinity }}
          className="whitespace-nowrap font-black text-[8.5vw] leading-[0.88] text-black/[0.035] tracking-tighter w-[200vw] mt-4"
        >
          SAAS • CLOUD APIS • TECHNICAL SEO • AI AGENTS • SAAS • CLOUD APIS •
        </motion.div>
      </div>

      {/* Crisp Floating Neo-Brutalist Geometric Registration Accents (Desktop) */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ ease: "linear", duration: 28, repeat: Infinity }}
        className="hidden lg:block absolute top-14 right-[42%] w-10 h-10 border-4 border-black bg-[#FFD700] shadow-[3px_3px_0_#000]"
      />
      <motion.div
        animate={{ y: [0, -14, 0], rotate: [12, 20, 12] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="hidden lg:block absolute bottom-32 left-[4%] w-7 h-7 border-3 border-black bg-[#FF3B00] shadow-[3px_3px_0_#000]"
      />
    </div>
  );
}
