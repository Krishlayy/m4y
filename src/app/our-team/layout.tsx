import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Our Team — Engineering & AI Builders | M4Y",
  description:
    "Meet the engineering team at M4Y (Marketing For You) building custom software products, Next.js websites, mobile apps, and AI agents.",
  openGraph: {
    title: "Our Team | M4Y — Marketing For You",
    description:
      "The engineering builders behind M4Y's custom software products, websites, mobile apps, and AI agents.",
    url: `${getSiteUrl()}/our-team`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y Logo" }],
  },
  alternates: {
    canonical: `${getSiteUrl()}/our-team`,
  },
};

export default function OurTeamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
