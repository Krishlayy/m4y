import Link from "next/link";
import { ArrowRight, Code2, Cpu, ShieldCheck, Terminal } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { businessRegistration } from "@/data/business";

const pillars = [
  {
    badge: "01 · CUSTOM WEBSITES",
    title: "Next.js & 3D Web Systems",
    desc: "Fast, server-rendered websites built for Google Core Web Vitals and AI discovery—starting with a free 48-hour interactive prototype.",
    bg: "bg-white",
  },
  {
    badge: "02 · SOFTWARE PRODUCTS",
    title: "SaaS, Apps & Internal Tools",
    desc: "Custom web software, client portals, PostgreSQL backends, cloud APIs, and cross-platform iOS & Android mobile applications.",
    bg: "bg-[#FFD700]",
  },
  {
    badge: "03 · AUTONOMOUS AI",
    title: "AI Agents & Automations",
    desc: "Production AI agents trained on your business data (RAG), WhatsApp Cloud API workflows, CRM sync, and automated booking systems.",
    bg: "bg-[#D0E5FF]",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#FF3B00] text-white font-black text-xs uppercase tracking-widest border-2 border-black mb-6 shadow-[3px_3px_0_#000]">
              <Terminal className="w-4 h-4" /> About M4Y — Pure Tech Studio
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter leading-[0.95] mb-6">
              Pure Tech Only.{" "}
              <span className="bg-black text-white px-4 py-1 inline-block mt-2">
                Software, Web &amp; AI.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold max-w-3xl mx-auto bg-white p-6 border-4 border-black shadow-[8px_8px_0_#000] leading-relaxed">
              We started under the name <strong>Marketing For You (M4Y)</strong> and evolved completely into a dedicated technology studio. While we kept the brand name, we no longer run marketing campaigns—we focus 100% on engineering <strong>custom websites, software products, mobile apps, and AI agents</strong>.
            </p>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 border-b-4 border-black bg-white">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {pillars.map((p) => (
              <div
                key={p.badge}
                className={`${p.bg} border-4 border-black p-8 shadow-[8px_8px_0_#000] flex flex-col justify-between`}
              >
                <div>
                  <span className="inline-block font-black text-xs uppercase px-3 py-1 bg-black text-[#FFD700] border-2 border-black mb-4">
                    {p.badge}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-3">
                    {p.title}
                  </h2>
                  <p className="font-bold text-sm sm:text-base text-black/85 leading-relaxed mb-6">
                    {p.desc}
                  </p>
                </div>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 font-black text-sm uppercase tracking-wider hover:text-[#FF3B00] transition-colors"
                >
                  Explore Tech Stack <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>

          <div className="max-w-7xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border-4 border-black bg-[#F4F4F5] p-6 shadow-[6px_6px_0_#000]">
              <ShieldCheck className="w-7 h-7 text-[#FF3B00] mb-3" />
              <h3 className="font-black text-lg uppercase mb-1">Registered Enterprise</h3>
              <p className="font-bold text-sm text-black/80">
                Govt. of India MSME Udyam registered studio ({businessRegistration.udyamNumber}).
              </p>
            </div>
            <div className="border-4 border-black bg-[#F4F4F5] p-6 shadow-[6px_6px_0_#000]">
              <Code2 className="w-7 h-7 text-[#0044FF] mb-3" />
              <h3 className="font-black text-lg uppercase mb-1">100% Source Ownership</h3>
              <p className="font-bold text-sm text-black/80">
                Every GitHub repo, cloud database, and custom software deployment belongs cleanly to you.
              </p>
            </div>
            <div className="border-4 border-black bg-[#F4F4F5] p-6 shadow-[6px_6px_0_#000]">
              <Cpu className="w-7 h-7 text-black mb-3" />
              <h3 className="font-black text-lg uppercase mb-1">Free 48H Preview</h3>
              <p className="font-bold text-sm text-black/80">
                Test an interactive custom concept in 48 hours before paying for production build-out.
              </p>
            </div>
          </div>

          <div className="max-w-7xl mx-auto mt-12 border-4 border-black bg-black text-white p-8 sm:p-10 shadow-[8px_8px_0_#FF3B00] flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl sm:text-3xl font-black uppercase text-[#FFD700] mb-1">
                Ready to build your software or website?
              </h3>
              <p className="font-bold text-white/80">
                Pick your exact technologies, read our Google reviews, or book a free 15-minute engineering call.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/pricing#custom-builder" className="btn-accent text-sm sm:text-base">
                Build Custom Package
              </Link>
              <Link href="/book-call" className="btn-primary text-sm sm:text-base !border-white">
                Book Tech Call
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              {businessRegistration.googleReviewUrl && (
                <a
                  href={businessRegistration.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline text-sm sm:text-base"
                >
                  Google Reviews ↗
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
