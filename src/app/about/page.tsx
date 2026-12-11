"use client";

import Image from "next/image";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, Terminal } from "lucide-react";
import { founders } from "@/data/founders";

const cardColors = ["bg-white", "bg-[#FFD700]", "bg-[#D0E5FF]"];
const badgeColors = ["bg-[#FF3B00] text-white", "bg-black text-white", "bg-black text-[#FFD700]"];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#FF3B00] text-white font-black text-xs uppercase tracking-widest border-2 border-black mb-6 shadow-[3px_3px_0_#000]">
              <Terminal className="w-4 h-4" /> About M4Y — Marketing For You
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter leading-[0.95] mb-6">
              3 Co-Founders{" "}
              <span className="bg-black text-white px-4 py-1 inline-block mt-2">
                Building Real Tech.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold max-w-3xl mx-auto bg-white p-6 border-4 border-black shadow-[8px_8px_0_#000] leading-relaxed">
              We kept the name <strong>Marketing For You (M4Y)</strong> and expanded from two to three co-founders—<strong>Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma</strong>—to build AI automations, AI agents, websites, mobile apps, and focused Meta Ads &amp; post designs directly for clients.
            </p>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 border-b-4 border-black bg-white">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {founders.map((f, idx) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ x: -3, y: -3 }}
                className={`${cardColors[idx % cardColors.length]} border-4 border-black p-8 shadow-[8px_8px_0_#000] flex flex-col justify-between transition-all`}
              >
                <div>
                  <div className="flex items-center gap-4 mb-5">
                    <div className="relative w-18 h-18 rounded-full border-4 border-black overflow-hidden bg-black text-[#FFD700] flex items-center justify-center font-black text-2xl shrink-0">
                      {f.avatar ? (
                        <Image src={f.avatar} alt={f.name} fill sizes="72px" className="object-cover" />
                      ) : (
                        <span>{f.initials}</span>
                      )}
                    </div>
                    <div>
                      <span
                        className={`inline-block font-black text-[11px] uppercase px-2.5 py-1 border-2 border-black mb-1.5 ${
                          badgeColors[idx % badgeColors.length]
                        }`}
                      >
                        {f.department}
                      </span>
                      <h2 className="text-2xl font-black uppercase">{f.name}</h2>
                    </div>
                  </div>
                  <p className="font-black text-xs uppercase tracking-wider text-black/60 mb-3">
                    {f.role}
                  </p>
                  <p className="font-bold text-sm sm:text-base text-black/85 leading-relaxed mb-8">
                    {f.bio}
                  </p>
                </div>

                {f.socials.linkedin ? (
                  <a
                    href={f.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-black text-sm uppercase tracking-wider hover:text-[#FF3B00] transition-colors"
                  >
                    LinkedIn Profile <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <Link
                    href="/book-call"
                    className="inline-flex items-center gap-2 font-black text-sm uppercase tracking-wider hover:text-[#FF3B00] transition-colors"
                  >
                    Connect With Co-Founder <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </motion.div>
            ))}
          </div>

          <div className="max-w-7xl mx-auto mt-12 border-4 border-black bg-[#F4F4F5] p-8 sm:p-10 shadow-[8px_8px_0_#000] flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl sm:text-3xl font-black uppercase mb-1">
                Ready to build your custom package?
              </h3>
              <p className="font-bold text-black/75">
                Pick your exact technologies or book a free 15-minute call directly with us.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/pricing#custom-builder" className="btn-accent text-sm sm:text-base">
                Build Custom Package
              </Link>
              <Link href="/book-call" className="btn-primary text-sm sm:text-base">
                Book Tech Call
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
