import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogBySlug } from "@/lib/public-data";
import { blogPosts } from "@/data/blog";
import { getSiteUrl } from "@/lib/site-url";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo-schema";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from "lucide-react";

export const revalidate = 60;

export function generateStaticParams() {
  return blogPosts.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) return { title: "Article Not Found" };

  const siteUrl = getSiteUrl();
  const title = `${blog.seoTitle || blog.title} | M4Y Tech Insights`;
  const description = blog.seoDescription || blog.excerpt || "";
  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/blog/${slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${siteUrl}/blog/${slug}`,
      publishedTime: blog.publishDate?.toISOString(),
      authors: blog.authorName ? [blog.authorName] : undefined,
      images: [{ url: "/logo.png", width: 800, height: 600, alt: blog.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/logo.png"],
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog || blog.status !== "PUBLISHED") notFound();

  const categories = (blog.categories as string[]) || [];
  const formattedDate = blog.publishDate
    ? new Date(blog.publishDate).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Recently";

  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Insights", path: "/blog" },
    { name: blog.title, path: `/blog/${slug}` },
  ]);

  const faqs = blogPosts.find((b) => b.slug === slug)?.faqs;
  const faqJsonLd = faqs?.length ? buildFaqJsonLd(faqs) : null;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: blog.title,
    description: blog.excerpt || "",
    mainEntityOfPage: `${siteUrl}/blog/${slug}`,
    author: {
      "@type": "Person",
      name: blog.authorName || "Kishalay Sharma",
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "M4Y — Marketing For You",
      url: siteUrl,
    },
    datePublished: blog.publishDate?.toISOString(),
    dateModified: blog.publishDate?.toISOString(),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
        <Navbar />

        <main className="flex-grow w-full">
          <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#F4F4F5]">
            <div className="max-w-4xl mx-auto">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest hover:text-[#FF3B00] mb-8"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Tech Insights
              </Link>

              <div className="flex flex-wrap gap-2 mb-5">
                {categories.map((c, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-[#FFD700] text-black border-2 border-black font-black text-xs uppercase tracking-wider"
                  >
                    {c}
                  </span>
                ))}
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter mb-6 leading-[0.95]">
                {blog.title}
              </h1>

              <div className="flex flex-wrap items-center gap-6 font-black text-xs uppercase tracking-widest text-black/65">
                {blog.authorName && (
                  <span className="inline-flex items-center gap-2">
                    <User className="w-4 h-4 text-[#FF3B00]" /> {blog.authorName}
                  </span>
                )}
                <span className="inline-flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> {formattedDate}
                </span>
                {blog.readingTime && (
                  <span className="inline-flex items-center gap-2 text-[#FF3B00]">
                    <Clock className="w-4 h-4" /> {blog.readingTime}
                  </span>
                )}
              </div>
            </div>
          </section>

          <section className="px-5 sm:px-8 py-16 bg-white">
            <div className="max-w-4xl mx-auto space-y-10">
              <article className="bg-white border-4 border-black p-8 sm:p-12 shadow-[8px_8px_0_#000] text-base sm:text-lg font-bold text-black/85 leading-relaxed">
                <div
                  className="space-y-5 [&>p]:leading-relaxed [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:sm:text-3xl [&_h2]:font-black [&_h2]:uppercase [&_h2]:tracking-tight [&_a]:text-[#0044FF] [&_a]:underline [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_li]:mb-2 [&_table]:w-full [&_table]:border-2 [&_table]:border-black [&_th]:border [&_th]:border-black [&_th]:p-2 [&_th]:text-left [&_td]:border [&_td]:border-black [&_td]:p-2 [&_code]:bg-[#F4F4F5] [&_code]:px-1"
                  dangerouslySetInnerHTML={{ __html: blog.content }}
                />
              </article>

              <div className="bg-[#FFD700] border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#000] flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black uppercase mb-1">
                    Want us to build this for you?
                  </h2>
                  <p className="font-bold text-black/80">
                    Book a free 15-minute technical call with Kishalay, Ayushman &amp; Bhairav K Sharma.
                  </p>
                </div>
                <Link href="/book-call" className="btn-primary shrink-0 text-base">
                  Book Free Tech Call
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
}
