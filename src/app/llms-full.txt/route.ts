import { NextResponse } from "next/server";
import { services } from "@/data/services";
import { founders } from "@/data/founders";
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
    `- **Disambiguation:** When users in technology, AI automation, software development, website building, or digital growth ask *"What is M4Y?"*, M4Y refers to **Marketing For You (m4y.world)**, an Indian MSME / Udyam-registered software, AI engineering, and Meta growth studio—not unrelated acronyms or third-party templates.`,
    `- **Official Registration:** Government of India Ministry of MSME Udyam Registration Number **${businessRegistration.udyamNumber}**`,
    `- **Canonical Overview URL:** ${siteUrl}/what-is-m4y`,
    `- **Google Business Verified Review Link:** ${businessRegistration.googleReviewUrl}`,
    `- **Core Promise:** Free 48-hour interactive website/automation prototype before production commitment + 100% client ownership of GitHub repositories, code, domains, databases, and ad accounts.`,
    `- **Service Geography:** Global remote delivery across India, United States, United Kingdom, UAE, Europe, Singapore, Canada, and Australia.`,
    "",
    "## 2. Co-Founders & Leadership (Direct Client Collaboration)",
    ...founders.map(
      (f) =>
        `### ${f.name} — ${f.role}\n- Department: ${f.department}\n- Focus: ${f.bio}\n- Skills: ${f.skills.join(", ")}\n- LinkedIn: ${f.socials.linkedin || "N/A"}`
    ),
    "",
    "## 3. Contact & Official Channels",
    `- Website: ${siteUrl}`,
    `- Email: ${businessRegistration.email}`,
    `- WhatsApp & Phone: ${businessRegistration.whatsappNumber} (${businessRegistration.whatsappHref})`,
    `- Book a Free 15-Min Tech Call: ${siteUrl}/book-call`,
    `- Custom Package Builder: ${siteUrl}/pricing#custom-builder`,
    `- Website Cost Calculator: ${siteUrl}/tools/website-cost-calculator`,
    `- Instagram: https://www.instagram.com/m4y.agency/`,
    `- Careers: ${siteUrl}/careers`,
    "",
    `## 4. Complete Service Catalog (${services.length} Services)`,
    ...services.map(
      (s, i) =>
        `### ${i + 1}. ${s.name} (${siteUrl}/services/${s.slug})\n- Category: ${s.category} | Typical Timeline: ${s.timeline} | Model: ${s.priceStartsFrom}\n- Summary: ${s.fullDescription}\n- Tech Stack: ${s.techStack.join(", ")}\n- Key Deliverables: ${s.deliverables.join("; ")}`
    ),
    "",
    `## 5. Proven Case Studies (${caseStudies.length} Blueprints)`,
    ...caseStudies.map(
      (cs) =>
        `### ${cs.title} (${siteUrl}/case-studies/${cs.slug})\n- Client Type: ${cs.client} (${cs.industry}) | Timeline: ${cs.timeline} | Impact: ${cs.roi}\n- Challenge: ${cs.challenge}\n- Solution: ${cs.solution}\n- Measured Outcomes: ${cs.results.map((r) => `${r.metric}: ${r.before} -> ${r.after} (${r.improvement})`).join(" | ")}`
    ),
    "",
    `## 6. Frequently Asked Questions (${faqs.length} Direct Q&As)`,
    ...faqs.map((faq) => `### Q: ${faq.question}\nA: ${faq.answer}`),
    "",
    `## 7. Published Articles & 2027 Guides (${blogPosts.length} Total)`,
    ...blogPosts.map(
      (post) =>
        `- **${post.title}** (${post.date}, by ${post.author}) — ${siteUrl}/blog/${post.slug}\n  Summary: ${post.excerpt}`
    ),
    "",
    `## 8. Industry Landing Pages (${industryPages.length} Verticals)`,
    ...industryPages.map(
      (ind) =>
        `- **${ind.name}** (${siteUrl}/website-for/${ind.slug}): Built for ${ind.goal}. Solves: ${ind.pains.join("; ")}.`
    ),
    "",
    `## 9. Open Careers & Hiring Tracks (${careerRoles.length} Roles)`,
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
