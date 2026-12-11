import { Metadata } from "next";
import { notFound } from "next/navigation";
import SolutionLandingTemplate from "@/components/shared/SolutionLandingTemplate";
import { getIndustryPage, industryPages } from "@/data/industries";
import { getSiteUrl } from "@/lib/site-url";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo-schema";

export function generateStaticParams() {
  return industryPages.map((i) => ({ industry: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ industry: string }>;
}): Promise<Metadata> {
  const { industry } = await params;
  const page = getIndustryPage(industry);
  if (!page) return { title: "Page Not Found" };
  const path = `/website-for/${page.slug}`;
  const title = `Website for ${page.name}: Free 48-Hour Prototype`;
  const description = `Need a website for your ${page.noun}? M4Y builds a fast, SEO-ready site focused on ${page.goal}. Preview a free interactive prototype in 48 hours.`;
  return {
    title,
    description,
    alternates: { canonical: `${getSiteUrl()}${path}` },
    openGraph: {
      title,
      description,
      url: `${getSiteUrl()}${path}`,
      images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
    },
  };
}

export default async function IndustryWebsitePage({
  params,
}: {
  params: Promise<{ industry: string }>;
}) {
  const { industry } = await params;
  const page = getIndustryPage(industry);
  if (!page) notFound();

  const path = `/website-for/${page.slug}`;
  const faqs = [
    page.faq,
    {
      q: `How much does a website for a ${page.noun} cost?`,
      a: "It depends on pages, integrations and backend needs. M4Y scopes each project individually. See typical ranges in our India website cost guide, or use the free cost calculator.",
    },
    {
      q: "Can I see the website before I pay?",
      a: "Yes. M4Y builds a free 48-hour interactive prototype, and you only continue if you like it.",
    },
  ];

  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Websites by Industry", path: "/services" },
      { name: `Website for ${page.name}`, path },
    ]),
    buildServiceJsonLd({
      name: `Website Development for ${page.name}`,
      description: `Fast, SEO-ready websites for a ${page.noun}, focused on ${page.goal}.`,
      path,
      serviceType: "Website Development",
    }),
    buildFaqJsonLd(faqs),
  ];

  return (
    <SolutionLandingTemplate
      badge={`FOR ${page.name.toUpperCase()} · FREE 48H PROTOTYPE`}
      headline={`A Website for Your ${page.noun.replace(/^./, (c) => c.toUpperCase())}`}
      highlight={`Built for ${page.goal}.`}
      intro={`Most ${page.name.toLowerCase()} lose customers to slow, generic pages. M4Y builds a fast, search-ready website around one goal: ${page.goal}. See a free interactive prototype in 48 hours before you commit.`}
      primaryCtaText="Get My Free Prototype"
      primaryCtaHref="/book-call"
      packagePreselect="Website Development"
      highlights={page.features.map((f, i) => ({
        title: ["Built to convert", "Easy for customers", "Found on Google"][i],
        desc: f,
      }))}
      comparisonTitle={`Common Problems for ${page.name}`}
      comparisonLeftLabel="Problem today"
      comparisonRightLabel="With an M4Y site"
      comparisonRows={page.pains.map((p, i) => ({
        feature: `Problem ${i + 1}`,
        generic: p,
        m4y: page.features[i],
      }))}
      stepsTitle="How It Works"
      steps={[
        { name: "Tell us about your business", text: "Share what you offer and who you serve on a short call or WhatsApp." },
        { name: "Preview in 48 hours", text: "Receive a clickable prototype tailored to your business." },
        { name: "Launch on your domain", text: "Go live with full code ownership, technical SEO and lead capture." },
      ]}
      faqs={faqs}
      schemas={schemas}
    />
  );
}
