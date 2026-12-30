import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { faqs } from "@/data/faqs";

export const metadata: Metadata = {
  title: "FAQ — Free Website Prototype, AI Website Builders, AI Agents & Apps | M4Y",
  description:
    "Answers on getting a free 48-hour website prototype vs free website builders, making a website with AI vs Next.js engineering, custom AI agents, mobile apps, GEO SEO, and custom packages.",
  openGraph: {
    title: "Frequently Asked Questions | M4Y — Software, Web & AI Studio",
    description:
      "Clear answers on custom websites, SaaS software products, AI agents, mobile apps, and Technical SEO / GEO.",
    url: `${getSiteUrl()}/faq`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y Logo" }],
  },
  alternates: {
    canonical: `${getSiteUrl()}/faq`,
  },
};

export default function FAQLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
