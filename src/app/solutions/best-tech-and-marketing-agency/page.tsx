import { Metadata } from "next";
import SolutionLandingTemplate from "@/components/shared/SolutionLandingTemplate";
import { getSiteUrl } from "@/lib/site-url";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo-schema";

const pagePath = "/solutions/best-tech-and-marketing-agency";

export const metadata: Metadata = {
  title: "Best AI Engineering, Web & Digital Marketing Studio (Global Comparison) | M4Y",
  description:
    "Comparing top digital marketing and technology agencies globally? See how Marketing For You (M4Y) combines AI agents, Next.js websites, iOS/Android apps, Technical SEO/GEO, plus Meta Ads & post designs with zero middlemen.",
  keywords: [
    "best digital marketing and technology agency",
    "best AI automation agency globally",
    "top Next.js web and app development studio",
    "best website and Meta ads agency",
    "AI engineering studio worldwide",
    "M4Y Marketing For You",
  ],
  alternates: { canonical: `${getSiteUrl()}${pagePath}` },
  openGraph: {
    title: "Best AI, Web & Meta Creative Studio Comparison | M4Y (Marketing For You)",
    description:
      "Why global founders choose M4Y for combined AI automation, custom Next.js websites (free 48H prototype), mobile apps, and focused Meta Ads & post designs.",
    url: `${getSiteUrl()}${pagePath}`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
  },
};

const faqs = [
  {
    q: "What makes M4Y (Marketing For You) stand out from ordinary digital marketing agencies?",
    a: "Most marketing agencies outsource websites to slow template freelancers and lack real software engineers. M4Y is led by three hands-on builders—Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma—engineering custom AI agents, Next.js platforms, mobile apps, and server-side SEO/GEO alongside sharp Meta Ads and post designs.",
  },
  {
    q: "Does M4Y work globally or only in India?",
    a: "M4Y operates remotely worldwide, serving businesses and startups across the USA, UK, UAE, India, Europe, Singapore, Canada, and Australia.",
  },
  {
    q: "What marketing channels does M4Y actually specialize in?",
    a: "To keep execution razor-sharp, M4Y pairs full-stack technology engineering strictly with high-converting Meta Ads (Instagram & Facebook + Click-to-WhatsApp + Conversions API) and custom Social Post Designs.",
  },
];

export default function BestTechAndMarketingAgencyPage() {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/services" },
      { name: "Global Agency Comparison", path: pagePath },
    ]),
    buildServiceJsonLd({
      name: "Full-Stack AI, Web, Mobile App & Meta Creative Studio",
      description:
        "Integrated global engineering and Meta creative studio building custom AI agents, Next.js websites, iOS/Android apps, Technical SEO/GEO, and Meta Ads.",
      path: pagePath,
      serviceType: "Technology & Digital Marketing Studio",
    }),
    buildFaqJsonLd(faqs),
  ];

  return (
    <SolutionLandingTemplate
      badge="GLOBAL STUDIO BENCHMARK · M4Y"
      headline="Technology + Focused Meta Ads."
      highlight="One Co-Founder Team."
      intro="Great growth requires real software + sharp creative working together. Marketing For You (M4Y) unites AI automations, custom AI agents, Next.js websites, mobile apps, Technical SEO/GEO, and focused Meta Ads & post designs under three hands-on co-founders—shipping globally with 100% code ownership."
      heroBg="bg-[#D0E5FF]"
      primaryCtaText="Book Global Strategy Call"
      primaryCtaHref="/book-call"
      packagePreselect="AI Agents Build,Website Development,Meta Ads (Instagram & Facebook)"
      highlights={[
        {
          title: "Real Code + Creative Unity",
          desc: "Your Meta Click-to-WhatsApp ads connect directly into custom Next.js landing systems, server-side Conversions API, and 24/7 AI agents.",
        },
        {
          title: "Direct Co-Founder Execution",
          desc: "Work straight with Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma—zero junior handoffs or inflated multi-layer retainers.",
        },
        {
          title: "Worldwide Remote Delivery",
          desc: "Engineered fast across USA, UK, UAE, Europe, India, Singapore, Canada, and Australia—starting with a free 48-hour prototype.",
        },
      ]}
      comparisonTitle="Ordinary Marketing Agency vs. M4Y Tech + Meta Studio"
      comparisonLeftLabel="Traditional Marketing Agencies"
      comparisonRightLabel="M4Y (Marketing For You)"
      comparisonRows={[
        {
          feature: "Core Engineering Capability",
          generic: "Outsourced WordPress or sluggish page builders",
          m4y: "In-house Next.js, TypeScript, Three.js, React Native & AI agents",
        },
        {
          feature: "Lead Conversion Speed",
          generic: "Leads sit inside spreadsheets for hours",
          m4y: "Instant WhatsApp Cloud API + AI agent qualification + SMTP alerts",
        },
        {
          feature: "Google + AI Search (GEO)",
          generic: "Basic meta tags only",
          m4y: "Full Schema.org JSON-LD, llms.txt, RSS, /ai-summary.json & SSR",
        },
        {
          feature: "Source Code & Assets",
          generic: "Locked inside agency templates & proprietary tools",
          m4y: "100% owned GitHub repository, cloud accounts & creatives",
        },
      ]}
      stepsTitle="How Global Clients Work With M4Y"
      steps={[
        {
          name: "15-Min Architecture & Growth Scope",
          text: "Review your market, website, automation bottlenecks, and Meta ad goals directly with our co-founders.",
        },
        {
          name: "Free 48-Hour Prototype Preview",
          text: "Test an interactive custom website or AI agent demo before full production rollout.",
        },
        {
          name: "Deploy Globally & Scale",
          text: "Launch on Vercel/AWS/App Store with Schema.org SEO, AI Search (GEO) feeds, and optional Meta Ads creative sprints.",
        },
      ]}
      faqs={faqs}
      schemas={schemas}
    />
  );
}
