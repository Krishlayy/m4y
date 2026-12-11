import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "About M4Y (Marketing For You) — Kishalay, Ayushman & Bhairav K Sharma",
  description:
    "Meet Kishalay Sharma, Ayushman Singh & Bhairav K Sharma—the co-founders engineering AI automations, custom AI agents, Next.js websites, mobile apps, SaaS, plus Meta Ads & post designs at M4Y.",
  openGraph: {
    title: "About Us | M4Y — Marketing For You",
    description:
      "Meet Kishalay Sharma, Ayushman Singh & Bhairav K Sharma—building AI automations, AI agents, websites, and mobile apps.",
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
