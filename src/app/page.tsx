import dynamic from "next/dynamic";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import AnnouncementBar from "@/components/ui/AnnouncementBar";
import StatBar from "@/components/home/StatBar";
import EntityDefinitionSection from "@/components/home/EntityDefinitionSection";
import { faqs } from "@/data/faqs";
import { buildFaqJsonLd } from "@/lib/seo-schema";

const ServicesFunnel = dynamic(() => import("@/components/home/ServicesFunnel"));
const Approach = dynamic(() => import("@/components/home/Approach"));
const TechStack = dynamic(() => import("@/components/home/TechStack"));
const FoundersSection = dynamic(() => import("@/components/home/FoundersSection"));
const SeoFaqPreview = dynamic(() => import("@/components/home/SeoFaqPreview"));
const EmailCapture = dynamic(() => import("@/components/shared/EmailCapture"));

export default function Home() {
  const homeFaqSchema = buildFaqJsonLd(
    faqs.slice(0, 6).map((f) => ({ q: f.question, a: f.answer }))
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeFaqSchema).replace(/</g, "\\u003c"),
        }}
      />
      <AnnouncementBar />
      <Navbar />
      <main className="min-h-screen bg-white text-black overflow-hidden">
        {/* 01 — Hero */}
        <HeroSection />

        {/* 02 — Quick Trust Metrics */}
        <StatBar />

        {/* 03 — Big Technology & Creative Boxes */}
        <ServicesFunnel />

        {/* 04 — How We Build */}
        <Approach />

        {/* 05 — Core Tech Stack */}
        <TechStack />

        {/* 06 — Direct Founders */}
        <FoundersSection />

        {/* 06B — Canonical Entity Profile for Humans, Google & AI Assistants */}
        <EntityDefinitionSection />

        {/* 07 — Search & AI FAQ Preview */}
        <SeoFaqPreview />

        {/* 08 — Simple Free Tech Plan Box */}
        <EmailCapture />
      </main>
      <Footer />
    </>
  );
}
