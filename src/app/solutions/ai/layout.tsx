import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "AI Automations & Custom AI Agents Build | M4Y — Marketing For You",
  description:
    "Custom AI agents, RAG knowledge assistants, 24/7 WhatsApp & web support bots, and automated CRM/API workflows built by M4Y (Marketing For You).",
  keywords: [
    "AI automation agency India",
    "custom AI agents build",
    "WhatsApp AI chatbot",
    "RAG AI assistant",
    "workflow automation n8n Make",
    "M4Y AI engineering",
  ],
  openGraph: {
    title: "AI Automations & Custom AI Agents | M4Y",
    description:
      "Autonomous AI agents, RAG knowledge bots, and end-to-end WhatsApp/CRM workflow automations.",
    url: `${getSiteUrl()}/solutions/ai`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y AI Engineering" }],
  },
  alternates: {
    canonical: `${getSiteUrl()}/solutions/ai`,
  },
};

export default function AILayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/services" },
      { name: "AI Agents & Automations", path: "/solutions/ai" },
    ]),
    buildServiceJsonLd({
      name: "AI Agents & Workflow Automation Engineering",
      description:
        "Custom RAG AI agents, WhatsApp Cloud API automation bots, AI receptionists, and n8n/CRM pipelines built by M4Y.",
      path: "/solutions/ai",
      serviceType: "AI Engineering",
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
