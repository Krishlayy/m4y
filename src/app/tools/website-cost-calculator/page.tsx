import { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WebsiteCostCalculator from "@/components/tools/WebsiteCostCalculator";
import { getSiteUrl } from "@/lib/site-url";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo-schema";

const path = "/tools/website-cost-calculator";

export const metadata: Metadata = {
  title: "Free Website & Software Cost Calculator (India, 2027)",
  description:
    "Estimate how much a custom website or software build costs in India in 2027. Pick a site type and features to see a typical market price range, free with no sign-up.",
  alternates: { canonical: `${getSiteUrl()}${path}` },
  openGraph: {
    title: "Free Website Cost Calculator (India, 2027) | M4Y",
    description: "Pick a site type and features to see a typical 2027 price range instantly.",
    url: `${getSiteUrl()}${path}`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
  },
};

const faqs = [
  {
    q: "How accurate is this website cost calculator?",
    a: "It shows typical market ranges in India for planning. Final prices depend on design depth, integrations and content, so treat it as a starting point.",
  },
  {
    q: "Is the calculator free?",
    a: "Yes. There is no sign-up and no data is collected.",
  },
];

export default function WebsiteCostCalculatorPage() {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Website Cost Calculator", path },
    ]),
    buildFaqJsonLd(faqs),
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "M4Y Website Cost Calculator",
      url: `${getSiteUrl()}${path}`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
  ];

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s).replace(/</g, "\\u003c") }}
        />
      ))}
      <Navbar />
      <main className="flex-grow px-5 sm:px-8 py-16 sm:py-24">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-4">
            Website Cost Calculator
          </h1>
          <p className="font-bold text-black/75 mb-10">
            How much does a website cost in India? Choose what you need and see a typical range. Read the full
            breakdown in our{" "}
            <Link href="/blog/how-much-does-a-website-cost-in-india" className="underline text-[#0044FF]">
              website cost guide
            </Link>
            .
          </p>
          <WebsiteCostCalculator />
        </div>
      </main>
      <Footer />
    </div>
  );
}
