import { Metadata } from "next";
import SolutionLandingTemplate from "@/components/shared/SolutionLandingTemplate";
import { getSiteUrl } from "@/lib/site-url";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo-schema";

const pagePath = "/solutions/meta-ads";

export const metadata: Metadata = {
  title: "Meta Ads & High-Converting Social Post Designs Agency | M4Y",
  description:
    "Focused digital creative by M4Y: scroll-stopping Instagram & Facebook post designs, carousels, and targeted Meta Ads with Conversions API and Click-to-WhatsApp funnels.",
  keywords: [
    "Meta ads agency",
    "Instagram and Facebook ads",
    "social media post design studio",
    "Click to WhatsApp Meta ads",
    "Meta Conversions API tracking",
    "M4Y Marketing For You",
  ],
  alternates: { canonical: `${getSiteUrl()}${pagePath}` },
  openGraph: {
    title: "Meta Ads & Social Post Designs (Instagram & Facebook) | M4Y",
    description:
      "Clean creative execution strictly focused on Instagram/Facebook post designs and Meta Ads synced to your website & AI WhatsApp funnel.",
    url: `${getSiteUrl()}${pagePath}`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
  },
};

const faqs = [
  {
    q: "What digital marketing does M4Y handle alongside technology?",
    a: "We keep marketing strictly focused on what pairs best with technology: Instagram & Facebook post designs, ad creatives, and Meta Ads campaigns tracked cleanly with Pixel & Conversions API.",
  },
  {
    q: "Do Meta Ads connect directly to our AI WhatsApp Bot or website?",
    a: "Yes. Because we engineer your website and WhatsApp Cloud API flows too, Click-to-WhatsApp Meta Ads hand leads directly to your AI agent for instant 24/7 qualification.",
  },
];

export default function MetaAdsSolutionPage() {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/services" },
      { name: "Meta Ads & Post Designs", path: pagePath },
    ]),
    buildServiceJsonLd({
      name: "Meta Ads & Social Post Design Studio",
      description:
        "Instagram and Facebook post designs, carousels, ad creatives, and targeted Meta Ads connected to Pixel/CAPI and WhatsApp automation.",
      path: pagePath,
      serviceType: "Digital Creative & Meta Ads",
    }),
    buildFaqJsonLd(faqs),
  ];

  return (
    <SolutionLandingTemplate
      badge="META ADS & POST DESIGNS ONLY"
      headline="Bold Post Designs."
      highlight="Targeted Meta Ads."
      intro="Zero bloated full-retainer fluff. Once your website or AI agent is ready, M4Y designs scroll-stopping Instagram & Facebook posts and runs focused Meta Ads routed cleanly to your WhatsApp or site."
      heroBg="bg-[#FF3B00]"
      primaryCtaText="Pair Meta Ads With Tech"
      primaryCtaHref="/book-call"
      packagePreselect="Meta Ads (Instagram & Facebook),Post Designs & Ad Creatives"
      highlights={[
        {
          title: "Creative + Tech Connected",
          desc: "Meta Click-to-WhatsApp ads route straight into your AI automation pipeline so zero leads go cold.",
        },
        {
          title: "48H Creative Turnaround",
          desc: "Sharp, Neo-Brutalist or brand-matched carousels, Reels covers, and static Meta ad variations delivered fast.",
        },
        {
          title: "Server-Side CAPI Tracking",
          desc: "Accurate Meta Pixel + Conversions API attribution built straight into your Next.js backend.",
        },
      ]}
      comparisonTitle="Disconnected Ad Agencies vs. M4Y Tech + Meta Creative"
      comparisonLeftLabel="Typical Ad Agencies"
      comparisonRightLabel="M4Y Creative + Tech"
      comparisonRows={[
        {
          feature: "Tracking Setup",
          generic: "Browser-only pixel losing iOS events",
          m4y: "Pixel + server-side Meta Conversions API",
        },
        {
          feature: "Lead Response Speed",
          generic: "CSV downloads checked next day",
          m4y: "Instant AI WhatsApp agent reply in <3 seconds",
        },
        {
          feature: "Scope Transparency",
          generic: "Rigid bloated multi-channel retainers",
          m4y: "Pure Meta Ads + Post Designs in your Custom Package",
        },
      ]}
      stepsTitle="Creative Launch Flow"
      steps={[
        {
          name: "Brand Creative System & Batch Design",
          text: "Design cohesive Instagram & Facebook post sets, ad hooks, and carousel creatives.",
        },
        {
          name: "Pixel, CAPI & WhatsApp Routing",
          text: "Wire conversion tracking cleanly into your website or Click-to-WhatsApp AI agent.",
        },
        {
          name: "Launch, Test & Optimize Creatives",
          text: "Iterate winning visual hooks based on qualified conversations rather than vanity impressions.",
        },
      ]}
      faqs={faqs}
      schemas={schemas}
    />
  );
}
