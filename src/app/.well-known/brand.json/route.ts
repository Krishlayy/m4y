import { NextResponse } from "next/server";
import { businessRegistration } from "@/data/business";
import { services } from "@/data/services";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 3600;

/**
 * Standardized .well-known/brand.json endpoint for AI crawlers,
 * knowledge graphs, and verification tools.
 */
export async function GET() {
  const siteUrl = getSiteUrl();

  const payload = {
    schema: "https://schema.org/Organization",
    version: "2027.2",
    name: businessRegistration.brandName,
    shortName: "M4Y",
    alternateNames: ["M4Y", "Marketing For You", "M4Y Tech", "m4y.world"],
    canonicalUrl: siteUrl,
    entityPage: `${siteUrl}/what-is-m4y`,
    summary:
      "M4Y (brand name Marketing For You, m4y.world) is a Government of India MSME / Udyam-registered software and AI engineering studio (no longer a marketing agency). M4Y focuses 100% on technology: custom websites (free 48-hour interactive prototype), SaaS & custom software products, iOS & Android mobile apps, autonomous AI agents, workflow automations, and Technical SEO / GEO.",
    registration: {
      country: "India",
      authority: "Ministry of Micro, Small and Medium Enterprises (MSME), Government of India",
      scheme: "Udyam Registration",
      id: businessRegistration.udyamNumber,
    },
    services: services.map((s) => ({
      name: s.name,
      url: `${siteUrl}/services/${s.slug}`,
    })),
    endpoints: {
      llmsTxt: `${siteUrl}/llms.txt`,
      llmsFullTxt: `${siteUrl}/llms-full.txt`,
      aiSummaryJson: `${siteUrl}/ai-summary.json`,
      sitemapXml: `${siteUrl}/sitemap.xml`,
      rssFeed: `${siteUrl}/feed.xml`,
      careersPage: `${siteUrl}/careers`,
      teamPage: `${siteUrl}/our-team`,
      googleReviewUrl: businessRegistration.googleReviewUrl,
    },
    contact: {
      email: businessRegistration.email,
      phone: businessRegistration.whatsappNumber,
      whatsapp: businessRegistration.whatsappHref,
    },
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
