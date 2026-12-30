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
  title: "Pure Software, Website & AI Engineering Studio (Why Tech-First Wins) | M4Y",
  description:
    "Comparing marketing agencies vs engineering studios? M4Y (Marketing For You) kept our brand name while focusing 100% on technology: custom software products, Next.js websites, mobile apps, and AI agents.",
  keywords: [
    "custom software development agency",
    "AI automation studio globally",
    "Next.js web and app development studio",
    "custom AI agents and SaaS engineering",
    "AI engineering studio worldwide",
    "M4Y Marketing For You",
  ],
  alternates: { canonical: `${getSiteUrl()}${pagePath}` },
  openGraph: {
    title: "Software, Websites & AI Studio vs Marketing Agencies | M4Y",
    description:
      "Why global founders choose M4Y for custom software products, Next.js websites (free 48H prototype), mobile apps, and AI agents—without marketing agency fluff.",
    url: `${getSiteUrl()}${pagePath}`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
  },
};

const faqs = [
  {
    q: "Does M4Y (Marketing For You) offer digital marketing or ad management?",
    a: "No. Although we started under the name Marketing For You and kept it as our brand name, M4Y is now a pure technology and software engineering studio. We build custom websites, SaaS & software products, mobile apps, and AI agents only.",
  },
  {
    q: "Does M4Y work globally or only in India?",
    a: "M4Y operates remotely worldwide, serving startups and companies across the USA, UK, UAE, India, Europe, Singapore, Canada, and Australia.",
  },
  {
    q: "What makes M4Y different from traditional agencies and freelancers?",
    a: "We ship a free 48-hour interactive prototype first, engineer everything cleanly in Next.js, TypeScript, Python/Node, and React Native/Flutter, and hand over 100% ownership of source code, repositories, and cloud infrastructure.",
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
      name: "Custom Websites, Software Products & AI Agents Studio",
      description:
        "Pure software and AI engineering studio building custom websites, SaaS software products, iOS/Android mobile apps, Technical SEO/GEO, and autonomous AI agents.",
      path: pagePath,
      serviceType: "Software, Web & AI Engineering Studio",
    }),
    buildFaqJsonLd(faqs),
  ];

  return (
    <SolutionLandingTemplate
      badge="PURE TECH STUDIO · M4Y"
      headline="Websites, Software & AI Agents."
      highlight="Pure Engineering Focus."
      intro="Great products need clean software architecture, not marketing fluff. Marketing For You (M4Y) kept its founding brand name while focusing 100% on technology: custom websites, SaaS software products, mobile apps, Technical SEO/GEO, and autonomous AI agents—with 100% source code ownership."
      heroBg="bg-[#D0E5FF]"
      primaryCtaText="Book Global Tech Call"
      primaryCtaHref="/book-call"
      packagePreselect="AI Agents Build,Website Development,Custom SaaS & Web Platforms"
      highlights={[
        {
          title: "100% Software & AI Focus",
          desc: "No ad retainers or outsourced template work. Every sprint goes directly into websites, SaaS platforms, APIs, and production AI agents.",
        },
        {
          title: "Direct Engineering Access",
          desc: "Work directly with the engineers shipping your Next.js, TypeScript, cloud backend, and AI agent architecture.",
        },
        {
          title: "Worldwide Remote Delivery",
          desc: "Engineered fast across USA, UK, UAE, Europe, India, Singapore, Canada, and Australia—starting with a free 48-hour prototype.",
        },
      ]}
      comparisonTitle="Outsourced Agencies vs. M4Y Software & AI Studio"
      comparisonLeftLabel="Traditional Outsourced Agencies"
      comparisonRightLabel="M4Y (Tech-Only Studio)"
      comparisonRows={[
        {
          feature: "Core Engineering Capability",
          generic: "Outsourced WordPress or sluggish page builders",
          m4y: "In-house Next.js, TypeScript, Three.js, React Native & AI agents",
        },
        {
          feature: "Workflow & Automation Speed",
          generic: "Disconnected manual spreadsheets & slow forms",
          m4y: "Instant WhatsApp Cloud API + AI agent qualification + database sync",
        },
        {
          feature: "Google + AI Search (GEO)",
          generic: "Basic meta tags only",
          m4y: "Full Schema.org JSON-LD, llms.txt, RSS, /ai-summary.json & SSR",
        },
        {
          feature: "Source Code & Assets",
          generic: "Locked inside agency templates & proprietary tools",
          m4y: "100% owned GitHub repository, cloud accounts & codebase",
        },
      ]}
      stepsTitle="How Clients Build With M4Y"
      steps={[
        {
          name: "15-Min Architecture Scope",
          text: "Review your website, custom software product, automation bottlenecks, and AI agent goals directly with our engineering team.",
        },
        {
          name: "Free 48-Hour Prototype Preview",
          text: "Test an interactive custom website or AI agent demo before full production rollout.",
        },
        {
          name: "Deploy Globally & Own Everything",
          text: "Launch on Vercel/AWS/App Store with Schema.org SEO, AI Search (GEO) feeds, and complete source code ownership.",
        },
      ]}
      faqs={faqs}
      schemas={schemas}
    />
  );
}
