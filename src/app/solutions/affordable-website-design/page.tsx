import { Metadata } from "next";
import SolutionLandingTemplate from "@/components/shared/SolutionLandingTemplate";
import { getSiteUrl } from "@/lib/site-url";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo-schema";

const pagePath = "/solutions/affordable-website-design";

export const metadata: Metadata = {
  title: "Cheap vs. Affordable Custom Websites & Apps (With Free 48H Prototype)",
  description:
    "Searching for free websites or cheap website development without garbage templates? M4Y gives you a FREE 48-hour interactive prototype plus modular Custom Packages worldwide—no bloated retainers.",
  keywords: [
    "free websites",
    "cheap website development",
    "affordable website design",
    "low cost custom website and app",
    "best affordable Next.js developer",
    "cheap AI website alternative",
    "M4Y Marketing For You",
  ],
  alternates: { canonical: `${getSiteUrl()}${pagePath}` },
  openGraph: {
    title: "Affordable Custom Websites & Apps (Free 48H Preview) | M4Y",
    description:
      "Stop wasting money on bloated agencies or broken cheap templates. Build only what you need with M4Y's Custom Package Builder and Free 48H Prototype.",
    url: `${getSiteUrl()}${pagePath}`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
  },
};

const faqs = [
  {
    q: "How does M4Y stay affordable compared to big agencies without sacrificing code quality?",
    a: "You work directly with M4Y's three co-founders (Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma)—zero sales layers, zero middlemen, and zero rigid agency retainers. You only select the exact technologies you want via our Custom Package Builder.",
  },
  {
    q: "What is the risk if I compare a cheap template vs M4Y?",
    a: "Cheap WordPress/Wix templates ship bloated plugins, slow mobile performance, and poor Schema.org structure. M4Y builds a FREE 48-hour interactive prototype first so you verify real Next.js design and UX before paying for production.",
  },
  {
    q: "Do you work with clients outside India looking for cost-effective engineering?",
    a: "Yes. M4Y serves startups, creators, and global businesses across India, the USA, UK, UAE, Europe, Singapore, Canada, and Australia remotely.",
  },
];

const steps = [
  {
    name: "Pick Only What You Need",
    text: "Use /pricing#custom-builder to pick exact modules (Website, AI Agent, Mobile App, SEO/GEO, or Meta Ads) instead of paying for a bloated bundle.",
  },
  {
    name: "Preview Your Free 48-Hour Prototype",
    text: "Inspect a real interactive layout tailored to your brand within 48 hours at zero upfront risk.",
  },
  {
    name: "Launch Global SEO + Full Ownership",
    text: "Go live worldwide with fast Core Web Vitals, Schema.org JSON-LD, llms.txt, and 100% ownership of code and domains.",
  },
];

export default function AffordableWebsiteDesignPage() {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/services" },
      { name: "Affordable Custom Websites & Apps", path: pagePath },
    ]),
    buildServiceJsonLd({
      name: "Cost-Effective Custom Next.js Websites, AI Agents & Apps",
      description:
        "Modular Custom Packages for high-speed websites, AI automations, mobile apps, and Meta creatives worldwide—starting with a free 48-hour interactive prototype.",
      path: pagePath,
      serviceType: "Affordable Website & Software Development",
    }),
    buildHowToJsonLd({
      name: "How to Get an Affordable Custom Website Without Cheap Templates",
      description: "Modular scope selection plus free 48-hour prototype validation.",
      steps,
    }),
    buildFaqJsonLd(faqs),
  ];

  return (
    <SolutionLandingTemplate
      badge="FREE PROTOTYPE · MODULAR SCOPE · ZERO BLOAT"
      headline="Beyond Cheap Templates & Free Builders."
      highlight="Pay Only For What Ships."
      intro="Looking for free websites or cheap website development without sacrificing speed, Google rankings, or real AI integrations? Start with M4Y's free 48-hour interactive prototype, then customize only the exact engineering modules you need."
      heroBg="bg-[#FFD700]"
      primaryCtaText="Claim Free 48H Prototype"
      primaryCtaHref="/book-call"
      packagePreselect="Website Development,Technical SEO & AI Search (GEO)"
      highlights={[
        {
          title: "No Bloated Retainers",
          desc: "Traditional agencies pad budgets with account managers. M4Y lets you mix AI agents, Next.js sites, apps, and Meta ads in a lean Custom Package.",
        },
        {
          title: "Free 48-Hour Validation",
          desc: "Never gamble upfront. Preview a live working concept of your homepage or automation within 48 hours first.",
        },
        {
          title: "Built to Rank Worldwide",
          desc: "Clean SSR HTML, Schema.org rich snippets, RSS feed, /ai-summary.json, and llms.txt included cleanly for Google & AI Search.",
        },
      ]}
      comparisonTitle="Cheap Builders vs. Bloat Agencies vs. M4Y Studio"
      comparisonLeftLabel="Cheap Templates / Free Builders"
      comparisonRightLabel="M4Y Modular Studio"
      comparisonRows={[
        {
          feature: "Upfront Preview",
          generic: "Generic stock theme with fake placeholder copy",
          m4y: "Free 48-hour custom interactive prototype",
        },
        {
          feature: "SEO & AI Discovery",
          generic: "Weak schema, slow client scripts, zero GEO",
          m4y: "SSR Next.js + JSON-LD + llms.txt + IndexNow",
        },
        {
          feature: "Pricing Structure",
          generic: "Hidden plugin renewals & platform lock-in",
          m4y: "Custom Package tailored strictly to your chosen scope",
        },
        {
          feature: "Engineering Quality",
          generic: "Fragile no-code plugins",
          m4y: "TypeScript, Next.js, PostgreSQL, Three.js & AI agents",
        },
      ]}
      stepsTitle="3 Steps to Launch Lean & Fast"
      steps={steps}
      faqs={faqs}
      schemas={schemas}
    />
  );
}
