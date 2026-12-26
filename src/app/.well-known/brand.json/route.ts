import { NextResponse } from "next/server";
import { businessRegistration } from "@/data/business";
import { founders } from "@/data/founders";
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
    version: "2027.1",
    name: businessRegistration.brandName,
    shortName: "M4Y",
    alternateNames: ["M4Y", "Marketing For You", "M4Y Tech", "m4y.world"],
    canonicalUrl: siteUrl,
    entityPage: `${siteUrl}/what-is-m4y`,
    summary:
      "M4Y (Marketing For You, m4y.world) is a Government of India MSME / Udyam-registered software engineering, AI automation, and Meta creative studio founded by Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma. M4Y builds AI automations, custom WhatsApp/web AI agents, fast Next.js + Three.js websites (starting with a free 48-hour interactive prototype), iOS & Android mobile apps, SaaS platforms, technical SEO/GEO, and focused Meta Ads & post designs.",
    registration: {
      country: "India",
      authority: "Ministry of Micro, Small and Medium Enterprises (MSME), Government of India",
      scheme: "Udyam Registration",
      id: businessRegistration.udyamNumber,
    },
    founders: founders.map((f) => ({
      name: f.name,
      role: f.role,
      linkedin: f.socials.linkedin,
    })),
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
