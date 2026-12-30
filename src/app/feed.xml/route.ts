import { NextResponse } from "next/server";
import { blogPosts } from "@/data/blog";
import { getSiteUrl } from "@/lib/site-url";

function escapeXml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const siteUrl = getSiteUrl();

  const solutionGuides = [
    {
      title: "Get Website for Free? Free 48-Hour Custom Prototype vs Free Builders",
      link: `${siteUrl}/solutions/free-website-prototype`,
      description:
        "Learn why generic free website builders hurt Google SEO and how M4Y ships a free 48-hour interactive prototype before production Next.js engineering.",
      category: "Web Engineering",
      pubDate: new Date("2026-12-01").toUTCString(),
    },
    {
      title: "How to Make a Website with AI vs Production Next.js Engineering",
      link: `${siteUrl}/solutions/ai-website-builder`,
      description:
        "Guide to combining AI speed with custom Next.js, TypeScript, WhatsApp API automation, and Schema.org Technical SEO / GEO.",
      category: "AI & Web Dev",
      pubDate: new Date("2026-12-01").toUTCString(),
    },
    {
      title: "Free Websites vs Cheap Templates vs Free 48H Custom Prototypes",
      link: `${siteUrl}/solutions/affordable-website-design`,
      description:
        "Pay only for the modules you pick via M4Y's Custom Package Builder instead of bloated retainers or broken cheap templates.",
      category: "Web Engineering",
      pubDate: new Date("2026-12-10").toUTCString(),
    },
    {
      title: "Pure Software, Web & AI Studio vs Marketing Agencies",
      link: `${siteUrl}/solutions/best-tech-and-marketing-agency`,
      description:
        "Why founders choose M4Y's pure technology & engineering focus—custom software, websites, mobile apps, and AI agents—over bloated marketing retainers.",
      category: "Global Strategy",
      pubDate: new Date("2026-12-11").toUTCString(),
    },
  ];

  const allItems = [
    ...solutionGuides,
    ...blogPosts.map((post) => ({
      title: post.title,
      link: `${siteUrl}/blog/${post.slug}`,
      description: post.excerpt,
      category: post.category,
      pubDate: new Date(post.date).toUTCString(),
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>M4Y — Marketing For You | Software, Web &amp; AI Engineering Insights</title>
    <link>${siteUrl}</link>
    <description>Guides and architectures for custom software &amp; SaaS engineering, AI agents, automations, Next.js website development, iOS/Android mobile apps, and Technical SEO &amp; GEO.</description>
    <language>en-in</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
    ${allItems
      .map(
        (item) => `<item>
      <title>${escapeXml(item.title)}</title>
      <link>${item.link}</link>
      <guid isPermaLink="true">${item.link}</guid>
      <description>${escapeXml(item.description)}</description>
      <category>${escapeXml(item.category)}</category>
      <pubDate>${item.pubDate}</pubDate>
    </item>`
      )
      .join("\n    ")}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
