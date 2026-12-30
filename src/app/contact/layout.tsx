import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Contact M4Y (Marketing For You) — Software, Websites & AI Agents",
  description:
    "Contact M4Y (m4y.world) engineering team for custom software & SaaS products, Next.js websites, mobile apps, AI agents, and workflow automations.",
  openGraph: {
    title: "Contact Us | M4Y — Pure Tech Engineering Studio",
    description:
      "Talk directly with M4Y's engineering team for AI agents, websites, custom software products & mobile apps.",
    url: `${getSiteUrl()}/contact`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y Logo" }],
  },
  alternates: {
    canonical: `${getSiteUrl()}/contact`,
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
