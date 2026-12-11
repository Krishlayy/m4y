import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { services } from "@/data/services";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "12 Technology Services & Custom Packages — AI, Web, Apps & Meta Ads",
  description:
    "Explore M4Y (Marketing For You) technology services: AI Automations, AI Agents, Website Development (free 48-hour prototype), iOS & Android Apps, Custom SaaS, Cloud APIs, E-Commerce, UI/UX, Technical SEO/GEO, BI Dashboards, Meta Ads & Post Designs.",
  keywords: [
    "AI automation agency India",
    "custom AI agents build",
    "website development beyond AI builders",
    "get website for free prototype",
    "how to make website with AI",
    "mobile app development iOS Android",
    "custom SaaS development",
    "technical SEO and GEO",
    "Meta ads and post design",
  ],
  openGraph: {
    title: "12 Technology Services & Custom Packages | M4Y",
    description:
      "AI automations, AI agents, Next.js websites (free 48H preview), mobile apps, SaaS, cloud APIs, SEO/GEO & Meta creatives.",
    url: `${getSiteUrl()}/services`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
  },
  alternates: {
    canonical: `${getSiteUrl()}/services`,
  },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
    ]),
    buildItemListJsonLd({
      name: "M4Y Technology & Creative Services",
      items: services.map((s) => ({
        name: s.name,
        url: `/services/${s.slug}`,
        description: s.shortDescription,
      })),
    }),
  ];

  return (
    <>
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      ))}
      {children}
    </>
  );
}
