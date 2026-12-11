"use client";

import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, PackagePlus, Search, X } from "lucide-react";
import { services, serviceCategories } from "@/data/services";

const cardStyles = [
  { bg: "bg-white", text: "text-black", badge: "bg-[#FFD700] text-black" },
  { bg: "bg-[#FFD700]", text: "text-black", badge: "bg-black text-white" },
  { bg: "bg-[#D0E5FF]", text: "text-black", badge: "bg-black text-[#FFD700]" },
  { bg: "bg-white", text: "text-black", badge: "bg-[#FF3B00] text-white" },
];

const solutionGuideChips = [
  { label: "Free 48H Website Prototype →", href: "/solutions/free-website-prototype" },
  { label: "Affordable Custom Builds →", href: "/solutions/affordable-website-design" },
  { label: "Make a Website with AI →", href: "/solutions/ai-website-builder" },
  { label: "Tech + Meta Agency Guide →", href: "/solutions/best-tech-and-marketing-agency" },
  { label: "iOS & Android Apps →", href: "/solutions/app-development" },
  { label: "Meta Ads & Post Designs →", href: "/solutions/meta-ads" },
];

export default function ServicesClient({ initialQuery = "" }: { initialQuery?: string }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState(initialQuery);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = services.filter((s) => {
    const matchesCategory = activeCategory === "all" || s.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      s.name.toLowerCase().includes(normalizedQuery) ||
      s.shortDescription.toLowerCase().includes(normalizedQuery) ||
      s.techStack.some((t) => t.toLowerCase().includes(normalizedQuery)) ||
      s.deliverables.some((d) => d.toLowerCase().includes(normalizedQuery))
    );
  });

  const toggleSelect = (name: string) => {
    setSelectedServices((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const packageHref =
    selectedServices.length > 0
      ? `/pricing?selected=${encodeURIComponent(selectedServices.join(","))}#custom-builder`
      : "/pricing#custom-builder";

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        {/* Hero */}
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-5xl mx-auto text-center">
            <p className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              12 TECHNOLOGIES &amp; CREATIVE SERVICES · M4Y
            </p>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-6 text-black">
              Everything we engineer.
            </h1>
            <p className="text-lg sm:text-xl font-bold bg-white p-5 border-4 border-black shadow-[8px_8px_0_#000] max-w-3xl mx-auto mb-8">
              Select the exact technologies you want—AI automations, AI agents, Next.js websites (free 48H preview), mobile apps, SaaS, cloud APIs, SEO/GEO, or Meta Ads &amp; post designs—and build your custom package.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href={packageHref} className="btn-primary text-base">
                <PackagePlus className="w-5 h-5 mr-2" />
                {selectedServices.length > 0
                  ? `Build Custom Package (${selectedServices.length} Selected)`
                  : "Build Custom Package"}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link href="/book-call" className="btn-outline text-base">
                Get Free 48H Prototype
              </Link>
            </div>
          </div>
        </section>

        {/* Search + Category Filter Tabs + Solution Guide Links */}
        <section className="px-5 sm:px-8 py-8 bg-white border-b-4 border-black space-y-6">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center border-4 border-black bg-[#F4F4F5] shadow-[4px_4px_0_#000] px-4">
              <Search className="w-5 h-5 text-black shrink-0" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search AI agents, Next.js, free website, React Native, Meta Ads..."
                aria-label="Search M4Y services and technologies"
                className="w-full bg-transparent px-3 py-3.5 font-bold text-black placeholder:text-black/45 focus:outline-none text-sm sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="p-1.5 hover:bg-[#FFD700] border-2 border-black bg-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`px-5 py-3 border-4 border-black font-black uppercase text-xs sm:text-sm cursor-pointer transition-all ${
                activeCategory === "all"
                  ? "bg-black text-[#FFD700] shadow-[4px_4px_0_#FF3B00]"
                  : "bg-[#F4F4F5] text-black hover:bg-[#FFD700]"
              }`}
            >
              All Services ({services.length})
            </button>
            {serviceCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-3 border-4 border-black font-black uppercase text-xs sm:text-sm cursor-pointer transition-all ${
                  activeCategory === cat.id
                    ? "bg-black text-[#FFD700] shadow-[4px_4px_0_#FF3B00]"
                    : "bg-[#F4F4F5] text-black hover:bg-[#FFD700]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2.5 pt-2 border-t-2 border-black/10">
            <span className="text-[11px] font-black uppercase tracking-widest text-black/60 mr-1">
              Solution Guides:
            </span>
            {solutionGuideChips.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="px-3 py-1 bg-[#F4F4F5] border-2 border-black font-black text-xs uppercase hover:bg-[#FFD700] transition-colors"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Big 2-Column Service Boxes (Zero Prices) */}
        <section className="px-5 sm:px-8 py-20 border-b-4 border-black bg-[#F4F4F5]">
          {filtered.length === 0 ? (
            <div className="max-w-xl mx-auto bg-white border-4 border-black p-10 text-center shadow-[8px_8px_0_#000]">
              <h2 className="text-2xl font-black uppercase mb-3">No matching service found</h2>
              <p className="font-bold text-black/75 mb-6">
                Reset filters or book a free 15-min call to scope any custom technology build.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("all");
                }}
                className="btn-primary text-sm"
              >
                Show All 12 Services
              </button>
            </div>
          ) : (
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
              {filtered.map((svc, i) => {
                const style = cardStyles[i % cardStyles.length];
                const isSelected = selectedServices.includes(svc.name);
                return (
                  <motion.div
                    key={svc.id}
                    initial={{ opacity: 0.96, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: (i % 2) * 0.03 }}
                    whileHover={{ x: -3, y: -3 }}
                    className={`p-8 sm:p-10 border-4 border-black shadow-[8px_8px_0_#000] hover:shadow-[12px_12px_0_#000] transition-all flex flex-col justify-between gap-8 ${style.bg} ${style.text}`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b-4 border-black/15">
                        <span className="text-3xl font-black text-[#FF3B00]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`px-3 py-1 border-2 border-black font-black text-xs uppercase tracking-wider ${style.badge}`}
                        >
                          Timeline: {svc.timeline}
                        </span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-black uppercase mb-3 leading-tight">
                        {svc.name}
                      </h2>
                      <p className="font-bold text-base sm:text-lg mb-6 opacity-90 leading-relaxed">
                        {svc.shortDescription}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-6">
                        {svc.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="px-3 py-1 bg-white text-black border-2 border-black font-black text-xs uppercase tracking-wider"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <ul className="space-y-2.5">
                        {svc.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 font-bold text-sm sm:text-base">
                            <Check className="w-5 h-5 shrink-0 mt-0.5 text-[#FF3B00]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => toggleSelect(svc.name)}
                        className={`flex-1 justify-center text-sm sm:text-base font-black uppercase px-5 py-3.5 border-4 border-black cursor-pointer transition-all inline-flex items-center gap-2 ${
                          isSelected
                            ? "bg-[#25D366] text-black shadow-[4px_4px_0_#000]"
                            : "bg-black text-[#FFD700] shadow-[4px_4px_0_#000] hover:bg-[#FF3B00] hover:text-white"
                        }`}
                      >
                        <PackagePlus className="w-4 h-4" />
                        {isSelected ? "Added to Package ✓" : "Add to Package"}
                      </button>
                      <Link
                        href={`/services/${svc.slug}`}
                        className="btn-outline justify-center text-sm sm:text-base !py-3.5 !px-5"
                      >
                        Details
                        <ArrowRight className="w-4 h-4 ml-1.5" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Sticky/Bottom Package Bar */}
        <section className="px-5 sm:px-8 py-16 text-center bg-[#FF3B00] text-white">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-4 text-white">
              {selectedServices.length > 0
                ? `${selectedServices.length} Service${selectedServices.length > 1 ? "s" : ""} Ready For Your Package`
                : "Want a custom tech combination?"}
            </h2>
            <p className="text-lg font-bold mb-8 text-white/95">
              Combine any AI agents, websites, mobile apps, or Meta creatives into one custom build plan.
            </p>
            <Link
              href={packageHref}
              className="btn-accent text-base sm:text-lg px-10 py-4 shadow-[6px_6px_0_#000]"
            >
              <PackagePlus className="w-5 h-5 mr-2" />
              Open Custom Package Builder
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
