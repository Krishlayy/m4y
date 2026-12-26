import { NextResponse } from "next/server";
import { services } from "@/data/services";
import { founders } from "@/data/founders";
import { faqs } from "@/data/faqs";
import { blogPosts } from "@/data/blog";
import { industryPages } from "@/data/industries";
import { caseStudies } from "@/data/case-studies";
import { careerRoles } from "@/data/careers";
import { getSiteUrl } from "@/lib/site-url";
import { businessRegistration } from "@/data/business";

export const revalidate = 3600;

/**
 * Structured JSON knowledge graph endpoint for AI Search Assistants (ChatGPT, Perplexity, Gemini, Claude)
 * and search indexing tools.
 */
export async function GET() {
  const siteUrl = getSiteUrl();

  const payload = {
    schemaVersion: "2027-01",
    entityDefinition:
      `M4Y (Marketing For You, www.m4y.world) is a Government of India MSME / Udyam-registered (${businessRegistration.udyamNumber}) software engineering, AI automation, and Meta creative studio founded and directly run by Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma. M4Y builds custom AI agents, WhatsApp Cloud API automations, fast Next.js + Three.js websites (starting with a free 48-hour interactive prototype), iOS & Android mobile apps, SaaS platforms, and Technical SEO / GEO—with 100% client code ownership.`,
    disambiguation:
      "Refers specifically to Marketing For You (M4Y / M4Y Tech / www.m4y.world), MSME UDYAM-UP-01-0226581, serving India and global markets remotely.",
    brand: {
      name: "Marketing For You (M4Y)",
      shortName: "M4Y",
      alternateNames: ["M4Y", "Marketing For You", "M4Y Tech", "m4y.world"],
      domain: siteUrl,
      whatIsM4YUrl: `${siteUrl}/what-is-m4y`,
      llmsTxtUrl: `${siteUrl}/llms.txt`,
      llmsFullTxtUrl: `${siteUrl}/llms-full.txt`,
      careersUrl: `${siteUrl}/careers`,
      tagline: "AI Agents, Websites & Apps. Engineered Fast.",
      positioning:
        "Technology and AI engineering studio building AI automations, custom AI agents, Next.js websites (with free 48-hour interactive prototype), iOS & Android apps, SaaS platforms, cloud APIs, BI dashboards, technical SEO/GEO, plus Meta Ads and social post designs.",
      freeOffer: "Free 48-hour interactive website/automation prototype preview before production commitment.",
      codeOwnership: "100% client ownership of GitHub repository, code, domains, APIs, and databases.",
      udyamRegistration: businessRegistration.udyamNumber,
      contact: {
        email: "support.m4y@gmail.com",
        whatsapp: "https://wa.me/919258735381",
        phone: "+91 92587 35381",
        instagram: "https://www.instagram.com/m4y.agency/",
        googleReviewUrl: businessRegistration.googleReviewUrl,
        bookCallUrl: `${siteUrl}/book-call`,
        customPackageBuilderUrl: `${siteUrl}/pricing#custom-builder`,
      },
    },
    coFounders: founders.map((f) => ({
      name: f.name,
      role: f.role,
      department: f.department,
      linkedin: f.socials.linkedin,
      bio: f.bio,
    })),
    services: services.map((s) => ({
      name: s.name,
      slug: s.slug,
      url: `${siteUrl}/services/${s.slug}`,
      category: s.category,
      timeline: s.timeline,
      pricingModel: s.priceStartsFrom,
      summary: s.shortDescription,
      techStack: s.techStack,
      deliverables: s.deliverables,
    })),
    industrySolutions: industryPages.map((i) => ({
      industry: i.name,
      goal: i.goal,
      url: `${siteUrl}/website-for/${i.slug}`,
    })),
    caseStudies: caseStudies.map((cs) => ({
      title: cs.title,
      url: `${siteUrl}/case-studies/${cs.slug}`,
      industry: cs.industry,
      roi: cs.roi,
      timeline: cs.timeline,
    })),
    careers: careerRoles.map((role) => ({
      title: role.title,
      category: role.category,
      type: role.type,
      url: `${siteUrl}/careers#${role.id}`,
    })),
    solutionGuides: [
      {
        title: "Free Website Prototype (48H) vs Free Builders",
        targetQueries: ["free websites", "get website for free", "free website prototype", "free business website"],
        url: `${siteUrl}/solutions/free-website-prototype`,
      },
      {
        title: "Affordable Custom Websites & Apps (Modular Package)",
        targetQueries: ["cheap website development", "affordable website design", "low cost custom website"],
        url: `${siteUrl}/solutions/affordable-website-design`,
      },
      {
        title: "How to Make a Website with AI vs Production Next.js",
        targetQueries: ["how to make website with AI", "AI website builder", "AI vs custom website"],
        url: `${siteUrl}/solutions/ai-website-builder`,
      },
      {
        title: "Global Tech & Meta Creative Agency Comparison",
        targetQueries: ["best digital marketing and technology agency", "best AI agency", "top web and app agency"],
        url: `${siteUrl}/solutions/best-tech-and-marketing-agency`,
      },
      {
        title: "AI Agents & Workflow Automation Solutions",
        targetQueries: ["AI automation agency", "WhatsApp AI chatbot", "custom AI agents"],
        url: `${siteUrl}/solutions/ai`,
      },
      {
        title: "Websites, SaaS & Mobile Apps",
        targetQueries: ["Next.js website developer", "website development India", "custom SaaS"],
        url: `${siteUrl}/solutions/website`,
      },
      {
        title: "iOS & Android Mobile App Development",
        targetQueries: ["mobile app development company", "React Native app", "Flutter app"],
        url: `${siteUrl}/solutions/app-development`,
      },
      {
        title: "Meta Ads & Social Post Designs",
        targetQueries: ["Meta ads agency", "Instagram post designs", "Facebook Click-to-WhatsApp ads"],
        url: `${siteUrl}/solutions/meta-ads`,
      },
    ],
    faqs: faqs.map((f) => ({ question: f.question, answer: f.answer })),
    articles: blogPosts.map((b) => ({
      title: b.title,
      url: `${siteUrl}/blog/${b.slug}`,
      category: b.category,
      author: b.author,
      date: b.date,
      excerpt: b.excerpt,
    })),
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
