import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "Website & Mobile App Development — Next.js, 3D WebGL & Apps | M4Y",
  description:
    "Custom Next.js websites, interactive Three.js 3D web experiences, and cross-platform iOS & Android mobile apps engineered for speed, Google SEO, and AI search (GEO).",
  keywords: [
    "website development India",
    "Next.js development studio",
    "Three.js 3D website",
    "mobile app development India",
    "React Native app development",
    "SEO and GEO website",
  ],
  openGraph: {
    title: "Website & Mobile App Development | M4Y",
    description:
      "Fast Next.js websites, interactive 3D web platforms, and cross-platform iOS & Android mobile apps.",
    url: `${getSiteUrl()}/solutions/website`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y Web & App Development" }],
  },
  alternates: {
    canonical: `${getSiteUrl()}/solutions/website`,
  },
};

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/services" },
      { name: "Web & Mobile App Development", path: "/solutions/website" },
    ]),
    buildServiceJsonLd({
      name: "Next.js Websites, SaaS & Mobile App Development",
      description:
        "High-speed Next.js web platforms, custom SaaS portals, Three.js interactive web experiences, and iOS/Android mobile apps built for Google SEO and AI search (GEO).",
      path: "/solutions/website",
      serviceType: "Website & App Development",
    }),
  ];

  return (
    <>
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(s).replace(/</g, "\\u003c"),
          }}
        />
      ))}
      {children}
    </>
  );
}
