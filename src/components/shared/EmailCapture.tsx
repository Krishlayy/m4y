"use client";

import { motion } from "framer-motion";
import { submitEmailCapture } from "@/lib/public-actions";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, MessageCircle, PackagePlus } from "lucide-react";
import Link from "next/link";

export default function EmailCapture() {
  const [formStatus, setFormStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [whatsappUrl, setWhatsappUrl] = useState("https://wa.me/919258735381");

  useEffect(() => {
    if (formStatus !== "success" || !whatsappUrl) return;
    const timer = setTimeout(() => {
      window.location.assign(whatsappUrl);
    }, 900);
    return () => clearTimeout(timer);
  }, [formStatus, whatsappUrl]);

  const handleSubmit = async (formData: FormData) => {
    setFormStatus("loading");
    const result = await submitEmailCapture(formData);
    if (result.success) {
      if (result.whatsappUrl) setWhatsappUrl(result.whatsappUrl);
      setFormStatus("success");
    } else {
      setFormStatus("error");
    }
  };

  return (
    <section className="py-20 md:py-28 bg-[#FFD700] text-black px-5 sm:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="bg-white border-4 border-black shadow-[12px_12px_0_#000] p-8 sm:p-14 text-center"
        >
          <p className="font-black text-xs uppercase tracking-widest text-[#FF3B00] mb-3">
            05 · FREE 48-HOUR PROTOTYPE &amp; ROADMAP
          </p>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-4">
            Get a clear plan for your build.
          </h2>
          <p className="text-base sm:text-lg font-bold text-black/80 max-w-xl mx-auto mb-8">
            Drop your email and Kishalay, Ayushman &amp; Bhairav K Sharma will send a tailored architecture plan—or build your own custom package below.
          </p>

          {formStatus === "success" ? (
            <div className="inline-flex flex-col sm:flex-row items-center gap-3 bg-[#25D366] text-black border-4 border-black px-6 py-4 font-black uppercase text-sm sm:text-base shadow-[4px_4px_0_#000]">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <span>Received! Redirecting you to WhatsApp...</span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-black text-[#FFD700] border-2 border-black text-xs"
              >
                Open WhatsApp →
              </a>
            </div>
          ) : (
            <form
              action={handleSubmit}
              className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto"
            >
              <input
                type="email"
                name="email"
                required
                aria-label="Your email address"
                disabled={formStatus === "loading"}
                placeholder="YOU@COMPANY.COM"
                className="flex-1 border-4 border-black bg-[#F4F4F5] px-5 py-4 text-base font-bold text-black placeholder:text-black/45 focus:outline-none focus:bg-white disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={formStatus === "loading"}
                className="btn-primary shrink-0 text-base px-8 py-4 disabled:opacity-50"
              >
                {formStatus === "loading" ? "Sending..." : "Send Roadmap"}
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
            </form>
          )}

          {formStatus === "error" && (
            <p className="text-[#FF3B00] font-bold text-sm mt-4">
              Couldn&apos;t send right now — please tap WhatsApp below.
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/pricing#custom-builder" className="btn-accent !py-3 !px-6 text-sm">
              <PackagePlus className="w-4 h-4 mr-2" />
              Build Custom Package
            </Link>
            <a
              href="https://wa.me/919258735381"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline !py-3 !px-6 text-sm"
            >
              <MessageCircle className="w-4 h-4 mr-2 text-[#25D366] fill-[#25D366]" />
              Chat on WhatsApp
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
