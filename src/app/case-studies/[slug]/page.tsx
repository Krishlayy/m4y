import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCaseStudyBySlug } from "@/lib/public-data";
import { caseStudies } from "@/data/case-studies";
import { getSiteUrl } from "@/lib/site-url";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Target, Trophy, Zap } from "lucide-react";

export const revalidate = 60;

export function generateStaticParams() {
  return caseStudies.map((cs) => ({ slug: cs.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = await getCaseStudyBySlug(slug);
  if (!study) return { title: "Case Study Not Found" };

  const siteUrl = getSiteUrl();
  const title = `${study.title} | M4Y Case Studies`;
  const description = study.seoDescription || study.problem.substring(0, 160);
  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/case-studies/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/case-studies/${slug}`,
      images: [{ url: "/logo.png", width: 800, height: 600, alt: study.title }],
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = await getCaseStudyBySlug(slug);
  if (!study || study.status !== "PUBLISHED") notFound();

  const metrics = (study.metrics as { label: string; value: string }[]) || [];
  const beforeAndAfter =
    (study.beforeAndAfter as { before: string; after: string; metric: string }[]) || [];
  const servicesUsed = (study.servicesUsed as string[]) || [];
  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Case Studies", path: "/case-studies" },
    { name: study.title, path: `/case-studies/${slug}` },
  ]);
  const caseJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    headline: study.title,
    description: study.strategy,
    url: `${siteUrl}/case-studies/${slug}`,
    author: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Marketing For You (M4Y)",
    },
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
          __html: JSON.stringify(caseJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <main className="flex-grow w-full bg-[#F4F4F5]">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-white">
          <div className="max-w-5xl mx-auto">
            <Link
              href="/case-studies"
              className="inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest hover:text-[#FF3B00] mb-8"
            >
              <ArrowLeft className="w-4 h-4" /> All Case Studies
            </Link>

            <div className="flex flex-wrap gap-3 mb-5">
              {study.industry && (
                <span className="px-3 py-1 bg-[#FFD700] text-black border-2 border-black font-black text-xs uppercase tracking-wider">
                  {study.industry}
                </span>
              )}
              <span className="px-3 py-1 bg-black text-white font-black text-xs uppercase tracking-wider">
                {study.client}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter leading-[0.95]">
              {study.title}
            </h1>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-6xl mx-auto space-y-10">
            {metrics.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {metrics.map((m, i) => (
                  <div key={i} className="bg-black text-white border-4 border-black p-8 shadow-[6px_6px_0_#FF3B00]">
                    <p className="text-[#FFD700] font-black text-3xl sm:text-4xl mb-2">{m.value}</p>
                    <p className="font-black uppercase tracking-widest text-white/70 text-xs">
                      {m.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-8">
                <div className="bg-white border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#000]">
                  <div className="flex items-center gap-3 mb-4 border-b-4 border-black pb-3">
                    <Target className="w-6 h-6 text-[#FF3B00]" />
                    <h2 className="text-2xl font-black uppercase">The Bottleneck</h2>
                  </div>
                  <p className="font-bold text-base sm:text-lg text-black/80 leading-relaxed">
                    {study.problem}
                  </p>
                </div>

                <div className="bg-white border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#000]">
                  <div className="flex items-center gap-3 mb-4 border-b-4 border-black pb-3">
                    <Zap className="w-6 h-6 text-[#FF3B00]" />
                    <h2 className="text-2xl font-black uppercase">What We Built</h2>
                  </div>
                  <p className="font-bold text-base sm:text-lg text-black/80 leading-relaxed">
                    {study.strategy}
                  </p>
                </div>

                {beforeAndAfter.length > 0 && (
                  <div className="bg-white border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#000]">
                    <div className="flex items-center gap-3 mb-6 border-b-4 border-black pb-3">
                      <Trophy className="w-6 h-6 text-[#FF3B00]" />
                      <h2 className="text-2xl font-black uppercase">Before &amp; After</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {beforeAndAfter.map((ba, i) => (
                        <div key={i} className="border-4 border-black bg-[#F4F4F5] p-6">
                          <p className="font-black uppercase text-xs tracking-wider mb-3">{ba.metric}</p>
                          <div className="flex items-baseline justify-between border-b-2 border-black/15 pb-2 mb-2">
                            <span className="font-bold text-xs uppercase text-black/50">Before</span>
                            <span className="font-black text-lg text-black/40 line-through">{ba.before}</span>
                          </div>
                          <div className="flex items-baseline justify-between">
                            <span className="font-black text-xs uppercase text-black">After</span>
                            <span className="font-black text-2xl text-[#FF3B00]">{ba.after}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0_#000]">
                  <h3 className="font-black uppercase text-xl mb-5 border-b-4 border-black pb-2">
                    Project Scope
                  </h3>
                  {study.timeline && (
                    <div className="mb-5">
                      <p className="text-xs font-black uppercase text-black/50 mb-1">Timeline</p>
                      <p className="font-black text-lg">{study.timeline}</p>
                    </div>
                  )}
                  {servicesUsed.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {servicesUsed.map((s, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 bg-[#FFD700] border-2 border-black text-xs font-black uppercase"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-black text-white border-4 border-black p-8 shadow-[8px_8px_0_#FF3B00]">
                  <h3 className="text-2xl font-black uppercase text-[#FFD700] mb-3">
                    Want a build like this?
                  </h3>
                  <p className="font-bold text-white/80 mb-6">
                    Book a free 15-minute technical call with Kishalay, Ayushman &amp; Bhairav K Sharma.
                  </p>
                  <Link href="/book-call" className="btn-accent w-full justify-center text-base">
                    Book Free Tech Call
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
