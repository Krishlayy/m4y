"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Bot,
  Eye,
  Hand,
  PackagePlus,
  Smile,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import AnimatedTextBackground from "@/components/ui/AnimatedTextBackground";
import { founders } from "@/data/founders";
import type { BitmojiExpression } from "@/components/home/HeroCharacterCanvas";

const HeroCharacterCanvas = dynamic(
  () => import("@/components/home/HeroCharacterCanvas"),
  { ssr: false }
);

const expressionMeta: Record<
  BitmojiExpression,
  {
    label: string;
    badge: string;
    bubble: string;
    title: string;
    copy: string;
    stageBg: string;
    icon: typeof Smile;
  }
> = {
  smirk: {
    label: "Cool Dev",
    badge: "MOOD: READY TO SHIP",
    bubble: "SUP?! WATCH ME TRACK!",
    title: "Move or Scroll — Watch His Eyes",
    copy: "Built with custom Three.js WebGL & motion engineering. Move cursor or scroll to dart eyes left/right.",
    stageBg: "bg-[#FFD700]",
    icon: Smile,
  },
  wink: {
    label: "Wink 48H",
    badge: "MOOD: PROTOTYPE WINK",
    bubble: "48H PREVIEW WINK ;)",
    title: "Free 48-Hour Website Prototype",
    copy: "Tap him again to cycle expressions—or grab & drag him in 3D to see his clenched teeth reaction!",
    stageBg: "bg-[#0044FF]",
    icon: Sparkles,
  },
  hyped: {
    label: "AI Hyped",
    badge: "MOOD: AI AGENT ONLINE",
    bubble: "AI BOT SYNCED!",
    title: "AI Bot Buddy + 3D Human Duo",
    copy: "Our AI companion drone projects a 3D hologram & syncs live with cursor tracking.",
    stageBg: "bg-[#F4F4F5]",
    icon: Zap,
  },
  focused: {
    label: "Locked In",
    badge: "MOOD: HEADSET FOCUS",
    bubble: "SHIPPING REAL CODE.",
    title: "Zero Templates. 100% Real Code.",
    copy: "Next.js, TypeScript, iOS & Android apps, cloud APIs & Meta creatives built directly by 3 co-founders.",
    stageBg: "bg-[#FF3B00]",
    icon: Bot,
  },
};

const exprOrder: BitmojiExpression[] = ["smirk", "wink", "hyped", "focused"];

export default function HeroSection() {
  const [expression, setExpression] = useState<BitmojiExpression>("smirk");
  const [isDragging, setIsDragging] = useState(false);
  const [scrollAlert, setScrollAlert] = useState(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mount the heavy WebGL scene only after first paint settles, and never for
  // users who prefer reduced motion. Keeps LCP/TBT low on phones.
  const [canvasReady, setCanvasReady] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const start = () => setCanvasReady(true);
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(start, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(start, 1200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const handleScrollImpulse = useCallback(() => {
    setScrollAlert(true);
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => setScrollAlert(false), 950);
  }, []);

  const cycleExpression = useCallback(() => {
    setExpression((prev) => {
      const idx = exprOrder.indexOf(prev);
      return exprOrder[(idx + 1) % exprOrder.length];
    });
  }, []);

  const current = expressionMeta[expression];
  const ActiveIcon = current.icon;

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 md:py-20 text-black border-b-4 border-black bg-white">
      <AnimatedTextBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12">
          {/* Left Kinetic Typography & Unmistakable CTAs */}
          <div className="lg:col-span-7 text-left">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ scale: 1.03 }}
              className="inline-flex items-center gap-2 px-4 py-2 border-4 border-black bg-black text-[#FFD700] font-black uppercase text-xs sm:text-sm tracking-wider shadow-[4px_4px_0px_#FF3B00] mb-6"
            >
              <Terminal className="w-4 h-4 text-[#FF3B00]" />
              M4Y · Marketing For You · Technology Studio
            </motion.div>

            {/* Masked Kinetic Reveal Headline */}
            <h1 className="text-4xl sm:text-6xl xl:text-[4.65rem] font-black uppercase leading-[0.95] tracking-tighter mb-6 text-black">
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "100%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="block"
                >
                  AI Agents,
                </motion.span>
              </span>

              <span className="block overflow-hidden py-1.5">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ rotate: -1, scale: 1.02 }}
                  className="bg-[#FFD700] text-black px-3 sm:px-4 py-1 inline-block border-4 border-black shadow-[6px_6px_0px_#000] cursor-default"
                >
                  Websites &amp; Apps.
                </motion.span>
              </span>

              <span className="block overflow-hidden mt-1">
                <motion.span
                  initial={{ y: "100%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.48, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block text-[#FF3B00] relative"
                >
                  Engineered Fast.
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="block h-1.5 w-full bg-black origin-left mt-1"
                  />
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.22 }}
              className="max-w-2xl text-base sm:text-xl text-black font-bold leading-relaxed mb-8 bg-white p-5 sm:p-6 border-4 border-black shadow-[6px_6px_0_#000]"
            >
              Beyond generic free website builders or raw AI templates: we build{" "}
              <span className="bg-[#FFD700] text-black px-1.5">AI automations</span>,{" "}
              <span className="bg-[#0044FF] text-white px-1.5">custom AI agents</span>,{" "}
              <span className="bg-[#FFD700] text-black px-1.5">Next.js websites (free 48H preview)</span>, and{" "}
              <span className="bg-[#FF3B00] text-white px-1.5">iOS &amp; Android apps</span>—plus Meta Ads &amp; post designs.
            </motion.p>

            {/* Big Unmistakable Neo-Brutalist Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.28 }}
              className="flex flex-col sm:flex-row flex-wrap gap-4"
            >
              <Link
                href="/pricing#custom-builder"
                className="btn-accent text-base sm:text-lg px-7 py-4"
              >
                <PackagePlus className="w-5 h-5 mr-2" />
                Build Custom Package
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>

              <Link
                href="/book-call"
                className="btn-primary text-base sm:text-lg px-7 py-4"
              >
                Get Free 48H Prototype
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>

              <a
                href="#technologies"
                className="btn-outline text-base px-6 py-4"
              >
                12 Services
                <ArrowDown className="w-5 h-5 ml-1.5" />
              </a>
            </motion.div>
          </div>

          {/* Right Interactive 3D Human Bitmoji + AI Robot Buddy Stage */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="bg-white border-4 border-black shadow-[10px_10px_0_#000] overflow-hidden">
              {/* Interactive Top Prompt Strip */}
              <div className="bg-black text-white px-3.5 py-2 border-b-4 border-black flex flex-wrap items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider">
                <span className="flex items-center gap-1 text-[#FFD700]">
                  <Eye className="w-3.5 h-3.5" /> Scroll/Move = Eyes
                </span>
                <span className="flex items-center gap-1 text-white">
                  <Hand className="w-3.5 h-3.5 text-[#FF3B00]" /> Tap = Mood · Drag = Teeth Out!
                </span>
              </div>

              {/* Three.js 3D Character Viewport */}
              <div
                className={`relative h-[290px] sm:h-[330px] ${
                  isDragging ? "bg-[#FF3B00]" : current.stageBg
                } border-b-4 border-black overflow-hidden transition-colors duration-200`}
              >
                {/* Crisp Comic Halftone / Coordinate Dots */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-15"
                  style={{
                    backgroundImage:
                      "radial-gradient(#000 1.25px, transparent 1.25px)",
                    backgroundSize: "16px 16px",
                  }}
                />

                <div className="relative z-10 w-full h-full">
                  {canvasReady && (
                    <HeroCharacterCanvas
                      expression={expression}
                      onTapExpression={cycleExpression}
                      onDragStateChange={setIsDragging}
                      onScrollImpulse={handleScrollImpulse}
                    />
                  )}
                </div>

                {/* Live Mood / Drag Reaction Tag */}
                <div
                  className={`absolute top-3 left-3 z-20 border-3 border-black px-2.5 py-1 font-black text-[11px] uppercase shadow-[3px_3px_0_#000] pointer-events-none transition-colors ${
                    isDragging
                      ? "bg-[#FFD700] text-black animate-pulse"
                      : "bg-white text-black"
                  }`}
                >
                  {isDragging ? "DRAGGING · TEETH OUT!" : current.badge}
                </div>

                {/* Creative Pop Comic Speech Bubble */}
                <motion.div
                  key={isDragging ? "drag-bubble" : scrollAlert ? "scroll-bubble" : expression}
                  initial={{ scale: 0.85, opacity: 0, rotate: -3 }}
                  animate={{ scale: 1, opacity: 1, rotate: isDragging ? 3 : -2 }}
                  transition={{ type: "spring", stiffness: 360, damping: 20 }}
                  className={`absolute top-3 right-3 z-20 border-3 border-black px-2.5 py-1 font-black text-[10px] uppercase shadow-[3px_3px_0_#000] pointer-events-none ${
                    isDragging
                      ? "bg-black text-[#FFD700]"
                      : scrollAlert
                        ? "bg-[#0044FF] text-white"
                        : "bg-[#FFD700] text-black"
                  }`}
                >
                  {isDragging
                    ? "YOINK!! WATCH MY TEETH!"
                    : scrollAlert
                      ? "EYES DARTING!"
                      : current.bubble}
                </motion.div>

                <div className="absolute bottom-3 left-3 z-20 bg-black text-[#FFD700] border-2 border-white px-2.5 py-1 font-black text-[10px] uppercase pointer-events-none">
                  M4Y DEV + HOLO BOT
                </div>

                <div className="absolute bottom-3 right-3 z-20 bg-white text-black border-3 border-black px-2.5 py-1 font-black text-[10px] uppercase shadow-[3px_3px_0_#000] pointer-events-none">
                  {isDragging ? "RELEASE TO RELAX" : "DRAG OR TAP ME!"}
                </div>
              </div>

              {/* Expression Switcher Pills */}
              <div className="p-5 sm:p-6 bg-white">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                  {exprOrder.map((m) => (
                    <motion.button
                      key={m}
                      type="button"
                      onClick={() => setExpression(m)}
                      whileTap={{ scale: 0.94 }}
                      className={`px-2.5 py-2 border-3 border-black font-black text-[11px] uppercase cursor-pointer ${
                        expression === m
                          ? "!bg-black !text-[#FFD700] shadow-[2px_2px_0_#FF3B00]"
                          : "bg-[#F4F4F5] text-black hover:bg-[#FFD700]"
                      }`}
                    >
                      {expressionMeta[m].label}
                    </motion.button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={isDragging ? "drag" : expression}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="flex items-start gap-3"
                  >
                    <div
                      className={`w-10 h-10 ${
                        isDragging
                          ? "bg-[#FF3B00] text-white"
                          : "bg-[#FFD700] text-black"
                      } border-3 border-black flex items-center justify-center shrink-0 transition-colors`}
                    >
                      <ActiveIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-black text-base sm:text-lg uppercase text-black leading-tight">
                        {isDragging ? "Whoa! Watch Those Teeth!" : current.title}
                      </h2>
                      <p className="text-xs sm:text-sm font-bold text-black/75 mt-1">
                        {isDragging
                          ? "Release mouse or finger to let him relax—or keep pulling to orbit in 3D!"
                          : current.copy}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 3-Co-Founder Bitmoji Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.3 }}
          className="border-4 border-black shadow-[8px_8px_0px_#000] bg-white text-black"
        >
          <div className="border-b-4 border-black px-4 py-2.5 bg-black flex flex-wrap items-center justify-between gap-2">
            <p className="text-[#FFD700] font-black text-xs uppercase tracking-widest">
              Expanded To 3 Co-Founders · Direct Engineering
            </p>
            <Link
              href="/founders"
              className="text-white font-black text-xs uppercase tracking-wider hover:text-[#FFD700] underline underline-offset-4"
            >
              Meet The Team →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y-4 sm:divide-y-0 sm:divide-x-4 divide-black">
            {founders.map((f) => (
              <motion.a
                key={f.id}
                href={f.socials.linkedin || "/founders"}
                target={f.socials.linkedin ? "_blank" : undefined}
                rel={f.socials.linkedin ? "noopener noreferrer" : undefined}
                whileHover={{ backgroundColor: "#FFD700" }}
                transition={{ duration: 0.15 }}
                className="p-4 sm:p-5 flex items-center gap-4 group transition-colors"
              >
                <div className="relative w-16 h-16 border-4 border-black rounded-full overflow-hidden bg-white shrink-0 shadow-[3px_3px_0px_#000]">
                  <Image src={f.avatar} alt={f.name} fill sizes="64px" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="font-black text-sm sm:text-base uppercase tracking-tight text-black truncate">
                    {f.name}
                  </p>
                  <p className="font-bold text-[11px] bg-black text-white px-2 py-0.5 mt-1 inline-block">
                    {f.department}
                  </p>
                </div>
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
