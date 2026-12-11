"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Globe, Megaphone, MessageCircle, TrendingUp } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const panels = [
  {
    num: "01",
    tag: "WEBSITES",
    color: "#CCFF00",
    title: "Sites That Sell.",
    desc: "Fast, mobile-ready websites that make people trust your brand in 3 seconds.",
    highlight: "First preview in 24 hours",
    icon: Globe,
  },
  {
    num: "02",
    tag: "SMART ADS",
    color: "#00F0FF",
    title: "Ads To Buyers.",
    desc: "Instagram & Google ads shown only to real customers near you.",
    highlight: "Stop wasting money on random clicks",
    icon: Megaphone,
  },
  {
    num: "03",
    tag: "WHATSAPP AI",
    color: "#FF2A85",
    title: "24/7 Auto-Reply.",
    desc: "Instant WhatsApp messages share prices & book calls while you sleep.",
    highlight: "Replies in under 2 seconds",
    icon: MessageCircle,
  },
  {
    num: "04",
    tag: "RESULTS",
    color: "#FFFFFF",
    title: "You Grow.",
    desc: "More daily calls, more WhatsApp orders, and zero tech headaches.",
    highlight: "100% owned by you",
    icon: TrendingUp,
  },
];

export default function CrazyHorizontalTrack() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const section = sectionRef.current!;
      const track = trackRef.current!;

      const getDistance = () =>
        Math.max(track.scrollWidth - section.clientWidth, 0);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.min(Math.max(getDistance(), 600), 2800)}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: "transform" });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative bg-[#0C0C10] text-white border-b border-white/10 overflow-hidden md:h-screen md:flex md:flex-col md:justify-center py-16 md:py-0"
    >
      {/* Top Bar + Horizontal Progress */}
      <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 mb-8 md:mb-10 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#CCFF00] mb-2">
            [ 01 ] WHAT WE DO — SCROLL SIDEWAYS
          </p>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter">
            Four steps to more sales.
          </h2>
        </div>

        <span className="md:hidden font-mono text-[11px] text-[#CCFF00] uppercase tracking-widest shrink-0">
          SWIPE →
        </span>

        <div className="hidden md:block w-52 h-[2px] bg-white/15 overflow-hidden mb-2">
          <div
            ref={progressRef}
            className="w-full h-full bg-[#CCFF00] origin-left"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>

      {/* Track: Horizontal Scroll on Desktop (GSAP), Native Snap-Swipe on Mobile */}
      <div
        ref={trackRef}
        data-cursor="SCROLL"
        className="flex md:flex-nowrap gap-5 sm:gap-8 px-5 sm:px-8 md:px-16 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-4 md:pb-0 no-scrollbar"
      >
        {panels.map((panel) => {
          const Icon = panel.icon;
          return (
            <div
              key={panel.num}
              className="snap-center shrink-0 w-[85vw] sm:w-[70vw] md:w-[46vw] lg:w-[38vw] rounded-3xl bg-[#050507] border p-7 sm:p-10 flex flex-col justify-between min-h-[340px] sm:min-h-[400px] relative overflow-hidden group"
              style={{ borderColor: `${panel.color}44` }}
            >
              {/* Top Neon Accent Strip */}
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{
                  backgroundColor: panel.color,
                  boxShadow: `0 0 22px ${panel.color}`,
                }}
              />

              <div>
                <div className="flex items-center justify-between mb-8">
                  <span
                    className="w-12 h-12 rounded-2xl flex items-center justify-center border"
                    style={{
                      backgroundColor: `${panel.color}15`,
                      borderColor: `${panel.color}55`,
                      color: panel.color,
                    }}
                  >
                    <Icon className="w-6 h-6" />
                  </span>

                  <span
                    className="text-5xl sm:text-6xl font-black tracking-tighter text-transparent select-none"
                    style={{ WebkitTextStroke: `1.5px ${panel.color}` }}
                  >
                    {panel.num}
                  </span>
                </div>

                <p
                  className="font-mono text-xs uppercase tracking-widest mb-2"
                  style={{ color: panel.color }}
                >
                  {panel.tag}
                </p>

                <h3 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white mb-4">
                  {panel.title}
                </h3>

                <p className="text-base sm:text-lg text-zinc-400 leading-relaxed">
                  {panel.desc}
                </p>
              </div>

              <div
                className="mt-8 pt-5 border-t border-white/10 font-mono text-xs sm:text-sm font-bold uppercase tracking-wider"
                style={{ color: panel.color }}
              >
                ✓ {panel.highlight}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
