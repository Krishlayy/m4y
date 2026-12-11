import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Phone, Mail, CheckCircle2 } from "lucide-react";
import BookCallForm from "./BookCallForm";
import { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Book a Free Tech Call — Free 48H Prototype & Custom Package | M4Y",
  description:
    "15-minute technical call with Kishalay, Ayushman & Bhairav for AI automations, AI agents, free 48-hour website prototype, mobile apps, or Meta Ads & post designs.",
  alternates: {
    canonical: `${getSiteUrl()}/book-call`,
  },
};

const inclusions = [
  "Clear technical review of your website, workflows, or app idea",
  "Free 48-hour interactive prototype plan for new website or AI builds",
  "Custom package scope tailored strictly to the services you choose",
  "100% source code, repo, domain & ad account ownership",
];

export default function BookCallPage() {
  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="border-b-4 border-black pt-16 pb-16 sm:pt-24 sm:pb-20 px-5 sm:px-8 bg-[#FFD700]">
          <div className="max-w-5xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              FREE · NO OBLIGATION · 15 MINUTES
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-5">
              Book your free{" "}
              <span className="bg-white px-3 border-4 border-black inline-block mt-1">
                tech call.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold max-w-2xl text-black/85">
              Speak directly with Kishalay, Ayushman &amp; Bhairav about your AI automation, AI agent, website, mobile app, or Meta creative needs.
            </p>
          </div>
        </section>

        <section className="py-20 px-5 sm:px-8 bg-[#F4F4F5]">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 bg-white border-4 border-black p-8 shadow-[8px_8px_0_#000]">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-6 border-b-4 border-black pb-3">
                What&apos;s included, free
              </h2>
              <ul className="space-y-4">
                {inclusions.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#FF3B00] mt-0.5 shrink-0" />
                    <p className="text-base font-bold text-black/85">{item}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-10 border-t-4 border-black pt-6 space-y-4">
                <p className="font-black text-xs uppercase tracking-widest text-black/50">
                  Prefer direct contact?
                </p>
                <a
                  href="mailto:support.m4y@gmail.com"
                  className="flex items-center gap-3 text-base font-black text-black hover:text-[#FF3B00] transition-colors"
                >
                  <Mail className="w-5 h-5 text-[#FF3B00]" />
                  support.m4y@gmail.com
                </a>
                <a
                  href="https://wa.me/919258735381"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-base font-black text-black hover:text-[#25D366] transition-colors"
                >
                  <Phone className="w-5 h-5 text-[#25D366]" />
                  +91 92587 35381
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <BookCallForm />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
