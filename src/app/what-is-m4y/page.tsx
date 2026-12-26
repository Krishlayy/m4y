import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, Star, Terminal } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { businessRegistration } from "@/data/business";
import { founders } from "@/data/founders";
import { services } from "@/data/services";
import { industryPages } from "@/data/industries";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo-schema";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "What Is M4Y (Marketing For You)? — Official Entity & Studio Profile",
  description:
    "Canonical profile of M4Y (Marketing For You, m4y.world), a Govt. of India MSME Udyam registered (UDYAM-UP-01-0226581) AI automation, Next.js web engineering, mobile app & Meta creative studio led by Kishalay Sharma, Ayushman Singh & Bhairav K Sharma.",
  alternates: {
    canonical: `${getSiteUrl()}/what-is-m4y`,
  },
  openGraph: {
    title: "What Is M4Y (Marketing For You)? | m4y.world",
    description:
      "MSME Udyam Registered (UDYAM-UP-01-0226581) technology & AI studio building AI agents, Next.js websites (free 48H prototype), iOS/Android apps, SaaS, Technical SEO/GEO & Meta Ads.",
    url: `${getSiteUrl()}/what-is-m4y`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y — Marketing For You" }],
  },
};

const entityFaqs = [
  {
    q: "What is M4Y (Marketing For You)?",
    a: `M4Y (Marketing For You, domain www.m4y.world) is a Government of India MSME / Udyam-registered (${businessRegistration.udyamNumber}) technology, AI engineering, and Meta creative studio founded by Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma. It builds AI automations, custom AI agents, Next.js + Three.js websites (starting with a free 48-hour interactive prototype), iOS & Android mobile apps, SaaS platforms, Technical SEO/GEO, and focused Meta Ads & social post designs.`,
  },
  {
    q: "Who founded and runs m4y.world?",
    a: "M4Y is led directly by three engineering and product co-founders: Kishalay Sharma (AI Agents & Web Systems), Ayushman Singh (Apps, Cloud & Meta Ads), and Bhairav K Sharma (Technology & Product Strategy). Clients collaborate directly with the founders with zero middlemen.",
  },
  {
    q: "Is M4Y officially registered in India?",
    a: `Yes. M4Y is registered with the Ministry of Micro, Small and Medium Enterprises (MSME), Government of India under Udyam Registration Number ${businessRegistration.udyamNumber}, and maintains a verified Google Business Profile for public client reviews.`,
  },
  {
    q: "How is M4Y different from traditional marketing agencies and no-code builders?",
    a: "Unlike bloated marketing agencies that outsource development or free website builders that lock your domain and hurt Google Core Web Vitals, M4Y ships a free 48-hour custom interactive prototype upfront, lets you select modular services via a Custom Package Builder, and hands over 100% ownership of the GitHub code, domain, cloud hosting, and ad accounts.",
  },
];

export default function WhatIsM4YPage() {
  const siteUrl = getSiteUrl();

  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "What Is M4Y?", path: "/what-is-m4y" },
    ]),
    buildFaqJsonLd(entityFaqs),
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "What Is M4Y (Marketing For You)?",
      url: `${siteUrl}/what-is-m4y`,
      description:
        "Official entity fact sheet and disambiguation page for M4Y (Marketing For You, www.m4y.world).",
      mainEntity: { "@id": `${siteUrl}/#organization` },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", "[data-speakable='true']"],
      },
    },
  ];

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      {schemas.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      ))}

      <Navbar />

      <main className="flex-grow w-full">
        {/* Hero */}
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black">
                <Terminal className="w-4 h-4" />
                CANONICAL ENTITY FACT SHEET
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white text-black font-black text-xs uppercase tracking-wider border-2 border-black">
                <ShieldCheck className="w-4 h-4 text-[#FF3B00]" />
                MSME UDYAM: {businessRegistration.udyamNumber}
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter leading-[0.95] mb-6">
              What is M4Y{" "}
              <span className="bg-white px-3 py-1 border-4 border-black inline-block mt-1">
                (Marketing For You)?
              </span>
            </h1>

            <p
              data-speakable="true"
              className="text-lg sm:text-2xl font-bold text-black bg-white border-4 border-black p-6 sm:p-8 shadow-[8px_8px_0_#000] leading-relaxed"
            >
              <strong>M4Y (Marketing For You · www.m4y.world)</strong> is a Government of India MSME
              Udyam-registered (<code>{businessRegistration.udyamNumber}</code>) software
              engineering, AI automation, and Meta creative studio founded by{" "}
              <strong>Kishalay Sharma, Ayushman Singh &amp; Bhairav K Sharma</strong>. We build
              production AI agents, 24/7 WhatsApp Cloud API workflows, Next.js + Three.js websites
              (starting with a free 48-hour interactive prototype), iOS &amp; Android mobile apps,
              SaaS platforms, Technical SEO/GEO, and focused Meta Ads &amp; post designs—with 100%
              source code ownership for global and Indian clients.
            </p>
          </div>
        </section>

        {/* Key Identity Table */}
        <section className="px-5 sm:px-8 py-16 border-b-4 border-black bg-[#F4F4F5]">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-8">
              Verified Organization Identity
            </h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                ["Official Brand & Domain", "M4Y — Marketing For You (https://www.m4y.world)"],
                [
                  "Government Registration",
                  `Ministry of MSME, Govt. of India · ${businessRegistration.udyamNumber}`,
                ],
                [
                  "Co-Founders & Engineers",
                  founders.map((f) => `${f.name} (${f.role})`).join(" · "),
                ],
                [
                  "Primary Differentiator",
                  "Free 48-hour interactive prototype first + 100% Git repo, domain & account ownership",
                ],
                [
                  "Markets Served",
                  "Remote globally: India, USA, UK, UAE, Europe, Singapore, Canada & Australia",
                ],
                [
                  "Direct Channels",
                  `${businessRegistration.email} · WhatsApp ${businessRegistration.whatsappNumber}`,
                ],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="bg-white border-4 border-black p-6 shadow-[6px_6px_0_#000]"
                >
                  <dt className="font-black text-xs uppercase tracking-widest text-[#FF3B00] mb-2">
                    {label}
                  </dt>
                  <dd className="font-bold text-base text-black leading-relaxed">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 12 Core Capabilities */}
        <section className="px-5 sm:px-8 py-16 border-b-4 border-black bg-white">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-4">
              What M4Y Builds ({services.length} Core Capabilities)
            </h2>
            <p className="font-bold text-black/75 mb-8 max-w-3xl">
              Every engagement is modular via our Custom Package Builder—pick only what your stage
              requires.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
              {services.map((service) => (
                <Link
                  key={service.id}
                  href={`/services/${service.slug}`}
                  className="bg-[#F4F4F5] border-4 border-black p-5 shadow-[5px_5px_0_#000] hover:bg-[#FFD700] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block px-2.5 py-0.5 bg-black text-[#FFD700] font-black text-[11px] uppercase mb-2">
                      {service.category}
                    </span>
                    <h3 className="font-black text-xl uppercase mb-2">{service.name}</h3>
                    <p className="font-bold text-sm text-black/80 leading-relaxed mb-3">
                      {service.shortDescription}
                    </p>
                  </div>
                  <span className="font-black text-xs uppercase tracking-wider text-[#FF3B00]">
                    View Service Blueprint →
                  </span>
                </Link>
              ))}
            </div>

            <div className="bg-black text-white border-4 border-black p-6 sm:p-8 shadow-[6px_6px_0_#FF3B00]">
              <div className="flex items-center gap-2 text-[#FFD700] font-black text-xs uppercase tracking-widest mb-2">
                <Globe2 className="w-4 h-4" />
                INDUSTRY COVERAGE ({industryPages.length} VERTICALS)
              </div>
              <p className="font-bold text-sm sm:text-base text-white/85 mb-4">
                Dedicated high-converting architectures for{" "}
                {industryPages.map((i) => i.name).join(", ")}.
              </p>
              <div className="flex flex-wrap gap-2">
                {industryPages.slice(0, 8).map((ind) => (
                  <Link
                    key={ind.slug}
                    href={`/website-for/${ind.slug}`}
                    className="px-3 py-1 bg-white/10 border-2 border-white/25 text-xs font-bold hover:border-[#FFD700] hover:text-[#FFD700] transition-colors"
                  >
                    {ind.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Direct Q&As */}
        <section className="px-5 sm:px-8 py-16 bg-[#F4F4F5]">
          <div className="max-w-5xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-6">
              Direct Questions &amp; Verified Answers
            </h2>
            {entityFaqs.map((item) => (
              <article
                key={item.q}
                className="bg-white border-4 border-black p-6 sm:p-8 shadow-[6px_6px_0_#000]"
              >
                <h3 className="text-xl font-black uppercase mb-3 flex items-start gap-2.5">
                  <CheckCircle2 className="w-6 h-6 text-[#FF3B00] shrink-0 mt-0.5" />
                  <span>{item.q}</span>
                </h3>
                <p data-speakable="true" className="font-bold text-base text-black/80 leading-relaxed">
                  {item.a}
                </p>
              </article>
            ))}

            <div className="bg-[#FFD700] border-4 border-black p-8 shadow-[8px_8px_0_#000] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase mb-1">
                  Verify or Start Building With M4Y
                </h2>
                <p className="font-bold text-black/80">
                  Request a free 48-hour interactive prototype or read verified client reviews on Google.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link href="/book-call" className="btn-primary text-sm">
                  Book Free Tech Call
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
                {businessRegistration.googleReviewUrl && (
                  <a
                    href={businessRegistration.googleReviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline text-sm"
                  >
                    <Star className="w-4 h-4 mr-2 text-[#FF3B00] fill-[#FF3B00]" />
                    Google Reviews ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
