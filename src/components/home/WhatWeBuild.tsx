"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";

const examples = [
  {
    industry: "🍕 Restaurant / Local Shop",
    before:
      "People cannot find you on Google, no clean menu website, and you lose orders to food apps charging 30% commission.",
    bg: "bg-black",
    text: "text-white",
    accent: "bg-[#FFD700] text-black",
    steps: [
      {
        when: "Day 1–2",
        what: "Build a fast mobile website with your menu, photos, Google Map & direct WhatsApp order button.",
      },
      {
        when: "Week 1",
        what: "Shoot 3 simple short food/shop videos & show ads to people living within 5 km of your shop.",
      },
      {
        when: "Week 2+",
        what: "Send weekly special offers on WhatsApp to past customers so they keep coming back.",
      },
    ],
    result: "More direct walk-ins and WhatsApp orders without paying heavy app commissions.",
  },
  {
    industry: "👕 Clothing / Online Store",
    before:
      "Great products, but Instagram looks messy, website loads slowly, and visitors leave without buying.",
    bg: "bg-[#FFD700]",
    text: "text-black",
    accent: "bg-black text-white",
    steps: [
      {
        when: "Day 1–3",
        what: "Upgrade your brand look & build a fast mobile store page where buying takes 2 taps.",
      },
      {
        when: "Week 1",
        what: "Run clean Instagram Reels ads showing real people wearing/using your product.",
      },
      {
        when: "Week 2+",
        what: "Send automatic WhatsApp reminders to people who added items to cart but didn't finish.",
      },
    ],
    result: "Consistent daily online orders and a brand page people actually trust.",
  },
  {
    industry: "🏋️ Coach / Clinic / Service",
    before:
      "You are great at your work, but spend hours replying to random DMs and still get very few serious bookings.",
    bg: "bg-black",
    text: "text-white",
    accent: "bg-white text-black",
    steps: [
      {
        when: "Day 1–2",
        what: "Build a clear service website showing your prices, reviews, and an instant 'Book Call' button.",
      },
      {
        when: "Week 1",
        what: "Run targeted Google & Instagram ads to people actively searching for help in your city.",
      },
      {
        when: "Week 2+",
        what: "WhatsApp auto-reply answers basic questions and only sends serious buyers to your calendar.",
      },
    ],
    result: "Steady booked appointments every week without chasing people manually.",
  },
];

export default function WhatWeBuild() {
  const [active, setActive] = useState(0);
  const current = examples[active];

  return (
    <section className="bg-[#F4F4F5] text-black border-b-4 border-black py-20 md:py-28">
      <div className="w-full px-5 sm:px-8 md:px-14 lg:px-24 xl:px-32">
        {/* Heading */}
        <div className="mb-10 md:mb-12 max-w-3xl">
          <div className="inline-block bg-black text-[#FFD700] px-3 py-1 font-black text-xs uppercase tracking-widest border-2 border-black mb-4">
            Real-World Examples
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter leading-[0.95] mb-4">
            See How We Help{" "}
            <span className="text-white bg-[#FF3B00] px-3 py-1 border-4 border-black inline-block mt-1">
              A Business Like Yours.
            </span>
          </h2>
          <p className="text-base sm:text-lg font-bold text-black/75 leading-relaxed">
            Pick a business type below to see the exact problem, what we build, and what changes.
          </p>
        </div>

        {/* Industry Tabs */}
        <div className="flex flex-wrap gap-3 mb-10">
          {examples.map((item, i) => (
            <button
              key={item.industry}
              type="button"
              onClick={() => setActive(i)}
              className={`px-5 py-3 font-black text-sm uppercase tracking-wide border-4 border-black transition-all duration-150 cursor-pointer ${
                active === i
                  ? "bg-black text-[#FFD700] shadow-none translate-x-[2px] translate-y-[2px]"
                  : "bg-white text-black shadow-[4px_4px_0_#000] hover:bg-[#FFD700]"
              }`}
            >
              {item.industry}
            </button>
          ))}
        </div>

        {/* 3D Flip Transition Container */}
        <div style={{ perspective: "1400px" }}>
          <motion.div
            key={active}
            initial={{ opacity: 0, rotateX: -12, y: 20 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left: Before M4Y */}
            <div
              className={`lg:col-span-5 ${current.bg} ${current.text} border-4 border-black shadow-[8px_8px_0_#000] p-7 sm:p-9 flex flex-col justify-between`}
            >
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest mb-4 bg-[#FF3B00] text-white px-3 py-1 border-2 border-black">
                  <XCircle className="w-4 h-4" />
                  Before M4Y (The Problem)
                </div>
                <p className="text-xl sm:text-2xl font-black leading-snug mb-8">
                  &ldquo;{current.before}&rdquo;
                </p>
              </div>

              <div className={`${current.accent} border-4 border-black p-5`}>
                <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest mb-2">
                  <CheckCircle2 className="w-4 h-4" />
                  After M4Y (The Result)
                </div>
                <p className="font-black text-base sm:text-lg leading-snug">
                  {current.result}
                </p>
              </div>
            </div>

            {/* Right: 3 Clear Steps */}
            <div className="lg:col-span-7 bg-white border-4 border-black shadow-[8px_8px_0_#000] flex flex-col justify-between">
              <div className="bg-black text-white px-6 py-4 flex justify-between items-center border-b-4 border-black">
                <span className="font-black text-xs uppercase tracking-widest text-[#FFD700]">
                  What We Build Step By Step
                </span>
                <span className="font-black text-xs uppercase text-white/60">
                  Simple Plan
                </span>
              </div>

              <div className="divide-y-4 divide-black flex-1">
                {current.steps.map((step, idx) => (
                  <div
                    key={step.when}
                    className="p-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 hover:bg-[#FFD700]/25 transition-colors"
                  >
                    <div className="shrink-0 flex items-center gap-3">
                      <span className="w-8 h-8 bg-black text-[#FFD700] font-black text-sm flex items-center justify-center border-2 border-black">
                        {idx + 1}
                      </span>
                      <span className="font-mono text-xs font-black uppercase bg-[#D0E5FF] border-2 border-black px-2.5 py-1">
                        {step.when}
                      </span>
                    </div>
                    <p className="font-bold text-sm sm:text-base text-black/85 leading-relaxed">
                      {step.what}
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-[#FFD700] border-t-4 border-black flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="font-black text-base sm:text-lg uppercase tracking-tight">
                  Want a simple plan like this for your business?
                </span>
                <Link href="/book-call" className="btn-primary shrink-0 !py-3 !px-5 !text-sm">
                  Get Free Plan
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
