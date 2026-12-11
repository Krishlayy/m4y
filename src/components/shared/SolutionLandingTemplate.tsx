import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ArrowRight, Check, CircleDot, PackagePlus, X } from "lucide-react";

export interface ComparisonRow {
  feature: string;
  generic: string;
  m4y: string;
}

export interface SolutionLandingProps {
  badge: string;
  headline: string;
  highlight: string;
  intro: string;
  heroBg?: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  packagePreselect: string;
  highlights: { title: string; desc: string }[];
  comparisonTitle: string;
  comparisonLeftLabel: string;
  comparisonRightLabel: string;
  comparisonRows: ComparisonRow[];
  stepsTitle: string;
  steps: { name: string; text: string }[];
  faqs: { q: string; a: string }[];
  schemas: Record<string, unknown>[];
}

export default function SolutionLandingTemplate({
  badge,
  headline,
  highlight,
  intro,
  heroBg = "bg-[#FFD700]",
  primaryCtaText,
  primaryCtaHref,
  packagePreselect,
  highlights,
  comparisonTitle,
  comparisonLeftLabel,
  comparisonRightLabel,
  comparisonRows,
  stepsTitle,
  steps,
  faqs,
  schemas,
}: SolutionLandingProps) {
  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      ))}

      <Navbar />

      <main className="flex-grow w-full">
        {/* Hero */}
        <section className={`px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black ${heroBg}`}>
          <div className="max-w-5xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              {badge}
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-6 leading-[0.95]">
              {headline}{" "}
              <span className="bg-white px-3 border-4 border-black inline-block mt-1">
                {highlight}
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold bg-white p-5 sm:p-6 border-4 border-black shadow-[8px_8px_0_#000] max-w-3xl mb-8 leading-relaxed">
              {intro}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href={primaryCtaHref} className="btn-primary text-base">
                {primaryCtaText}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link
                href={`/pricing?selected=${encodeURIComponent(packagePreselect)}#custom-builder`}
                className="btn-outline text-base"
              >
                <PackagePlus className="w-5 h-5 mr-2" />
                Build Custom Package
              </Link>
            </div>
          </div>
        </section>

        {/* Key Takeaways Grid (Great for Featured Snippets & AI Overviews) */}
        <section className="px-5 sm:px-8 py-16 border-b-4 border-black bg-white">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
            {highlights.map((item, idx) => (
              <div
                key={item.title}
                className={`p-7 border-4 border-black shadow-[6px_6px_0_#000] ${
                  idx === 1 ? "bg-[#FFD700]" : idx === 2 ? "bg-[#D0E5FF]" : "bg-[#F4F4F5]"
                }`}
              >
                <p className="text-xs font-black uppercase tracking-widest text-[#FF3B00] mb-2">
                  0{idx + 1} · KEY ADVANTAGE
                </p>
                <h2 className="text-2xl font-black uppercase mb-3">{item.title}</h2>
                <p className="font-bold text-sm sm:text-base text-black/85 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Side-by-Side Comparison Matrix */}
        <section className="px-5 sm:px-8 py-20 border-b-4 border-black bg-[#F4F4F5]">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-10">
              {comparisonTitle}
            </h2>
            <div className="bg-white border-4 border-black shadow-[8px_8px_0_#000] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b-4 border-black bg-black text-white">
                    <th className="p-5 font-black uppercase text-xs tracking-wider">Criteria</th>
                    <th className="p-5 font-black uppercase text-xs tracking-wider text-white/75">
                      {comparisonLeftLabel}
                    </th>
                    <th className="p-5 font-black uppercase text-xs tracking-wider text-[#FFD700]">
                      {comparisonRightLabel}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y-4 divide-black font-bold text-sm sm:text-base">
                  {comparisonRows.map((row) => (
                    <tr key={row.feature} className="hover:bg-[#FFD700]/15 transition-colors">
                      <td className="p-5 font-black uppercase text-black">{row.feature}</td>
                      <td className="p-5 text-black/70">
                        <span className="inline-flex items-start gap-2">
                          <X className="w-4 h-4 text-[#FF3B00] shrink-0 mt-1" />
                          <span>{row.generic}</span>
                        </span>
                      </td>
                      <td className="p-5 text-black bg-[#FFD700]/20">
                        <span className="inline-flex items-start gap-2">
                          <Check className="w-4 h-4 text-black shrink-0 mt-1" strokeWidth={3} />
                          <span>{row.m4y}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Step-by-Step HowTo Blueprint */}
        <section className="px-5 sm:px-8 py-20 border-b-4 border-black bg-white">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-10">
              {stepsTitle}
            </h2>
            <div className="space-y-5">
              {steps.map((s, idx) => (
                <div
                  key={s.name}
                  className="border-4 border-black p-6 sm:p-8 bg-[#F4F4F5] shadow-[6px_6px_0_#000] flex flex-col sm:flex-row gap-5 items-start"
                >
                  <span className="px-3.5 py-1.5 bg-black text-[#FFD700] font-black text-sm uppercase shrink-0">
                    Step 0{idx + 1}
                  </span>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black uppercase mb-2">{s.name}</h3>
                    <p className="font-bold text-black/80 leading-relaxed">{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Direct Q&A Block */}
        <section className="px-5 sm:px-8 py-20 bg-[#F4F4F5]">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-8">
              Common Questions
            </h2>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <div key={faq.q} className="bg-white border-4 border-black p-6 shadow-[5px_5px_0_#000]">
                  <h3 className="font-black text-lg uppercase mb-2 flex items-start gap-2.5">
                    <CircleDot className="w-5 h-5 text-[#FF3B00] shrink-0 mt-0.5" />
                    <span>{faq.q}</span>
                  </h3>
                  <p className="font-bold text-black/80 pl-7 leading-relaxed">{faq.a}</p>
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
