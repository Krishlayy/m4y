"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { faqs } from "@/data/faqs";

export default function FAQPage() {
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.id || null);

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700] text-center">
          <div className="max-w-4xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              FAQ · M4Y (MARKETING FOR YOU)
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-5">
              Frequently Asked Questions
            </h1>
            <p className="text-lg sm:text-xl font-bold max-w-2xl mx-auto text-black/85">
              Plain-English answers on custom websites, software products, AI agents, mobile apps, and Technical SEO / GEO.
            </p>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 bg-[#F4F4F5]">
          <div className="max-w-4xl mx-auto space-y-5">
            {faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white border-4 border-black shadow-[6px_6px_0_#000] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 p-6 sm:p-8 text-left cursor-pointer hover:bg-[#FFD700]/20 transition-colors"
                  >
                    <span className="text-lg sm:text-2xl font-black uppercase tracking-tight pr-4">
                      {faq.question}
                    </span>
                    <div className="w-11 h-11 border-4 border-black shrink-0 flex items-center justify-center bg-[#FFD700]">
                      {isOpen ? (
                        <ChevronUp className="w-6 h-6" strokeWidth={3} />
                      ) : (
                        <ChevronDown className="w-6 h-6" strokeWidth={3} />
                      )}
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 sm:px-8 pb-7 pt-4 border-t-4 border-black font-bold text-base sm:text-lg text-black/80 leading-relaxed bg-[#F4F4F5]">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="max-w-4xl mx-auto mt-14 bg-black text-white border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#FF3B00] flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase text-[#FFD700] mb-1">
                Have another question?
              </h2>
              <p className="font-bold text-white/80">
                Talk directly with our engineering team in a free 15-min technical call.
              </p>
            </div>
            <Link href="/book-call" className="btn-accent shrink-0 text-base">
              Book Free Tech Call
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
