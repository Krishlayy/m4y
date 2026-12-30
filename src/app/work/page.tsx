import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { caseStudies } from "@/data/case-studies";

export const metadata: Metadata = {
  title: "Work & Tech Blueprints — Software, AI Agents, Web & Apps",
  description:
    "Explore M4Y engineering blueprints: WhatsApp AI agents, CRM automation, Next.js 3D web platforms, mobile apps, and custom SaaS billing software.",
  alternates: {
    canonical: `${getSiteUrl()}/work`,
  },
};

const cardColors = [
  "bg-white text-black",
  "bg-[#FFD700] text-black",
  "bg-[#D0E5FF] text-black",
  "bg-white text-black",
];

export default function WorkPage() {
  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#F4F4F5]">
          <div className="max-w-5xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-[#FF3B00] text-white font-black text-xs uppercase tracking-widest border-2 border-black mb-5 shadow-[3px_3px_0_#000]">
              WORK &amp; TECH BLUEPRINTS
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-6">
              Real systems.{" "}
              <span className="bg-[#FFD700] px-3 border-4 border-black inline-block mt-1">
                Built to ship.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold text-black/80 max-w-2xl mb-8">
              See the exact AI agents, automations, custom websites, SaaS software, and mobile apps we deliver.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/book-call" className="btn-primary text-base">
                Build a Similar System
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link href="/case-studies" className="btn-outline text-base">
                Detailed Case Studies
              </Link>
            </div>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 border-b-4 border-black bg-white">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            {caseStudies.map((item, idx) => (
              <div
                key={item.id}
                className={`border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#000] flex flex-col justify-between gap-8 ${
                  cardColors[idx % cardColors.length]
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b-4 border-black/15">
                    <span className="text-3xl font-black text-[#FF3B00]">0{idx + 1}</span>
                    <span className="px-3 py-1 bg-black text-[#FFD700] font-black text-xs uppercase tracking-wider">
                      {item.roi}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black uppercase mb-3 leading-tight">
                    {item.title}
                  </h2>
                  <p className="text-xs font-black uppercase tracking-widest text-black/60 mb-4">
                    {item.industry} · Timeline: {item.timeline}
                  </p>
                  <p className="font-bold text-base text-black/85 leading-relaxed mb-6">
                    {item.solution}
                  </p>

                  <ul className="space-y-2.5">
                    {item.approach.map((step) => (
                      <li key={step} className="flex items-start gap-2.5 font-bold text-sm sm:text-base">
                        <Check className="w-5 h-5 text-[#FF3B00] shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href={`/case-studies/${item.slug}`} className="btn-primary flex-1 justify-center text-sm sm:text-base">
                    Read Breakdown
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                  <Link href="/book-call" className="btn-outline justify-center text-sm sm:text-base">
                    Request This Build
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
