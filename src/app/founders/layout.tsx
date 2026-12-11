import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Meet the 3 Founders — Kishalay, Ayushman & Bhairav K Sharma | M4Y",
  description:
    "Kishalay Sharma, Ayushman Singh & Bhairav K Sharma—the three co-founders of M4Y (Marketing For You), building AI agents, workflow automations, websites, mobile apps, and Meta creatives.",
  openGraph: {
    title: "Meet the Founders | M4Y — Marketing For You",
    description:
      "Kishalay Sharma, Ayushman Singh & Bhairav K Sharma—the engineering founders behind M4Y.",
    url: `${getSiteUrl()}/founders`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y Logo" }],
  },
  alternates: {
    canonical: `${getSiteUrl()}/founders`,
  },
};

export default function FoundersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
