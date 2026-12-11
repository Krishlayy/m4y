"use client";

import Image from "next/image";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { founders } from "@/data/founders";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";

const cardColors = ["bg-white", "bg-[#FFD700]", "bg-[#D0E5FF]"];

export default function FoundersPage() {
  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-5xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              3 CO-FOUNDERS · M4Y (MARKETING FOR YOU)
            </span>
            <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter mb-4">
              Meet Kishalay, Ayushman &amp; Bhairav K Sharma.
            </h1>
            <p className="text-lg sm:text-xl font-bold max-w-2xl text-black/85">
              Three builders engineering AI automations, AI agents, websites, mobile apps, SaaS, and focused Meta Ads &amp; post designs directly for you.
            </p>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 bg-[#F4F4F5]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {founders.map((founder, idx) => (
              <div
                key={founder.id}
                className={`border-4 border-black p-8 shadow-[8px_8px_0_#000] flex flex-col justify-between ${
                  cardColors[idx % cardColors.length]
                }`}
              >
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="relative w-18 h-18 rounded-full overflow-hidden border-4 border-black shrink-0 bg-black text-[#FFD700] flex items-center justify-center font-black text-2xl">
                      {founder.avatar ? (
                        <Image src={founder.avatar} alt={founder.name} fill sizes="72px" className="object-cover" />
                      ) : (
                        <span>{founder.initials}</span>
                      )}
                    </div>
                    <div>
                      <h2 className="text-2xl font-black uppercase">{founder.name}</h2>
                      <p className="font-black text-[11px] uppercase tracking-wider bg-black text-white px-2.5 py-1 inline-block mt-1">
                        {founder.department}
                      </p>
                    </div>
                  </div>
                  <p className="font-black text-xs uppercase tracking-wider text-black/60 mb-3">
                    {founder.role}
                  </p>
                  <p className="font-bold text-sm sm:text-base text-black/85 leading-relaxed mb-6">
                    {founder.bio}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-7">
                    {founder.skills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 bg-white text-black border-2 border-black font-black text-xs uppercase"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t-4 border-black/15">
                  {founder.socials.linkedin ? (
                    <a
                      href={founder.socials.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-black text-sm uppercase hover:text-[#FF3B00]"
                    >
                      LinkedIn <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <span className="font-black text-xs uppercase text-black/60">Co-Founder</span>
                  )}
                  <Link href="/book-call" className="btn-primary !py-2.5 !px-4 text-xs">
                    Book Call <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
