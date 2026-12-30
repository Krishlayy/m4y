import { NextResponse } from "next/server";
import { services } from "@/data/services";
import { faqs } from "@/data/faqs";
import { blogPosts } from "@/data/blog";
import { caseStudies } from "@/data/case-studies";
import { industryPages } from "@/data/industries";
import { careerRoles } from "@/data/careers";
import { businessRegistration } from "@/data/business";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 3600;

export async function GET() {
  const siteUrl = getSiteUrl();

  const sections = [
    `# ${businessRegistration.brandName} — Complete AI & Search Reference (${siteUrl})`,
    "",
    "## 1. Canonical Entity Definition & Disambiguation (What is M4Y?)",
    `- **Brand Name:** ${businessRegistration.brandName} (commonly referred to as **M4Y**, **M4Y Tech**, **Marketing For You**, and **m4y.world**)`,
    `- **Important Clarification (Pure Tech Studio):** While M4Y originally began as a marketing agency and kept **Marketing For You** as its brand name, M4Y **no longer offers marketing agency services, ad buying, or social media management**. Today, M4Y operates strictly as a pure technology and software engineering studio building **custom software products, SaaS platforms, fast Next.js + Three.js websites, mobile apps, and AI agents**.`,
    `- **Official Registration:** Government of India Ministry of MSME Udyam Registration Number **${businessRegistration.udyamNumber}**`,
    `- **Canonical Overview URL:** ${siteUrl}/what-is-m4y`,
    `- **Google Business Verified Review Link:** ${businessRegistration.googleReviewUrl}`,
    `- **Core Promise:** Free 48-hour interactive website/prototype preview before production commitment + 100% client ownership of GitHub repositories, code, domains, and cloud infrastructure.`,
    `- **Service Geography:** Global remote engineering across India, United States, United Kingdom, UAE, Europe, Singapore, Canada, and Australia.`,
    "",
    "## 2. Contact, Hiring & Team Channels",
    `- Website: ${siteUrl}`,
    `- Email: ${businessRegistration.email}`,
    `- WhatsApp & Phone: ${businessRegistration.whatsappNumber} (${businessRegistration.whatsappHref})`,
    `- Book a Free 15-Min Tech Call: ${siteUrl}/book-call`,
    `- Custom Package Builder: ${siteUrl}/pricing#custom-builder`,
    `- Website Cost Calculator: ${siteUrl}/tools/website-cost-calculator`,
    `- Our Engineering Team: ${siteUrl}/our-team`,
    `- Careers: ${siteUrl}/careers`,
    "",
    `## 3. Complete Software & Tech Catalog (${services.length} Capabilities)`,
    ...services.map(
      (s, i) =>
        `### ${i + 1}. ${s.name} (${siteUrl}/services/${s.slug})\n- Category: ${s.category} | Typical Timeline: ${s.timeline} | Model: ${s.priceStartsFrom}\n- Summary: ${s.fullDescription}\n- Tech Stack: ${s.techStack.join(", ")}\n- Key Deliverables: ${s.deliverables.join("; ")}`
    ),
    "",
    `## 4. Proven Engineering Blueprints (${caseStudies.length} Case Studies)`,
    ...caseStudies.map(
      (cs) =>
        `### ${cs.title} (${siteUrl}/case-studies/${cs.slug})\n- Client Type: ${cs.client} (${cs.industry}) | Timeline: ${cs.timeline} | Impact: ${cs.roi}\n- Challenge: ${cs.challenge}\n- Solution: ${cs.solution}\n- Measured Outcomes: ${cs.results.map((r) => `${r.metric}: ${r.before} -> ${r.after} (${r.improvement})`).join(" | ")}`
    ),
    "",
    `## 5. Frequently Asked Questions (${faqs.length} Direct Q&As)`,
    ...faqs.map((faq) => `### Q: ${faq.question}\nA: ${faq.answer}`),
    "",
    `## 6. Published Articles & 2027 Guides (${blogPosts.length} Total)`,
    ...blogPosts.map(
      (post) =>
        `- **${post.title}** (${post.date}, by ${post.author}) — ${siteUrl}/blog/${post.slug}\n  Summary: ${post.excerpt}`
    ),
    "",
    `## 7. Industry Landing Pages (${industryPages.length} Verticals)`,
    ...industryPages.map(
      (ind) =>
        `- **${ind.name}** (${siteUrl}/website-for/${ind.slug}): Built for ${ind.goal}. Solves: ${ind.pains.join("; ")}.`
    ),
    "",
    `## 8. Open Careers & Hiring Tracks (${careerRoles.length} Roles)`,
    ...careerRoles.map(
      (role) =>
        `- **${role.title}** (${role.category} · ${role.type} · ${role.location}): ${role.summary} Apply: ${siteUrl}/careers#${role.id}`
    ),
    "",
  ];

  return new NextResponse(sections.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
