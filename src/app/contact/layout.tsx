import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Contact M4Y (Marketing For You) — Kishalay, Ayushman & Bhairav K Sharma",
  description:
    "Contact Kishalay Sharma, Ayushman Singh & Bhairav K Sharma at M4Y (m4y.world) for AI automations, AI agents, website & app development, custom SaaS, or Meta Ads & post designs.",
  openGraph: {
    title: "Contact Us | M4Y — Marketing For You",
    description:
      "Talk directly with Kishalay Sharma, Ayushman Singh & Bhairav K Sharma for AI, Web, App, and Meta creative builds.",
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
