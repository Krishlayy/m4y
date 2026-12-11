"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  useAnimationFrame,
  useMotionValue,
} from "framer-motion";

function VelocityBand({
  children,
  baseVelocity = -2.2,
  outlined = false,
}: {
  children: string;
  baseVelocity?: number;
  outlined?: boolean;
}) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 350,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 3.5], {
    clamp: false,
  });
  const skewX = useTransform(smoothVelocity, [-1500, 1500], [-6, 6]);
  const directionFactor = useRef(1);

  useAnimationFrame((_, delta) => {
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) directionFactor.current = -1;
    else if (vf > 0) directionFactor.current = 1;

    moveBy += directionFactor.current * moveBy * Math.min(Math.abs(vf), 2.5);
    const next = baseX.get() + moveBy;
    // Wrap seamlessly between -50% and 0%
    if (next <= -50) baseX.set(next + 50);
    else if (next >= 0) baseX.set(next - 50);
    else baseX.set(next);
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  return (
    <div className="overflow-hidden whitespace-nowrap py-2">
      <motion.div
        style={{ x, skewX }}
        className="flex whitespace-nowrap will-change-transform"
      >
        {[0, 1].map((i) => (
          <span
            key={i}
            className={`text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter pr-10 ${
              outlined ? "text-transparent" : "text-white/90"
            }`}
            style={
              outlined
                ? { WebkitTextStroke: "1.5px rgba(204, 255, 0, 0.55)" }
                : undefined
            }
          >
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export default function VelocityMarquee() {
  return (
    <section
      aria-hidden="true"
      className="bg-[#050507] border-b border-white/10 py-6 sm:py-10 select-none overflow-hidden"
    >
      <VelocityBand baseVelocity={-2.5} outlined>
        WEBSITES · ADS · WHATSAPP · GROWTH · 24H LAUNCH ·&nbsp;
      </VelocityBand>
      <VelocityBand baseVelocity={2.2}>
        SIMPLE WORDS · REAL BUYERS · ZERO JARGON · M4Y STUDIO ·&nbsp;
      </VelocityBand>
    </section>
  );
}
