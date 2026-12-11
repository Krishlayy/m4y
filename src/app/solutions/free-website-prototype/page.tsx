import { Metadata } from "next";
import SolutionLandingTemplate from "@/components/shared/SolutionLandingTemplate";
import { getSiteUrl } from "@/lib/site-url";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo-schema";

const pagePath = "/solutions/free-website-prototype";

export const metadata: Metadata = {
  title: "Get a Website for Free? Preview a Free 48-Hour Custom Prototype First",
  description:
    "Searching how to get a website for free? Avoid locked-in slow builders. Preview a free 48-hour custom Next.js website prototype engineered by M4Y (Marketing For You), then own 100% of your code.",
  keywords: [
    "get website for free",
    "free website prototype",
    "how to get a free business website",
    "free website maker alternative",
    "custom Next.js website India",
    "M4Y Marketing For You",
  ],
  alternates: { canonical: `${getSiteUrl()}${pagePath}` },
  openGraph: {
    title: "Free 48-Hour Website Prototype vs Free Builders | M4Y",
    description:
      "See why smart founders preview a free 48H interactive prototype with M4Y instead of getting trapped on generic free builders.",
    url: `${getSiteUrl()}${pagePath}`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
  },
};

const faqs = [
  {
    q: "Can I really get a website preview for free with M4Y?",
    a: "Yes. Share your business goals on our 15-minute call or WhatsApp, and M4Y builds a free 48-hour interactive prototype so you see your real custom layout before committing.",
  },
  {
    q: "Why do 'free website builders' hurt Google SEO and conversions?",
    a: "Most free website builders force third-party subdomains, heavy template scripts, banner ads, weak Schema.org data, and zero custom WhatsApp/CRM automation.",
  },
  {
    q: "What happens after I approve the free 48-hour prototype?",
    a: "Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma engineer the full Next.js site with Schema.org SEO, llms.txt for AI Search, WhatsApp Cloud API routing, and 100% source-code ownership.",
  },
];

const steps = [
  {
    name: "Share Your Idea & Reference Links",
    text: "Book a 15-minute call or message +91 92587 35381 on WhatsApp with your business services and visual taste.",
  },
  {
    name: "Preview Your Free 48-Hour Prototype",
    text: "Our engineers craft a clickable custom Next.js hero and core structure in 48 hours—no rigid generic templates.",
  },
  {
    name: "Ship Full SEO + AI Automation",
    text: "Go live on your own domain with full source code, Google Schema.org JSON-LD, llms.txt for ChatGPT/Gemini/Perplexity, and WhatsApp lead sync.",
  },
];

export default function FreeWebsitePrototypePage() {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/services" },
      { name: "Free 48H Website Prototype", path: pagePath },
    ]),
    buildServiceJsonLd({
      name: "Free 48-Hour Website Prototype & Next.js Engineering",
      description:
        "Preview a custom interactive business website prototype in 48 hours for free, then launch production Next.js engineering with technical SEO and GEO.",
      path: pagePath,
      serviceType: "Website Development",
    }),
    buildHowToJsonLd({
      name: "How to Get a Free Custom Website Prototype in 48 Hours",
      description:
        "Launch beyond generic free website builders with a real interactive prototype and owned Next.js production build.",
      steps,
    }),
    buildFaqJsonLd(faqs),
  ];

  return (
    <SolutionLandingTemplate
      badge="FREE 48H PROTOTYPE · ZERO RISK"
      headline="Want to Get a Website for Free?"
      highlight="Start With a 48H Prototype."
      intro="Generic 'free website' tools trap your business with slow templates, subdomain URLs, and weak Google rankings. M4Y builds you a FREE 48-hour interactive prototype first—so you validate real engineering before going live."
      heroBg="bg-[#FFD700]"
      primaryCtaText="Claim Free 48H Prototype"
      primaryCtaHref="/book-call"
      packagePreselect="Website Development"
      highlights={[
        {
          title: "Zero Upfront Blind Risk",
          desc: "Test a working clickable interactive prototype tailored to your brand within 48 hours before committing to full engineering.",
        },
        {
          title: "100% Owned Code & Domain",
          desc: "No monthly builder lock-in. You own your GitHub repository, React/Next.js codebase, domain, and database outright.",
        },
        {
          title: "Google & AI Search Ready",
          desc: "Ships with clean SSR HTML, Core Web Vitals speed, Schema.org JSON-LD, XML sitemap, and llms.txt out of the box.",
        },
      ]}
      comparisonTitle="Generic Free Builders vs. M4Y 48H Prototype"
      comparisonLeftLabel="Generic Free Builders"
      comparisonRightLabel="M4Y Custom Engineering"
      comparisonRows={[
        {
          feature: "Preview Before Paywall",
          generic: "Cookie-cutter templates only",
          m4y: "Free 48-hour custom interactive prototype",
        },
        {
          feature: "Code & Platform Ownership",
          generic: "Locked forever on vendor platform",
          m4y: "100% source code & GitHub ownership",
        },
        {
          feature: "SEO & AI Discovery (GEO)",
          generic: "Bloated scripts & weak schema",
          m4y: "Server-rendered Next.js + JSON-LD + llms.txt",
        },
        {
          feature: "WhatsApp & AI Automation",
          generic: "Basic contact form only",
          m4y: "AI agents, WhatsApp Cloud API & CRM sync",
        },
      ]}
      stepsTitle="How the Free 48-Hour Prototype Works"
      steps={steps}
      faqs={faqs}
      schemas={schemas}
    />
  );
}
