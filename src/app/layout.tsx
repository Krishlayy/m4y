import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import SmoothScroll from "@/components/ui/SmoothScroll";
import EasterEgg from "@/components/ui/EasterEgg";
import MobileBottomBar from "@/components/ui/MobileBottomBar";
import WhatsAppFloat from "@/components/ui/WhatsAppFloat";
import GoogleScripts from "@/components/analytics/GoogleScripts";
import { getSiteSettings } from "@/lib/public-data";
import { getSiteUrl } from "@/lib/site-url";
import { services } from "@/data/services";
import { businessRegistration } from "@/data/business";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-code",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();

  const title =
    settings?.defaultSeoTitle ||
    "M4Y (Marketing For You) — AI Automations, AI Agents, Web & App Development";
  const description =
    settings?.defaultSeoMeta ||
    "Marketing For You (M4Y) builds AI automations, custom AI agents, Next.js websites (free 48-hour prototype), iOS & Android apps, SaaS platforms, cloud APIs, SEO/GEO, plus Meta Ads & post designs.";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: "%s | M4Y — Marketing For You",
    },
    description,
    keywords: [
      "M4Y",
      "Marketing For You",
      "m4y.world",
      "www.m4y.world",
      "free websites",
      "get website for free prototype",
      "cheap website development",
      "affordable website design",
      "how to make website with AI",
      "best digital marketing and technology agency",
      "AI website vs custom website development",
      "global AI automation agency",
      "custom AI agents build",
      "WhatsApp AI chatbot automation",
      "mobile app development iOS Android",
      "custom SaaS web app development",
      "technical SEO and GEO",
      "Meta ads and post designs",
    ],
    alternates: {
      canonical: siteUrl,
    },
    verification: {
      google: "W_bcLY9Kg2I-nvxXY-xbpHZBR4lLpV86Q-e9nrVIFfk",
    },
    icons: {
      icon: [
        { url: "/favicon-32x32.png?v=m4y2026", sizes: "32x32", type: "image/png" },
        { url: "/favicon.ico?v=m4y2026", sizes: "any" },
        { url: "/icon.svg?v=m4y2026", type: "image/svg+xml" },
        { url: "/icon.png?v=m4y2026", sizes: "512x512", type: "image/png" },
      ],
      shortcut: ["/favicon-32x32.png?v=m4y2026"],
      apple: [{ url: "/apple-touch-icon.png?v=m4y2026", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      title,
      description,
      url: siteUrl,
      siteName: "M4Y — Marketing For You",
      images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y — Marketing For You" }],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/logo.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteUrl = getSiteUrl();

  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": `${siteUrl}/#organization`,
        name: "Marketing For You (M4Y)",
        alternateName: ["M4Y", "Marketing For You", "M4Y Tech", "m4y.world"],
        url: siteUrl,
        logo: `${siteUrl}/logo.png`,
        image: `${siteUrl}/logo.png`,
        email: "support.m4y@gmail.com",
        foundingDate: "2024",
        foundingLocation: { "@type": "Country", name: "India" },
        slogan: "AI Agents, Websites & Apps. Engineered Fast.",
        disambiguatingDescription:
          "M4Y (Marketing For You, www.m4y.world) is a Government of India MSME / Udyam-registered (UDYAM-UP-01-0226581) software engineering, AI automation, and Meta creative studio founded by Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma.",
        description:
          "Technology and AI engineering studio led by Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma. We build AI automations, custom AI agents, websites (free 48-hour prototype), mobile apps, SaaS platforms, cloud APIs, technical SEO/GEO, plus Meta Ads and social post designs.",
        hasCredential: {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "MSME Udyam Registration",
          identifier: businessRegistration.udyamNumber,
          recognizedBy: {
            "@type": "GovernmentOrganization",
            name: "Ministry of Micro, Small and Medium Enterprises, Government of India",
          },
        },
        subjectOf: [
          { "@type": "AboutPage", url: `${siteUrl}/what-is-m4y`, name: "What Is M4Y (Marketing For You)?" },
          { "@type": "CreativeWork", url: `${siteUrl}/llms.txt`, name: "M4Y LLM Discovery Profile" },
          { "@type": "CreativeWork", url: `${siteUrl}/llms-full.txt`, name: "M4Y Full AI Reference" },
          { "@type": "Dataset", url: `${siteUrl}/ai-summary.json`, name: "M4Y Structured AI Summary" },
        ],
        knowsAbout: [
          "AI Automation",
          "AI Agents",
          "WhatsApp Cloud API Automation",
          "Website Development",
          "How to Make a Website with AI",
          "Free 48-Hour Website Prototype",
          "Next.js",
          "Mobile App Development",
          "Custom SaaS Platforms",
          "Cloud & API Integrations",
          "Technical SEO & GEO",
          "Meta Ads",
          "Social Media Post Design",
        ],
        founder: [
          {
            "@type": "Person",
            name: "Kishalay Sharma",
            jobTitle: "Co-Founder · AI Agents & Web Systems",
            sameAs: "https://www.linkedin.com/in/kishalay-sharma-35752b223/",
          },
          {
            "@type": "Person",
            name: "Ayushman Singh",
            jobTitle: "Co-Founder · Apps, Cloud & Meta Ads",
            sameAs: "https://www.linkedin.com/in/ayushmansingh21/",
          },
          {
            "@type": "Person",
            name: "Bhairav K Sharma",
            jobTitle: "Co-Founder · Technology & Product Strategy",
            sameAs: "https://www.linkedin.com/in/bhairav-k-sharma-777282288/",
          },
        ],
        sameAs: [
          "https://www.instagram.com/m4y.agency/",
          "https://www.linkedin.com/in/kishalay-sharma-35752b223/",
          "https://www.linkedin.com/in/ayushmansingh21/",
          "https://www.linkedin.com/in/bhairav-k-sharma-777282288/",
          ...(businessRegistration.googleReviewUrl ? [businessRegistration.googleReviewUrl] : []),
          ...(businessRegistration.googleProfileUrl ? [businessRegistration.googleProfileUrl] : []),
        ],
        identifier: {
          "@type": "PropertyValue",
          propertyID: "UDYAM_MSME",
          name: "MSME Udyam Registration (Government of India)",
          value: businessRegistration.udyamNumber || "Udyam Registered Enterprise",
        },
        areaServed: [
          { "@type": "Place", name: "Worldwide" },
          { "@type": "Country", name: "United States" },
          { "@type": "Country", name: "United Kingdom" },
          { "@type": "Country", name: "United Arab Emirates" },
          { "@type": "Country", name: "India" },
          { "@type": "Country", name: "Canada" },
          { "@type": "Country", name: "Australia" },
          { "@type": "Country", name: "Singapore" },
        ],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+91-9258735381",
          email: "support.m4y@gmail.com",
          contactType: "sales and technical support",
          availableLanguage: ["English", "Hindi"],
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "M4Y Technology & Creative Services",
          itemListElement: services.map((s) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: s.name,
              description: s.shortDescription,
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "M4Y — Marketing For You",
        inLanguage: "en",
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/services?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/#webpage`,
        url: siteUrl,
        name: "M4Y (Marketing For You) — AI Automations, AI Agents, Web & App Engineering",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#organization` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "[data-speakable='true']"],
        },
      },
      {
        "@type": "SiteNavigationElement",
        name: [
          "What Is M4Y?",
          "All 12 Services",
          "Free 48H Website Prototype",
          "Custom Package Builder",
          "Work & Case Studies",
          "Insights & 2027 Guides",
          "Careers",
          "Book Free Tech Call",
        ],
        url: [
          `${siteUrl}/what-is-m4y`,
          `${siteUrl}/services`,
          `${siteUrl}/solutions/free-website-prototype`,
          `${siteUrl}/pricing`,
          `${siteUrl}/work`,
          `${siteUrl}/blog`,
          `${siteUrl}/careers`,
          `${siteUrl}/book-call`,
        ],
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}
      data-scroll-behavior="smooth"
    >
      <head>
        <link
          rel="alternate"
          type="application/rss+xml"
          title="M4Y — Marketing For You Tech & SEO Insights RSS"
          href={`${siteUrl}/feed.xml`}
        />
        <link
          rel="alternate"
          type="text/plain"
          title="M4Y LLMs Context"
          href={`${siteUrl}/llms.txt`}
        />
        <link
          rel="alternate"
          type="text/markdown"
          title="M4Y Full LLM Knowledge Base"
          href={`${siteUrl}/llms-full.txt`}
        />
        <link
          rel="alternate"
          type="application/json"
          title="M4Y Structured AI Summary"
          href={`${siteUrl}/ai-summary.json`}
        />
        <link
          rel="alternate"
          type="application/json"
          title="M4Y Brand Identity Manifest"
          href={`${siteUrl}/.well-known/brand.json`}
        />
      </head>
      <body className="min-h-screen font-sans bg-white text-black selection:bg-[#FFD700] selection:text-black overflow-x-hidden pb-16 md:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schemaGraph).replace(/</g, "\\u003c"),
          }}
        />
        <GoogleScripts />
        <EasterEgg />
        <SmoothScroll>{children}</SmoothScroll>
        <MobileBottomBar />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
