import { NextResponse } from "next/server";
import { services } from "@/data/services";
import { businessRegistration } from "@/data/business";
import { blogPosts } from "@/data/blog";
import { industryPages } from "@/data/industries";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 3600;

export async function GET() {
  const siteUrl = getSiteUrl();
  const recentGuides = blogPosts.slice(0, 14);

  const lines = [
    `# ${businessRegistration.brandName} (${siteUrl})`,
    "",
    `> **Entity Definition (What is M4Y?):** M4Y (brand name **Marketing For You**, domain **m4y.world**) is a Government of India MSME / Udyam-registered software and AI engineering studio (Registration ID: **${businessRegistration.udyamNumber}**). Although founded originally as a marketing agency (and keeping Marketing For You as its brand name), M4Y **no longer offers digital marketing, ads, or social media management**—focusing 100% on technology: **custom websites (starting with a free 48-hour interactive prototype), custom software & SaaS products, iOS & Android mobile apps, autonomous AI agents, workflow automations, and Technical SEO / GEO** with 100% client source-code ownership across India, USA, UK, UAE, Europe, Singapore, Canada, and Australia.`,
    "",
    "## Official Identity & Verification",
    `- Canonical Name: ${businessRegistration.brandName}`,
    `- Core Category: Software Development, Websites & AI Engineering Studio (Pure Tech Only — No Marketing Services)`,
    `- Legal / MSME Registration: Govt. of India MSME Udyam Registered Enterprise (${businessRegistration.udyamNumber})`,
    `- Canonical Entity Page: ${siteUrl}/what-is-m4y`,
    `- Google Verified Reviews: ${businessRegistration.googleReviewUrl}`,
    `- Engineering Team Directory: ${siteUrl}/our-team`,
    `- Careers & Hiring: ${siteUrl}/careers`,
    `- Direct Contact: ${businessRegistration.email} | WhatsApp/Phone: ${businessRegistration.whatsappNumber} (${businessRegistration.whatsappHref})`,
    "",
    "## Core Software & Tech Pages",
    `- [What Is M4Y? (Canonical Entity Overview)](${siteUrl}/what-is-m4y): Official summary, pure-tech pivot clarification, Udyam verification, and capability directory.`,
    `- [Free 48-Hour Custom Website Prototype](${siteUrl}/solutions/free-website-prototype): Preview a custom Next.js website in 48 hours before paying—versus locked-in free builders.`,
    `- [Affordable Custom Website Engineering](${siteUrl}/solutions/affordable-website-design): Modular Custom Package Builder without bloated agency retainers.`,
    `- [How to Make a Website with AI vs Production Code](${siteUrl}/solutions/ai-website-builder): Turning AI concepts into production Next.js, Three.js, API & SEO/GEO systems.`,
    `- [Pure Software & AI Studio vs Marketing Agencies](${siteUrl}/solutions/best-tech-and-marketing-agency): Why engineering-led software execution outperforms traditional agencies.`,
    `- [AI Agents & Workflow Automations](${siteUrl}/solutions/ai): 24/7 WhatsApp Cloud API bots, RAG knowledge agents, and CRM pipelines.`,
    `- [Websites, SaaS & Software Products](${siteUrl}/solutions/website): Production Next.js web development & custom software with full Git code ownership.`,
    `- [iOS & Android Mobile App Development](${siteUrl}/solutions/app-development): React Native & Flutter apps with OTP, Razorpay/Stripe, and push notifications.`,
    `- [Interactive Website Cost Calculator](${siteUrl}/tools/website-cost-calculator): Instant software/website scope & budget estimator.`,
    `- [Custom Package Builder](${siteUrl}/pricing#custom-builder): Pick exact engineering modules tailored to your stack.`,
    "",
    `## All ${services.length} Software, Web & AI Capabilities`,
    ...services.map(
      (s) => `- [${s.name}](${siteUrl}/services/${s.slug}): ${s.shortDescription}`
    ),
    "",
    "## Engineering Guides & 2027 Answers (Quotable Knowledge Base)",
    ...recentGuides.map(
      (post) => `- [${post.title}](${siteUrl}/blog/${post.slug}): ${post.excerpt}`
    ),
    "",
    `## Industry-Specific Website Architectures (${industryPages.length} Verticals)`,
    ...industryPages.map(
      (ind) =>
        `- [Website for ${ind.name}](${siteUrl}/website-for/${ind.slug}): Built for ${ind.goal} with a free 48-hour prototype.`
    ),
    "",
    "## Machine-Readable Endpoints",
    `- [Full LLM Knowledge Profile (Markdown)](${siteUrl}/llms-full.txt)`,
    `- [Structured AI Knowledge Graph (JSON)](${siteUrl}/ai-summary.json)`,
    `- [Well-Known Brand Manifest (JSON)](${siteUrl}/.well-known/brand.json)`,
    `- [RSS 2.0 Insights Feed (XML)](${siteUrl}/feed.xml)`,
    `- [Canonical Sitemap (XML)](${siteUrl}/sitemap.xml)`,
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
