"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Clock, MessageSquare } from "lucide-react";
import { submitStrategyCall } from "@/lib/public-actions";

export default function BookCallForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [whatsappUrl, setWhatsappUrl] = useState(
    "https://wa.me/919258735381?text=Hi%20M4Y%20Team%20(Kishalay,%20Ayushman%20%26%20Bhairav%20K%20Sharma),%20I%20just%20requested%20a%20free%20tech%20call%20on%20m4y.world."
  );

  useEffect(() => {
    if (status !== "success" || !whatsappUrl) return;
    const timer = setTimeout(() => {
      window.location.assign(whatsappUrl);
    }, 900);
    return () => clearTimeout(timer);
  }, [status, whatsappUrl]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);
    const result = await submitStrategyCall(formData);

    if (result.success) {
      if (result.whatsappUrl) setWhatsappUrl(result.whatsappUrl);
      setStatus("success");
    } else {
      setStatus("error");
      setErrorMsg(result.error || "Failed to submit request.");
    }
  };

  if (status === "success") {
    return (
      <div className="bg-white border-4 border-black shadow-[8px_8px_0_#000] p-8 md:p-12 text-center">
        <div className="w-16 h-16 bg-[#25D366] border-4 border-black mx-auto flex items-center justify-center mb-6">
          <CheckCircle2 className="w-8 h-8 text-black" />
        </div>
        <h3 className="text-3xl font-black uppercase mb-3 text-black">
          Redirecting to WhatsApp...
        </h3>
        <p className="text-base font-bold text-black/80 max-w-md mx-auto mb-8 leading-relaxed">
          Kishalay, Ayushman &amp; Bhairav K Sharma received your call booking. Opening WhatsApp now to confirm your free 15-min slot...
        </p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-accent text-base"
        >
          <MessageSquare className="w-5 h-5 mr-2" />
          Open WhatsApp Now
        </a>
      </div>
    );
  }

  return (
    <div className="bg-white border-4 border-black shadow-[8px_8px_0_#000] overflow-hidden">
      <div className="bg-black border-b-4 border-black px-7 py-4 flex items-center gap-3 text-[#FFD700]">
        <Clock className="w-5 h-5" />
        <p className="font-black text-xs sm:text-sm uppercase tracking-widest">
          Request your free 15-min tech call
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-7 sm:p-10 space-y-5 text-black">
        <input
          type="text"
          name="website_hp"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden pointer-events-none opacity-0 absolute -z-10"
        />

        {status === "error" && (
          <div className="p-4 bg-[#FF3B00]/10 border-4 border-[#FF3B00] text-[#FF3B00] font-bold text-sm">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block font-black text-xs uppercase tracking-wider mb-2">
            Your Name *
          </label>
          <input
            type="text"
            name="name"
            required
            placeholder="Rahul Sharma"
            disabled={status === "submitting"}
            className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block font-black text-xs uppercase tracking-wider mb-2">
            Business / Project Name *
          </label>
          <input
            type="text"
            name="business"
            required
            placeholder="Your Company or Product"
            disabled={status === "submitting"}
            className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block font-black text-xs uppercase tracking-wider mb-2">
            WhatsApp Number *
          </label>
          <input
            type="tel"
            name="phone"
            required
            placeholder="+91 98765 43210"
            disabled={status === "submitting"}
            className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block font-black text-xs uppercase tracking-wider mb-2">
            Primary Interest
          </label>
          <select
            name="industry"
            disabled={status === "submitting"}
            className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
          >
            <option value="">Select what you want to build...</option>
            <option>AI Automations &amp; Workflow Pipelines</option>
            <option>Custom AI Agents (WhatsApp / Web / Voice)</option>
            <option>Website Development (Free 48H Prototype)</option>
            <option>Mobile App Development (iOS &amp; Android)</option>
            <option>Custom SaaS &amp; Web Platforms</option>
            <option>Cloud, DevOps &amp; API Integrations</option>
            <option>Technical SEO &amp; AI Search (GEO)</option>
            <option>Meta Ads &amp; Social Post Designs</option>
            <option>Custom Multi-Service Package</option>
          </select>
        </div>

        <div>
          <label className="block font-black text-xs uppercase tracking-wider mb-2">
            What do you want to build?
          </label>
          <textarea
            name="challenge"
            rows={3}
            disabled={status === "submitting"}
            placeholder="e.g. We want an AI WhatsApp agent connected to our CRM, plus a fast new website..."
            className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white resize-none disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="btn-primary w-full justify-center text-base py-4 disabled:opacity-50 cursor-pointer"
        >
          {status === "submitting" ? "Sending request..." : "Request My Free Tech Call"}
          <ArrowRight className="w-5 h-5 ml-2" />
        </button>

        <p className="text-center font-black text-xs text-black/50 uppercase tracking-wider">
          Direct founder review · Reply within 2 hours
        </p>
      </form>
    </div>
  );
}
