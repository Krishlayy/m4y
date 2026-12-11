"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, ChevronUp, Search } from "lucide-react";
import { faqs } from "@/data/faqs";

const quickLinks = [
  { label: "Free Websites / 48H Prototype Guide →", href: "/solutions/free-website-prototype" },
  { label: "Cheap vs. Affordable Custom Builds →", href: "/solutions/affordable-website-design" },
  { label: "How to Make a Website with AI →", href: "/solutions/ai-website-builder" },
  { label: "Best Tech & Meta Creative Agency Guide →", href: "/solutions/best-tech-and-marketing-agency" },
  { label: "AI Agents & Workflow Automation →", href: "/solutions/ai" },
  { label: "iOS & Android App Development →", href: "/solutions/app-development" },
  { label: "Meta Ads & Post Designs →", href: "/solutions/meta-ads" },
];

export default function SeoFaqPreview() {
  const featuredFaqs = faqs.slice(0, 5);
  const [openId, setOpenId] = useState<string | null>(featuredFaqs[0]?.id ?? null);

  return (
    <section className="py-20 sm:py-24 px-5 sm:px-8 border-b-4 border-black bg-[#F4F4F5] text-black">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Direct Answer Context & High-Intent Guide Links */}
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-4">
            <Search className="w-3.5 h-3.5 text-[#FF3B00]" />
            05 · SEARCH &amp; AI GUIDE
          </span>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-4 leading-[0.95]">
            Clear Answers.{" "}
            <span className="bg-[#FFD700] px-2.5 border-3 border-black inline-block mt-1">
              Zero Fluff.
            </span>
          </h2>
          <p className="font-bold text-black/80 text-base sm:text-lg mb-7 leading-relaxed">
            Whether you searched how to get a website for free, build a site with AI, hire an AI automation studio, or launch a mobile app—here is how M4Y engineers it properly.
          </p>

          <div className="bg-white border-4 border-black p-5 shadow-[6px_6px_0_#000] space-y-2.5">
            <p className="font-black text-xs uppercase tracking-widest text-[#FF3B00] mb-3">
              Deep-Dive Solution Guides
            </p>
            {quickLinks.map((ql) => (
              <Link
                key={ql.href}
                href={ql.href}
                className="flex items-center justify-between gap-2 font-black text-sm hover:text-[#FF3B00] py-1.5 border-b-2 border-black/10 last:border-b-0 transition-colors"
              >
                <span>{ql.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Right: Semantic Q&A Accordions */}
        <div className="lg:col-span-7 space-y-4">
          {featuredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white border-4 border-black shadow-[6px_6px_0_#000] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer hover:bg-[#FFD700]/20 transition-colors"
                >
                  <h3 className="text-base sm:text-xl font-black uppercase tracking-tight pr-3">
                    {faq.question}
                  </h3>
                  <div className="w-10 h-10 border-3 border-black shrink-0 flex items-center justify-center bg-[#FFD700]">
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5" strokeWidth={3} />
                    ) : (
                      <ChevronDown className="w-5 h-5" strokeWidth={3} />
                    )}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-6 pt-4 border-t-4 border-black font-bold text-sm sm:text-base text-black/80 leading-relaxed bg-[#F4F4F5]">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          <div className="pt-2">
            <Link href="/faq" className="btn-outline text-sm px-6 py-3">
              Read All 10 FAQs
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
