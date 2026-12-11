"use client";

import Image from "next/image";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { founders } from "@/data/founders";

const cardStyles = [
  { bg: "bg-white", badgeBg: "bg-[#FF3B00] text-white", shadow: "shadow-[8px_8px_0_0_#FF3B00]" },
  { bg: "bg-[#FFD700]", badgeBg: "bg-black text-white", shadow: "shadow-[8px_8px_0_0_#000]" },
  { bg: "bg-[#D0E5FF]", badgeBg: "bg-black text-[#FFD700]", shadow: "shadow-[8px_8px_0_0_#0044FF]" },
];

export default function FoundersSection() {
  return (
    <section className="bg-white text-black border-b-4 border-black py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-14">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FF3B00] text-white font-black text-xs uppercase tracking-widest border-2 border-black mb-4">
              04 · THE BUILDERS
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter leading-[0.95] text-black">
              3 Co-Founders.{" "}
              <span className="text-black bg-[#FFD700] px-3 py-1 border-4 border-black inline-block mt-2">
                Zero Middlemen.
              </span>
            </h2>
          </div>
          <Link href="/about" className="btn-outline text-sm sm:text-base shrink-0">
            About M4Y Studio
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {founders.map((f, i) => {
            const st = cardStyles[i % cardStyles.length];
            return (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                whileHover={{ x: -3, y: -3 }}
                className={`${st.bg} text-black p-7 sm:p-8 border-4 border-black ${st.shadow} flex flex-col justify-between relative overflow-hidden transition-all`}
              >
                <div className="text-8xl font-black leading-none opacity-10 absolute top-2 right-4 select-none pointer-events-none">
                  {f.initials[0]}
                </div>

                <div>
                  <div className="flex items-center gap-4 mb-5 relative z-10">
                    <div className="relative w-18 h-18 rounded-full border-4 border-black overflow-hidden bg-black text-[#FFD700] flex items-center justify-center font-black text-2xl shadow-[4px_4px_0_0_#000] shrink-0">
                      {f.avatar ? (
                        <Image src={f.avatar} alt={f.name} fill sizes="72px" className="object-cover" />
                      ) : (
                        <span>{f.initials}</span>
                      )}
                    </div>
                    <div>
                      <span
                        className={`inline-block font-black text-[11px] uppercase tracking-wider px-2.5 py-1 ${st.badgeBg} border-2 border-black mb-1.5`}
                      >
                        {f.department}
                      </span>
                      <h3 className="text-2xl font-black uppercase tracking-tight">
                        {f.name}
                      </h3>
                    </div>
                  </div>

                  <p className="font-black text-xs uppercase tracking-wider text-black/60 mb-3 relative z-10">
                    {f.role}
                  </p>
                  <p className="text-sm sm:text-base font-bold leading-relaxed text-black/85 mb-6 relative z-10">
                    {f.bio}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-black/15 relative z-10">
                  {f.socials.linkedin ? (
                    <a
                      href={f.socials.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-black text-xs uppercase tracking-wider hover:text-[#FF3B00] transition-colors"
                    >
                      LinkedIn
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="font-black text-xs uppercase tracking-wider text-black/55">
                      Product &amp; Tech
                    </span>
                  )}
                  <Link
                    href="/book-call"
                    className="btn-primary !py-2 !px-4 text-xs"
                  >
                    Book Call
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
