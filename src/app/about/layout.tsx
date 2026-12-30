import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "About M4Y (Marketing For You) — Pure Software, Web & AI Engineering Studio",
  description:
    "M4Y (Marketing For You, m4y.world) kept its founding brand name while focusing 100% on technology: building custom websites, SaaS software products, mobile apps, and AI agents.",
  openGraph: {
    title: "About M4Y | Software, Websites & AI Agents",
    description:
      "Pure technology & software engineering studio building custom software products, Next.js websites (free 48H prototype), mobile apps, and AI agents.",
    url: `${getSiteUrl()}/about`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y Logo" }],
  },
  alternates: {
    canonical: `${getSiteUrl()}/about`,
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
