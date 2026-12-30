import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CaseStudyList from "./CaseStudyList";
import { getPublishedCaseStudies } from "@/lib/public-data";
import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Case Studies & Engineering Blueprints | M4Y — Marketing For You",
  description:
    "Explore M4Y engineering case studies: WhatsApp AI agents, workflow automation, Next.js web platforms, mobile apps, and custom SaaS software.",
  alternates: {
    canonical: `${getSiteUrl()}/case-studies`,
  },
};

export default async function CaseStudiesPage() {
  const caseStudies = await getPublishedCaseStudies();
  const selectedCaseStudies = caseStudies.slice(0, 6);

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />
      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-5xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              CASE STUDIES · M4Y
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-5">
              Real systems.{" "}
              <span className="bg-white px-3 border-4 border-black inline-block mt-1">
                Measured results.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold text-black/85 max-w-2xl">
              How we replace slow manual work with custom software, Next.js websites, mobile apps, and autonomous AI agents.
            </p>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 bg-[#F4F4F5]">
          <div className="max-w-7xl mx-auto">
            <CaseStudyList caseStudies={selectedCaseStudies} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
