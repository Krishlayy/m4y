"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "How fast can you build my website?",
    a: "We share your first live website preview within 24–48 hours. Once you approve it, your full site goes live in just a few days.",
  },
  {
    q: "I don't know anything about tech or ads. Is that okay?",
    a: "Yes — 100%. We explain everything in simple language, handle all the setup, and send you easy-to-read updates on WhatsApp.",
  },
  {
    q: "Do I own my website and ad accounts?",
    a: "Yes, always. Everything — your domain, website code, Instagram ads, and customer list — stays in your name.",
  },
  {
    q: "How much does it cost to start?",
    a: "Your first strategy chat and growth plan are completely free. After that, clear monthly plans start at ₹15,000/mo with zero hidden charges.",
  },
];

export default function SimpleFAQ() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section className="bg-white text-black border-b-4 border-black py-20 md:py-28">
      <div className="w-full px-5 sm:px-8 md:px-14 lg:px-24 xl:px-32">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-block bg-[#FFD700] text-black px-3 py-1 font-black text-xs uppercase tracking-widest border-2 border-black mb-4">
              Quick Answers
            </div>
            <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter leading-tight">
              Common Questions.
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((item, i) => {
              const isOpen = openIndex === i;
              return (
                <div
                  key={item.q}
                  className={`border-4 border-black bg-white transition-all duration-150 ${
                    isOpen
                      ? "shadow-[8px_8px_0_#FF3B00]"
                      : "shadow-[4px_4px_0_#000]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : i)}
                    className="w-full text-left px-6 py-5 flex justify-between items-center gap-4 cursor-pointer"
                  >
                    <span className="font-black text-base sm:text-lg uppercase tracking-tight">
                      {item.q}
                    </span>
                    <span
                      className={`w-8 h-8 border-4 border-black flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 bg-[#FFD700]" : "bg-white"
                      }`}
                    >
                      <ChevronDown className="w-5 h-5" />
                    </span>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 pt-1 text-black/80 font-bold text-sm sm:text-base leading-relaxed border-t-2 border-black/15">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
