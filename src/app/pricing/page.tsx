import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CustomPackageBuilder from "@/components/shared/CustomPackageBuilder";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { packages } from "@/data/packages";
import { faqs } from "@/data/faqs";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "Custom Packages & Software Scope Builder — Web, SaaS, Apps & AI | M4Y",
  description:
    "Build your own custom software and technology package at M4Y (Marketing For You). Mix custom SaaS, AI agents, Next.js websites (free 48H prototype), mobile apps, and Technical SEO/GEO.",
  alternates: {
    canonical: `${getSiteUrl()}/pricing`,
  },
};

const cardThemes = [
  "bg-white text-black",
  "bg-[#FFD700] text-black",
  "bg-black text-white",
  "bg-white text-black",
];

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ selected?: string }>;
}) {
  const { selected } = await searchParams;
  const initialSelected = selected
    ? selected
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const packageFaqs = faqs.slice(0, 4);
  const pricingSchemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Custom Packages", path: "/pricing" },
    ]),
    buildFaqJsonLd(packageFaqs.map((f) => ({ q: f.question, a: f.answer }))),
  ];

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      {pricingSchemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(s).replace(/</g, "\\u003c"),
          }}
        />
      ))}
      <Navbar />

      <main className="flex-grow w-full">
        {/* Hero */}
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 text-center border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-4xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              CUSTOM PACKAGES · ZERO RIGID TIERS
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-6">
              Build Your{" "}
              <span className="bg-white px-3 border-4 border-black inline-block mt-1">
                Custom Package.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold max-w-2xl mx-auto text-black/85 mb-8">
              Every project is scoped to your exact technical needs. Select individual technologies below or start from one of our curated blueprints.
            </p>
            <a href="#custom-builder" className="btn-primary text-base">
              Pick Your Services Below
              <ArrowRight className="w-5 h-5 ml-2" />
            </a>
          </div>
        </section>

        {/* Interactive Custom Package Builder */}
        <CustomPackageBuilder initialSelected={initialSelected} />

        {/* Curated Blueprint Templates (Zero Prices) */}
        <section className="px-5 sm:px-8 py-20 border-b-4 border-black bg-[#F4F4F5]">
          <div className="max-w-7xl mx-auto">
            <div className="mb-12 max-w-3xl">
              <p className="font-black text-xs uppercase tracking-widest text-[#FF3B00] mb-2">
                POPULAR COMBINATIONS
              </p>
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter">
                Or start from a blueprint.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {packages.map((pkg, idx) => {
                const isDark = idx === 2;
                return (
                  <div
                    key={pkg.id}
                    className={`p-8 sm:p-10 border-4 border-black shadow-[8px_8px_0_#000] flex flex-col justify-between gap-8 ${
                      cardThemes[idx % cardThemes.length]
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <h3 className="text-2xl sm:text-3xl font-black uppercase">{pkg.name}</h3>
                        {pkg.isRecommended && (
                          <span className="px-3 py-1 bg-[#FF3B00] text-white border-2 border-black font-black text-xs uppercase tracking-wider">
                            {pkg.badge || "Most Requested"}
                          </span>
                        )}
                      </div>

                      <p className={`font-bold text-base mb-5 ${isDark ? "text-white/80" : "text-black/75"}`}>
                        {pkg.description}
                      </p>

                      <div
                        className={`mb-6 pb-4 border-b-4 ${
                          isDark ? "border-white/20" : "border-black"
                        } flex items-center justify-between flex-wrap gap-2`}
                      >
                        <span className={`font-black text-lg uppercase ${isDark ? "text-[#FFD700]" : "text-[#FF3B00]"}`}>
                          Tailored Scope
                        </span>
                        <span className={`text-xs font-black uppercase tracking-wider ${isDark ? "text-white/65" : "text-black/60"}`}>
                          Timeline: {pkg.timeline}
                        </span>
                      </div>

                      <ul className="space-y-3">
                        {pkg.features.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 font-bold text-sm sm:text-base">
                            <Check className={`w-5 h-5 shrink-0 mt-0.5 ${isDark ? "text-[#FFD700]" : "text-[#FF3B00]"}`} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href="/book-call"
                      className={
                        isDark
                          ? "btn-accent w-full justify-center text-base"
                          : "btn-primary w-full justify-center text-base"
                      }
                    >
                      Request {pkg.name}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-5 sm:px-8 py-20 bg-white">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter mb-10 text-center">
              Common Questions
            </h2>
            <div className="space-y-5">
              {packageFaqs.map((faq) => (
                <div key={faq.id} className="border-4 border-black p-6 sm:p-8 shadow-[4px_4px_0_#000] bg-[#F4F4F5]">
                  <h3 className="text-xl sm:text-2xl font-black uppercase mb-2 text-[#FF3B00]">
                    {faq.question}
                  </h3>
                  <p className="text-base font-bold text-black/85 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
