import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, Terminal } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CareersClient from "./CareersClient";
import { careerPerks, careerRoles } from "@/data/careers";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Careers at M4Y — Build AI Agents, Next.js WebGL & Apps",
  description:
    "Join M4Y (Marketing For You), a Govt. of India MSME / Udyam registered technology and AI engineering studio. Open remote roles in AI agents, Next.js, Three.js, React Native, Meta creative, and paid internships.",
  alternates: {
    canonical: `${getSiteUrl()}/careers`,
  },
  openGraph: {
    title: "Careers | M4Y — Marketing For You",
    description:
      "Work directly with Kishalay Sharma, Ayushman Singh & Bhairav K Sharma building AI automations, Next.js websites, mobile apps & Meta creatives.",
    url: `${getSiteUrl()}/careers`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y Careers" }],
  },
};

export default function CareersPage() {
  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Careers", path: "/careers" },
  ]);

  const jobsListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "M4Y Open Roles & Internships",
    itemListElement: careerRoles.map((role, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "JobPosting",
        title: role.title,
        description: role.summary,
        employmentType: role.category === "Internships" ? "INTERN" : "FULL_TIME",
        jobLocationType: "TELECOMMUTE",
        applicantLocationRequirements: {
          "@type": "Country",
          name: "India",
        },
        hiringOrganization: {
          "@type": "Organization",
          name: "Marketing For You (M4Y)",
          sameAs: siteUrl,
          logo: `${siteUrl}/logo.png`,
        },
        url: `${siteUrl}/careers#${role.id}`,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jobsListJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      <main className="flex-grow w-full">
        {/* Hero */}
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-6 shadow-[4px_4px_0_#FF3B00]">
              <Terminal className="w-4 h-4" />
              CAREERS AT M4Y · REMOTE &amp; MSME REGISTERED
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter leading-[0.95] mb-6">
              Ship Real AI &amp; Web Tech{" "}
              <span className="bg-white px-3 py-1 border-4 border-black inline-block mt-2">
                With the Founders.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold max-w-3xl mx-auto text-black/85 mb-9 leading-relaxed">
              No corporate layers, no endless resume filters. Build production AI agents, Next.js + Three.js experiences, mobile apps, and high-converting Meta creatives directly alongside Kishalay, Ayushman &amp; Bhairav K Sharma.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a href="#open-roles" className="btn-primary text-base">
                Browse {careerRoles.length} Open Tracks
                <ArrowDown className="w-5 h-5 ml-2" />
              </a>
              <Link href="/about" className="btn-outline text-base">
                Meet the 3 Co-Founders
              </Link>
            </div>
          </div>
        </section>

        {/* Perks / Culture */}
        <section className="px-5 sm:px-8 py-16 border-b-4 border-black bg-white">
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {careerPerks.map((perk, idx) => (
              <div
                key={perk.title}
                className={`border-4 border-black p-6 shadow-[6px_6px_0_#000] ${
                  idx % 2 === 1 ? "bg-[#F4F4F5]" : "bg-white"
                }`}
              >
                <span className="inline-block px-2.5 py-1 bg-[#FF3B00] text-white font-black text-[11px] uppercase tracking-widest border-2 border-black mb-4">
                  {perk.badge}
                </span>
                <h2 className="text-xl font-black uppercase tracking-tight mb-2">{perk.title}</h2>
                <p className="font-bold text-sm text-black/80 leading-relaxed">{perk.description}</p>
              </div>
            ))}
          </div>
        </section>

        <CareersClient />
      </main>

      <Footer />
    </div>
  );
}
