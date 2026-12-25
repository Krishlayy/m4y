"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, MessageCircle, ShieldCheck, Star } from "lucide-react";
import { businessRegistration } from "@/data/business";
import { submitContactInquiry } from "@/lib/public-actions";
import { useEffect, useState } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [whatsappUrl, setWhatsappUrl] = useState("https://wa.me/919258735381");

  useEffect(() => {
    if (status !== "success" || !whatsappUrl) return;
    const timer = setTimeout(() => {
      window.location.assign(whatsappUrl);
    }, 900);
    return () => clearTimeout(timer);
  }, [status, whatsappUrl]);

  const handleSubmit = async (formData: FormData) => {
    setStatus("loading");
    const result = await submitContactInquiry(formData);
    if (result.success) {
      if (result.whatsappUrl) setWhatsappUrl(result.whatsappUrl);
      setStatus("success");
    } else {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              CONTACT M4Y STUDIO
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-4">
              Talk directly with us.
            </h1>
            <p className="text-lg sm:text-xl font-bold text-black/85">
              Direct access to Kishalay, Ayushman &amp; Bhairav K Sharma for AI, web, app, and Meta creative builds.
            </p>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 bg-[#F4F4F5]">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <a
                href="mailto:support.m4y@gmail.com"
                className="bg-white border-4 border-black p-7 shadow-[6px_6px_0_#000] hover:bg-[#FFD700] transition-colors"
              >
                <Mail className="w-6 h-6 text-[#FF3B00] mb-3" />
                <p className="font-black text-xs uppercase text-black/50 mb-1">Email</p>
                <p className="font-black text-base text-black break-all">support.m4y@gmail.com</p>
              </a>
              <a
                href="https://wa.me/919258735381"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white border-4 border-black p-7 shadow-[6px_6px_0_#000] hover:bg-[#25D366] transition-colors"
              >
                <MessageCircle className="w-6 h-6 text-black mb-3" />
                <p className="font-black text-xs uppercase text-black/50 mb-1">WhatsApp</p>
                <p className="font-black text-base text-black">+91 92587 35381</p>
              </a>
              <Link
                href="/book-call"
                className="bg-black text-white border-4 border-black p-7 shadow-[6px_6px_0_#FF3B00] hover:bg-[#FF3B00] transition-colors"
              >
                <ArrowRight className="w-6 h-6 text-[#FFD700] mb-3" />
                <p className="font-black text-xs uppercase text-white/60 mb-1">15-Min Tech Call</p>
                <p className="font-black text-base text-white">Book Free Slot →</p>
              </Link>
            </div>

            <div className="mb-10 bg-black text-white border-4 border-black p-6 shadow-[6px_6px_0_#FFD700] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FFD700] text-black font-black text-xs uppercase tracking-wider border-2 border-white">
                  <ShieldCheck className="w-4 h-4 text-[#FF3B00]" />
                  MSME · {businessRegistration.udyamNumber}
                </span>
                <p className="font-bold text-sm text-white/85">
                  Govt. of India Udyam Registered Enterprise · Worked with us?
                </p>
              </div>
              {businessRegistration.googleReviewUrl && (
                <a
                  href={businessRegistration.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-black font-black text-xs sm:text-sm uppercase tracking-wider border-2 border-[#FFD700] hover:bg-[#FFD700] transition-colors shrink-0"
                >
                  <Star className="w-4 h-4 text-[#FF3B00] fill-[#FF3B00]" />
                  <span>Review Us on Google ↗</span>
                </a>
              )}
            </div>

            <div className="bg-white border-4 border-black p-8 sm:p-12 shadow-[12px_12px_0_#000]">
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-8">
                Drop a Project Message
              </h2>

              {status === "success" ? (
                <div className="bg-[#25D366] text-black p-8 border-4 border-black text-center">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3" />
                  <h3 className="text-2xl font-black uppercase mb-2">
                    Sent! Redirecting to WhatsApp...
                  </h3>
                  <p className="font-bold text-base mb-6">
                    Your inquiry was emailed cleanly. Opening WhatsApp now with your message pre-filled...
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-sm"
                  >
                    Open WhatsApp Now
                  </a>
                </div>
              ) : (
                <form action={handleSubmit} className="space-y-6">
                  <input
                    type="text"
                    name="website_hp"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden pointer-events-none opacity-0 absolute -z-10"
                  />

                  <div>
                    <label htmlFor="name" className="block text-sm font-black uppercase tracking-wider mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      required
                      disabled={status === "loading"}
                      placeholder="YOUR NAME"
                      className="w-full border-4 border-black p-4 text-base font-bold bg-[#F4F4F5] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="email" className="block text-sm font-black uppercase tracking-wider mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        id="email"
                        required
                        disabled={status === "loading"}
                        placeholder="you@company.com"
                        className="w-full border-4 border-black p-4 text-base font-bold bg-[#F4F4F5] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-sm font-black uppercase tracking-wider mb-2">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        id="phone"
                        disabled={status === "loading"}
                        placeholder="+91 98765 43210"
                        className="w-full border-4 border-black p-4 text-base font-bold bg-[#F4F4F5] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-black uppercase tracking-wider mb-2">
                      Project Details
                    </label>
                    <textarea
                      name="message"
                      id="message"
                      rows={4}
                      required
                      disabled={status === "loading"}
                      placeholder="Tell us what you want to build (AI agent, automation, website, app, or Meta ads/designs)..."
                      className="w-full border-4 border-black p-4 text-base font-bold bg-[#F4F4F5] focus:bg-white resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="w-full bg-[#FF3B00] text-white text-xl font-black uppercase p-5 border-4 border-black shadow-[6px_6px_0_#000] hover:bg-black hover:text-[#FFD700] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {status === "loading" ? "Sending..." : "Send Message →"}
                  </button>

                  {status === "error" && (
                    <p className="text-[#FF3B00] font-bold text-center">
                      Couldn&apos;t send right now — please tap WhatsApp above.
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
