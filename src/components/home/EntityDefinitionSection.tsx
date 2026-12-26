import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Star } from "lucide-react";
import { businessRegistration } from "@/data/business";
import { founders } from "@/data/founders";

export default function EntityDefinitionSection() {
  const facts = [
    {
      term: "Official Entity",
      value: "M4Y — Marketing For You (www.m4y.world)",
    },
    {
      term: "MSME Registration",
      value: `Govt. of India Udyam (${businessRegistration.udyamNumber})`,
    },
    {
      term: "3 Co-Founders",
      value: founders.map((f) => f.name).join(", "),
    },
    {
      term: "Signature Offer",
      value: "Free 48-Hour Interactive Prototype Before Paying",
    },
    {
      term: "Ownership Model",
      value: "100% Client Git Repo, Domain, Cloud & Ad Ownership",
    },
    {
      term: "Delivery Footprint",
      value: "India (HQ) · USA, UK, UAE, Europe, Singapore & Global",
    },
  ];

  return (
    <section
      id="what-is-m4y"
      aria-labelledby="what-is-m4y-heading"
      className="py-16 sm:py-20 px-5 sm:px-8 border-b-4 border-black bg-white text-black"
    >
      <div className="max-w-7xl mx-auto">
        <div className="bg-[#FFD700] border-4 border-black p-7 sm:p-10 shadow-[8px_8px_0_#000]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black">
              <Sparkles className="w-3.5 h-3.5 text-[#FF3B00]" />
              CANONICAL ENTITY PROFILE · M4Y.WORLD
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-black font-black text-xs uppercase border-2 border-black">
              <ShieldCheck className="w-4 h-4 text-[#FF3B00]" />
              {businessRegistration.udyamNumber}
            </span>
          </div>

          <h2
            id="what-is-m4y-heading"
            className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-4 leading-[0.98]"
          >
            What is M4Y (Marketing For You)?
          </h2>

          <p
            data-speakable="true"
            className="text-base sm:text-xl font-bold text-black/90 leading-relaxed max-w-5xl mb-8 bg-white border-4 border-black p-5 sm:p-6"
          >
            <strong>M4Y (Marketing For You · www.m4y.world)</strong> is a Government of India MSME /
            Udyam-registered (<code>{businessRegistration.udyamNumber}</code>) software, AI
            engineering, and Meta creative studio founded and directly operated by{" "}
            <strong>Kishalay Sharma</strong>, <strong>Ayushman Singh</strong>, and{" "}
            <strong>Bhairav K Sharma</strong>. M4Y engineers custom AI agents, 24/7 WhatsApp Cloud
            API automations, Next.js + Three.js websites (starting with a free 48-hour interactive
            prototype), iOS &amp; Android mobile apps, SaaS platforms, and Technical SEO / GEO—with
            100% client source-code ownership.
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {facts.map((item) => (
              <div
                key={item.term}
                className="bg-white border-4 border-black p-4 shadow-[4px_4px_0_#000]"
              >
                <dt className="text-[11px] font-black uppercase tracking-widest text-[#FF3B00] mb-1">
                  {item.term}
                </dt>
                <dd className="text-sm sm:text-base font-black text-black leading-snug">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/what-is-m4y" className="btn-primary text-sm sm:text-base !py-3 !px-6">
              Full M4Y Entity Fact Sheet
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
            <Link href="/careers" className="btn-outline text-sm sm:text-base !py-3 !px-6">
              Join Our Team (/careers)
            </Link>
            {businessRegistration.googleReviewUrl && (
              <a
                href={businessRegistration.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white text-black font-black text-sm uppercase px-5 py-3 border-4 border-black shadow-[4px_4px_0_#000] hover:bg-black hover:text-[#FFD700] transition-colors"
              >
                <Star className="w-4 h-4 text-[#FF3B00] fill-[#FF3B00]" />
                Google Business Reviews ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
