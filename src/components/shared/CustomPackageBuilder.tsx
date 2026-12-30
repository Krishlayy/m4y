"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, CheckCircle2, MessageCircle, PackagePlus } from "lucide-react";
import { serviceCategories, services } from "@/data/services";
import { submitContactInquiry } from "@/lib/public-actions";

export default function CustomPackageBuilder({
  initialSelected = [],
}: {
  initialSelected?: string[];
}) {
  const [selected, setSelected] = useState<string[]>(initialSelected);
  const [timeline, setTimeline] = useState("Fast Track (48H Prototype)");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [whatsappRedirectUrl, setWhatsappRedirectUrl] = useState(
    "https://wa.me/919258735381"
  );

  const toggleService = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const selectedLabel =
    selected.length > 0 ? selected.join(", ") : "Custom Tech Consultation";

  const whatsappText = encodeURIComponent(
    `Hi M4Y Engineering Team! I built a custom package on m4y.world:\n\nSelected Services: ${selectedLabel}\nTarget Timeline: ${timeline}`
  );

  useEffect(() => {
    if (status !== "success" || !whatsappRedirectUrl) return;
    const timer = setTimeout(() => {
      window.location.assign(whatsappRedirectUrl);
    }, 900);
    return () => clearTimeout(timer);
  }, [status, whatsappRedirectUrl]);

  const handleSubmit = async (formData: FormData) => {
    setStatus("loading");
    formData.set("services", selectedLabel);
    formData.set("timeline", timeline);
    formData.set("budget", "Custom Package");
    const result = await submitContactInquiry(formData);
    if (result.success) {
      if (result.whatsappUrl) setWhatsappRedirectUrl(result.whatsappUrl);
      setStatus("success");
    } else {
      setStatus("error");
    }
  };

  return (
    <section id="custom-builder" className="px-5 sm:px-8 py-20 border-b-4 border-black bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 max-w-3xl">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#FF3B00] text-white font-black text-xs uppercase tracking-widest border-2 border-black mb-4 shadow-[3px_3px_0_#000]">
            <PackagePlus className="w-4 h-4" /> Custom Package Builder
          </span>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter mb-4">
            Pick only the technologies{" "}
            <span className="bg-[#FFD700] px-2.5 border-4 border-black inline-block mt-1">
              you actually need.
            </span>
          </h2>
          <p className="text-base sm:text-lg font-bold text-black/80">
            Click any services below to assemble your custom package. No rigid plans or fixed price tags—we tailor the architecture and timeline to your exact goal.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Selectable Tech Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {services.map((svc) => {
              const isSelected = selected.includes(svc.name);
              const categoryLabel =
                serviceCategories.find((c) => c.id === svc.category)?.name || "Engineering";
              return (
                <motion.button
                  key={svc.id}
                  type="button"
                  onClick={() => toggleService(svc.name)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className={`text-left p-5 border-4 border-black transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? "bg-[#FFD700] text-black shadow-[6px_6px_0_#FF3B00]"
                      : "bg-[#F4F4F5] text-black shadow-[4px_4px_0_#000] hover:bg-white"
                  }`}
                >
                  <div>
                    <span className="inline-block px-2 py-0.5 mb-2 bg-black text-[#FFD700] font-black text-[10px] uppercase tracking-wider">
                      {categoryLabel}
                    </span>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-black text-base sm:text-lg uppercase leading-tight">
                        {svc.name}
                      </span>
                      <span
                        className={`w-7 h-7 border-3 border-black shrink-0 flex items-center justify-center ${
                          isSelected ? "bg-black text-[#FFD700]" : "bg-white text-transparent"
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-black/75 line-clamp-2">
                    {svc.shortDescription}
                  </p>
                  <span className="font-black text-[11px] uppercase tracking-wider text-black/60">
                    Timeline: {svc.timeline}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Right 5 Cols: Live Package Summary + Request Form */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 bg-white border-4 border-black shadow-[10px_10px_0_#000] overflow-hidden">
            <div className="bg-black text-white px-6 py-4 border-b-4 border-black flex items-center justify-between">
              <span className="font-black text-sm uppercase tracking-widest text-[#FFD700]">
                Your Custom Package
              </span>
              <span className="px-2.5 py-0.5 bg-[#FF3B00] text-white font-black text-xs border-2 border-white">
                {selected.length} Selected
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              {/* Selected chips */}
              <div>
                <p className="font-black text-xs uppercase tracking-wider text-black/60 mb-2">
                  Selected Capabilities:
                </p>
                {selected.length === 0 ? (
                  <p className="text-sm font-bold text-black/55 bg-[#F4F4F5] border-2 border-dashed border-black/30 p-3">
                    Tap any service cards on the left to add them to your custom package.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selected.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleService(item)}
                        className="px-2.5 py-1 bg-[#FFD700] border-2 border-black font-black text-xs uppercase flex items-center gap-1.5 cursor-pointer hover:bg-[#FF3B00] hover:text-white transition-colors"
                      >
                        {item} <span>×</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Timeline selector */}
              <div>
                <label className="block font-black text-xs uppercase tracking-wider mb-2">
                  Target Timeline
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    "Fast Track (48H Prototype)",
                    "Standard Build (1–3 Weeks)",
                    "Full Platform (3–6 Weeks)",
                  ].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setTimeline(opt)}
                      className={`text-left px-4 py-2.5 border-3 border-black font-bold text-xs sm:text-sm cursor-pointer transition-colors ${
                        timeline === opt
                          ? "bg-black text-[#FFD700]"
                          : "bg-[#F4F4F5] text-black hover:bg-white"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {status === "success" ? (
                <div className="bg-[#25D366] border-4 border-black p-6 text-center">
                  <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-black" />
                  <h3 className="text-xl font-black uppercase mb-1">
                    Sent! Redirecting to WhatsApp...
                  </h3>
                  <p className="text-sm font-bold text-black/85 mb-4">
                    Email sent to Kishalay, Ayushman &amp; Bhairav K Sharma. Opening WhatsApp with your package details...
                  </p>
                  <a
                    href={whatsappRedirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full justify-center text-sm"
                  >
                    Open WhatsApp Now
                  </a>
                </div>
              ) : (
                <form action={handleSubmit} className="space-y-4 pt-2 border-t-4 border-black/15">
                  <input
                    type="text"
                    name="website_hp"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden pointer-events-none opacity-0 absolute -z-10"
                  />

                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="YOUR NAME *"
                    disabled={status === "loading"}
                    className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3 text-sm font-bold focus:bg-white"
                  />
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="EMAIL ADDRESS *"
                    disabled={status === "loading"}
                    className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3 text-sm font-bold focus:bg-white"
                  />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="WHATSAPP NUMBER"
                    disabled={status === "loading"}
                    className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3 text-sm font-bold focus:bg-white"
                  />
                  <textarea
                    name="message"
                    rows={2}
                    required
                    placeholder="Briefly describe what you want to build... *"
                    disabled={status === "loading"}
                    className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3 text-sm font-bold focus:bg-white resize-none"
                  />

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="btn-accent w-full justify-center text-sm sm:text-base py-4"
                  >
                    {status === "loading" ? "Sending Package..." : "Request Custom Package"}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </button>

                  <a
                    href={`https://wa.me/919258735381?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline w-full justify-center text-xs sm:text-sm py-3"
                  >
                    <MessageCircle className="w-4 h-4 mr-2 text-[#25D366] fill-[#25D366]" />
                    Send Selection via WhatsApp
                  </a>

                  {status === "error" && (
                    <p className="text-[#FF3B00] text-xs font-bold text-center">
                      Couldn&apos;t submit right now — tap WhatsApp above to send instantly.
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
