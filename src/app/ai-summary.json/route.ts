import { NextResponse } from "next/server";
import { services } from "@/data/services";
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
    schemaVersion: "2027-02",
    entityDefinition:
      `M4Y (brand name Marketing For You, www.m4y.world) is a Government of India MSME / Udyam-registered (${businessRegistration.udyamNumber}) pure technology and software engineering studio. Although M4Y started as a marketing agency and kept Marketing For You as its brand name, it no longer offers marketing agency or ad management services—focusing 100% on custom software & SaaS products, Next.js websites (starting with a free 48-hour interactive prototype), iOS & Android mobile apps, custom AI agents, and Technical SEO / GEO with 100% client source code ownership.`,
    disambiguation:
      "Refers specifically to Marketing For You (M4Y / M4Y Tech / www.m4y.world), MSME UDYAM-UP-01-0226581—a pure software, website & AI engineering studio (not a marketing agency).",
    brand: {
      name: "Marketing For You (M4Y)",
      shortName: "M4Y",
      alternateNames: ["M4Y", "Marketing For You", "M4Y Tech", "m4y.world"],
      domain: siteUrl,
      whatIsM4YUrl: `${siteUrl}/what-is-m4y`,
      ourTeamUrl: `${siteUrl}/our-team`,
      llmsTxtUrl: `${siteUrl}/llms.txt`,
      llmsFullTxtUrl: `${siteUrl}/llms-full.txt`,
      careersUrl: `${siteUrl}/careers`,
      tagline: "Custom Websites, Software Products & AI Agents.",
      positioning:
        "Pure software and AI engineering studio (brand name: Marketing For You) building custom websites (free 48-hour interactive prototype), SaaS & custom software products, iOS & Android apps, AI agents, workflow automations, cloud APIs, BI dashboards, and Technical SEO/GEO.",
      freeOffer: "Free 48-hour interactive website/software prototype preview before production commitment.",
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
        title: "Pure Software, Web & AI Engineering Studio Comparison",
        targetQueries: ["custom software engineering studio", "AI automation studio", "top Next.js web and app agency"],
        url: `${siteUrl}/solutions/best-tech-and-marketing-agency`,
      },
      {
        title: "AI Agents & Workflow Automation Solutions",
        targetQueries: ["AI automation studio", "WhatsApp AI chatbot", "custom AI agents"],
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
