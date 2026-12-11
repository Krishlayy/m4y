import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BlogList from "./BlogList";
import { getPublishedBlogs } from "@/lib/public-data";
import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "SEO & Tech Insights — Free Website Prototype, AI Websites, Agents & Apps",
  description:
    "Guides from M4Y (Marketing For You) on getting a website for free vs a 48H Next.js prototype, how to make a website with AI vs custom engineering, AI agents, mobile apps, and GEO SEO.",
  alternates: {
    canonical: `${getSiteUrl()}/blog`,
  },
};

export default async function BlogPage() {
  const posts = await getPublishedBlogs();

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />
      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-5xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              TECH INSIGHTS · M4Y
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-5">
              Engineering{" "}
              <span className="bg-white px-3 border-4 border-black inline-block mt-1">
                Notes &amp; Guides.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold text-black/85 max-w-2xl">
              Practical playbooks on AI agents, workflow automation, Next.js web engineering, mobile apps, and AI search visibility.
            </p>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 bg-[#F4F4F5]">
          <div className="max-w-7xl mx-auto">
            <BlogList posts={posts} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
