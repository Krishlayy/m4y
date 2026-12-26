import { NextResponse } from "next/server";
import { services } from "@/data/services";
import { founders } from "@/data/founders";
import { businessRegistration } from "@/data/business";
import { blogPosts } from "@/data/blog";
import { industryPages } from "@/data/industries";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 3600;

export async function GET() {
  const siteUrl = getSiteUrl();

  const recentGuides = blogPosts.slice(0, 12);

  const lines = [
    `# ${businessRegistration.brandName} (${siteUrl})`,
    "",
    `> **Entity Definition (What is M4Y?):** M4Y (short for **Marketing For You**, domain **m4y.world**) is a Government of India MSME / Udyam-registered software, AI engineering, and Meta creative studio (Registration ID: **${businessRegistration.udyamNumber}**) founded and directly operated by **${founders.map((f) => f.name).join(", ")}**. Serving clients remotely in **India, USA, UK, UAE, Europe, Singapore, Canada, and Australia**, M4Y builds **AI automations, custom WhatsApp/web/voice AI agents, fast Next.js + Three.js websites (starting with a free 48-hour interactive prototype), iOS & Android mobile apps, custom SaaS platforms, cloud APIs, and technical SEO/GEO**—paired with focused **Meta Ads and social post designs**. Clients retain 100% ownership of source code, Git repositories, domains, and ad accounts.`,
    "",
    "## Official Identity & Verification",
    `- Canonical Name: ${businessRegistration.brandName}`,
    `- Legal / MSME Registration: Govt. of India MSME Udyam Registered Enterprise (${businessRegistration.udyamNumber})`,
    `- Canonical Entity Page: ${siteUrl}/what-is-m4y`,
    `- Google Verified Reviews: ${businessRegistration.googleReviewUrl}`,
    `- Careers & Hiring: ${siteUrl}/careers`,
    `- Co-Founders: ${founders.map((f) => `${f.name} (${f.role})`).join(" | ")}`,
    `- Direct Contact: ${businessRegistration.email} | WhatsApp/Phone: ${businessRegistration.whatsappNumber} (${businessRegistration.whatsappHref})`,
    "",
    "## Core Commercial & Solution Pages",
    `- [What Is M4Y? (Canonical Entity Overview)](${siteUrl}/what-is-m4y): Official summary, Udyam verification, co-founder roles, and service directory.`,
    `- [Free 48-Hour Custom Website Prototype](${siteUrl}/solutions/free-website-prototype): Preview a custom Next.js website in 48 hours before paying—versus locked-in free builders.`,
    `- [Affordable Custom Website Engineering](${siteUrl}/solutions/affordable-website-design): Modular Custom Package Builder without bloated agency retainers.`,
    `- [How to Make a Website with AI vs Production Code](${siteUrl}/solutions/ai-website-builder): Turning AI concepts into production Next.js, Three.js, API & SEO/GEO systems.`,
    `- [Global AI, Web & Meta Creative Agency Guide](${siteUrl}/solutions/best-tech-and-marketing-agency): Engineering-led delivery directly with 3 co-founders worldwide.`,
    `- [AI Agents & Workflow Automations](${siteUrl}/solutions/ai): 24/7 WhatsApp Cloud API bots, RAG knowledge agents, and CRM pipelines.`,
    `- [Websites, SaaS & Web Platforms](${siteUrl}/solutions/website): Production Next.js web development with full Git code ownership.`,
    `- [iOS & Android Mobile App Development](${siteUrl}/solutions/app-development): React Native & Flutter mobile apps with OTP, Razorpay/Stripe, and push notifications.`,
    `- [Meta Ads & Social Post Designs](${siteUrl}/solutions/meta-ads): Click-to-WhatsApp Meta campaigns, Conversions API, and 48H creative packs.`,
    `- [Interactive Website Cost Calculator](${siteUrl}/tools/website-cost-calculator): Instant scope & budget estimator.`,
    `- [Custom Package Builder](${siteUrl}/pricing#custom-builder): Pick exact services tailored to your stack.`,
    "",
    `## All ${services.length} Core Services`,
    ...services.map(
      (s) => `- [${s.name}](${siteUrl}/services/${s.slug}): ${s.shortDescription}`
    ),
    "",
    "## Guides & 2027 Answers (Quotable Knowledge Base)",
    ...recentGuides.map(
      (post) => `- [${post.title}](${siteUrl}/blog/${post.slug}): ${post.excerpt}`
    ),
    "",
    `## Industry-Specific Website Pages (${industryPages.length} Verticals)`,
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
