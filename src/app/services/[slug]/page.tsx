import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/lib/public-data";
import { services as staticServices } from "@/data/services";
import { getSiteUrl } from "@/lib/site-url";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo-schema";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleDot, PackagePlus } from "lucide-react";

export const revalidate = 60;

export function generateStaticParams() {
  return staticServices.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };

  const siteUrl = getSiteUrl();
  const title = `${service.name} | M4Y — Marketing For You`;
  return {
    title,
    description: service.shortDescription,
    alternates: {
      canonical: `${siteUrl}/services/${slug}`,
    },
    openGraph: {
      title,
      description: service.shortDescription,
      url: `${siteUrl}/services/${slug}`,
      images: [{ url: "/logo.png", width: 800, height: 600, alt: service.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: service.shortDescription,
      images: ["/logo.png"],
    },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service || !service.isActive) notFound();

  const deliverables = (service.deliverables as string[]) || [];
  const benefits = (service.benefits as string[]) || [];
  const process = (service.process as { step: string; desc: string }[]) || [];
  const faqs = (service.faq as { q: string; a: string }[]) || [];

  const schemas: Record<string, unknown>[] = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
      { name: service.name, path: `/services/${slug}` },
    ]),
    buildServiceJsonLd({
      name: service.name,
      description: service.fullDescription || service.shortDescription,
      path: `/services/${slug}`,
      serviceType: service.category || service.name,
    }),
  ];
  if (faqs.length > 0) {
    schemas.push(buildFaqJsonLd(faqs));
  }

  return (
    <>
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      ))}
      <Navbar />
      <main className="min-h-screen bg-[#F4F4F5] pt-16 pb-24 border-b-4 border-black text-black">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 font-black uppercase tracking-widest text-sm hover:text-[#FF3B00] mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            All 12 Services
          </Link>

          <div className="mb-14 bg-white border-4 border-black p-8 sm:p-12 shadow-[8px_8px_0_#000]">
            {service.category && (
              <div className="inline-block px-3 py-1 bg-[#FFD700] text-black border-2 border-black text-xs font-black uppercase tracking-widest mb-4">
                {service.category}
              </div>
            )}
            <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter mb-6 leading-[0.95]">
              {service.name}
            </h1>
            <p className="text-lg sm:text-xl font-bold text-black/80 max-w-3xl leading-relaxed">
              {service.fullDescription || service.shortDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-10">
              {deliverables.length > 0 && (
                <section className="modern-card bg-white p-8 sm:p-10">
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight border-b-4 border-black pb-4 mb-6">
                    Deliverables
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {deliverables.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 p-4 bg-[#F4F4F5] border-2 border-black">
                        <CheckCircle2 className="w-5 h-5 text-[#FF3B00] shrink-0 mt-0.5" />
                        <span className="font-bold text-base text-black">{item}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {process.length > 0 && (
                <section className="modern-card bg-white p-8 sm:p-10">
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight border-b-4 border-black pb-4 mb-6">
                    How We Build It
                  </h2>
                  <div className="space-y-4">
                    {process.map((p, i) => (
                      <div key={i} className="border-4 border-black bg-[#FFD700]/25 p-6">
                        <h3 className="font-black uppercase text-xl mb-2 text-black">{p.step}</h3>
                        <p className="font-bold text-black/80 text-base">{p.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {benefits.length > 0 && (
                <section className="modern-card bg-white p-8 sm:p-10">
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight border-b-4 border-black pb-4 mb-6">
                    Why M4Y
                  </h2>
                  <div className="space-y-3">
                    {benefits.map((b, i) => (
                      <div key={i} className="flex items-start gap-3 font-bold text-base">
                        <CheckCircle2 className="w-5 h-5 text-[#FF3B00] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {faqs.length > 0 && (
                <section className="modern-card bg-white p-8 sm:p-10">
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight border-b-4 border-black pb-4 mb-6">
                    FAQs
                  </h2>
                  <div className="space-y-4">
                    {faqs.map((faq, i) => (
                      <div key={i} className="border-4 border-black bg-[#F4F4F5] p-6">
                        <h4 className="font-black text-lg mb-2 flex items-start gap-2.5">
                          <CircleDot className="w-5 h-5 text-[#FF3B00] shrink-0 mt-0.5" />
                          {faq.q}
                        </h4>
                        <p className="font-bold text-black/75 pl-7">{faq.a}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <div className="lg:col-span-4">
              <div className="sticky top-28 bg-black text-white border-4 border-black shadow-[8px_8px_0_#FF3B00] p-8">
                <h3 className="text-2xl font-black uppercase mb-3 border-b-2 border-white/20 pb-4">
                  Build Custom Package
                </h3>
                <p className="font-bold text-sm text-white/75 mb-6">
                  Select {service.name} alone or combine it with AI agents, websites, mobile apps, or custom software builds.
                </p>

                <Link
                  href={`/pricing?selected=${encodeURIComponent(service.name)}#custom-builder`}
                  className="btn-accent w-full justify-center text-base mb-3"
                >
                  <PackagePlus className="w-5 h-5 mr-2" />
                  Add to Package
                </Link>
                <Link href="/book-call" className="btn-outline w-full justify-center text-base mb-3">
                  Book Free Tech Call
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
                <a
                  href="https://wa.me/919258735381"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center font-black text-xs uppercase tracking-widest text-[#25D366] hover:underline pt-2"
                >
                  Or Chat on WhatsApp ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
