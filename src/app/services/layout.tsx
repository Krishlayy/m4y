import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { services } from "@/data/services";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "10 Software, Web & AI Engineering Services | M4Y",
  description:
    "Explore M4Y (Marketing For You) technology services: Custom Software & SaaS, AI Automations, AI Agents, Next.js Websites (free 48-hour prototype), iOS & Android Apps, Cloud APIs, E-Commerce, UI/UX, Technical SEO/GEO & BI Dashboards.",
  keywords: [
    "custom software development",
    "AI automation studio India",
    "custom AI agents build",
    "website development beyond AI builders",
    "get website for free prototype",
    "how to make website with AI",
    "mobile app development iOS Android",
    "custom SaaS development",
    "technical SEO and GEO",
  ],
  openGraph: {
    title: "10 Software, Web & AI Services | M4Y",
    description:
      "Custom software, AI automations, AI agents, Next.js websites (free 48H preview), mobile apps, cloud APIs & Technical SEO/GEO.",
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
      name: "M4Y Software, Web & AI Engineering Services",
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
