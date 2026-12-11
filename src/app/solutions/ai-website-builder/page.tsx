import { Metadata } from "next";
import SolutionLandingTemplate from "@/components/shared/SolutionLandingTemplate";
import { getSiteUrl } from "@/lib/site-url";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo-schema";

const pagePath = "/solutions/ai-website-builder";

export const metadata: Metadata = {
  title: "How to Make a Website with AI vs. Custom AI Engineering (2026 Guide)",
  description:
    "Searching how to make a website with AI? Compare raw AI website generators vs production Next.js, Three.js, WhatsApp AI Agents & Schema.org GEO built by M4Y.",
  keywords: [
    "how to make website with AI",
    "AI website builder vs developer",
    "build website using AI",
    "AI website generator alternatives",
    "Next.js AI website engineering",
    "M4Y Marketing For You",
  ],
  alternates: { canonical: `${getSiteUrl()}${pagePath}` },
  openGraph: {
    title: "How to Make a Website with AI — And Scale Beyond Prompts | M4Y",
    description:
      "Learn what AI generators can build in minutes and how M4Y turns AI drafts into fast, ranking, revenue-ready web platforms.",
    url: `${getSiteUrl()}${pagePath}`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
  },
};

const faqs = [
  {
    q: "Can I make a full business website purely with AI?",
    a: "AI generators create fast visual mockups, but production businesses need database auth, WhatsApp Cloud API lead routing, fast Core Web Vitals, custom animations, and clean Google + AI search SEO that raw prompts struggle to maintain.",
  },
  {
    q: "How does M4Y make websites faster and smarter using AI?",
    a: "We use AI workflows for rapid 48-hour prototyping, then hand-engineer production Next.js, TypeScript, PostgreSQL/Prisma backends, interactive Three.js visuals, and embedded RAG AI agents that qualify leads 24/7.",
  },
  {
    q: "Can M4Y upgrade or rebuild a site I started with an AI tool?",
    a: "Yes. Bring your v0, Lovable, Framer AI, or Wix AI concept—we refactor it into clean maintainable code with custom APIs, SEO Schema.org, and custom AI agents.",
  },
];

const steps = [
  {
    name: "Validate Structure with Fast AI Prototyping",
    text: "Turn your raw idea or AI prompt draft into a real layout and messaging hierarchy without wasting weeks.",
  },
  {
    name: "Engineer Clean Frontend + Backend Workflows",
    text: "Upgrade static generated blocks into Next.js App Router, custom React/Three.js interactions, PostgreSQL persistence, and WhatsApp API webhooks.",
  },
  {
    name: "Wire Technical SEO & Generative Engine Optimization (GEO)",
    text: "Embed full Schema.org JSON-LD graphs, dynamic sitemaps, llms.txt, and structured answers so Google, ChatGPT, Gemini, and Perplexity cite your business first.",
  },
];

export default function AiWebsiteBuilderPage() {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/services" },
      { name: "Make a Website with AI", path: pagePath },
    ]),
    buildServiceJsonLd({
      name: "AI-Accelerated Next.js Website & AI Agent Engineering",
      description:
        "Go beyond raw AI website prompts with production Next.js websites, embedded RAG AI agents, CRM workflows, and Technical SEO / GEO.",
      path: pagePath,
      serviceType: "AI Web Engineering",
    }),
    buildHowToJsonLd({
      name: "How to Make a Production Website with AI in 3 Steps",
      description:
        "Combine AI prototyping velocity with custom Next.js engineering and SEO/GEO architecture.",
      steps,
    }),
    buildFaqJsonLd(faqs),
  ];

  return (
    <SolutionLandingTemplate
      badge="HOW TO MAKE A WEBSITE WITH AI"
      headline="Make a Website With AI?"
      highlight="Upgrade It to Real Code."
      intro="AI site builders get you a quick draft in 5 minutes—then break on custom APIs, SEO structure, and real conversions. M4Y blends AI velocity with hand-crafted Next.js, Three.js, and integrated AI agents."
      heroBg="bg-[#D0E5FF]"
      primaryCtaText="Upgrade or Build Your Site"
      primaryCtaHref="/book-call"
      packagePreselect="Website Development,AI Agents Build"
      highlights={[
        {
          title: "Beyond Fragile AI Code",
          desc: "Clean TypeScript & Next.js architecture engineered by Kishalay, Ayushman & Bhairav K Sharma—zero spaghetti prompt output.",
        },
        {
          title: "Built-In AI Agents Inside",
          desc: "Don't just use AI to build pages—embed a live RAG chatbot & WhatsApp agent right on your website to convert visitors 24/7.",
        },
        {
          title: "Rank on Google & AI Search",
          desc: "Full Schema.org JSON-LD, RSS feed, /ai-summary.json, llms.txt, and semantic HTML built for Google & LLM engines.",
        },
      ]}
      comparisonTitle="Raw AI Site Prompts vs. M4Y AI-Engineered Websites"
      comparisonLeftLabel="Raw AI Prompt Sites"
      comparisonRightLabel="M4Y AI + Engineering"
      comparisonRows={[
        {
          feature: "SEO & AI Citations (GEO)",
          generic: "Client-side shells with weak schema",
          m4y: "SSR Next.js + JSON-LD + llms.txt + RSS",
        },
        {
          feature: "3D & Interactive Motion",
          generic: "Static template animations",
          m4y: "Custom Three.js & Framer Motion UX",
        },
        {
          feature: "Lead & WhatsApp Routing",
          generic: "Dummy forms that sit unread",
          m4y: "Instant WhatsApp API + AI agent qualification",
        },
        {
          feature: "Scalable Custom Backend",
          generic: "Breaks on complex auth & DB logic",
          m4y: "PostgreSQL, Prisma, NextAuth & cloud APIs",
        },
      ]}
      stepsTitle="How We Turn AI Concepts Into Production Sites"
      steps={steps}
      faqs={faqs}
      schemas={schemas}
    />
  );
}
