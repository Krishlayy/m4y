"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, MessageSquare, Rocket } from "lucide-react";
import { submitCareerApplication } from "@/lib/public-actions";
import { careerRoles } from "@/data/careers";

interface CareerApplicationFormProps {
  selectedRole: string;
  onRoleChange: (role: string) => void;
}

export default function CareerApplicationForm({
  selectedRole,
  onRoleChange,
}: CareerApplicationFormProps) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [appliedRole, setAppliedRole] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState(
    "https://wa.me/919258735381?text=Hi%20M4Y%20Team%2C%20I%20just%20applied%20on%20m4y.world%2Fcareers"
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);
    const chosenRole = String(formData.get("role") || selectedRole || "General Application");
    const result = await submitCareerApplication(formData);

    if (result.success) {
      setAppliedRole(chosenRole);
      if (result.whatsappUrl) setWhatsappUrl(result.whatsappUrl);
      setStatus("success");
    } else {
      setStatus("error");
      setErrorMsg(result.error || "Unable to submit application.");
    }
  };

  if (status === "success") {
    return (
      <div className="bg-white border-4 border-black shadow-[8px_8px_0_#000] p-8 sm:p-10 text-center">
        <div className="w-16 h-16 bg-[#25D366] border-4 border-black mx-auto flex items-center justify-center mb-5">
          <CheckCircle2 className="w-8 h-8 text-black" />
        </div>
        <h3 className="text-3xl font-black uppercase mb-3 text-black">
          Application Received!
        </h3>
        <p className="text-base font-bold text-black/80 max-w-md mx-auto mb-6 leading-relaxed">
          Thanks for applying for <span className="underline">{appliedRole}</span>. Kishalay, Ayushman &amp; Bhairav review every builder pitch directly.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent text-sm sm:text-base"
          >
            <MessageSquare className="w-5 h-5 mr-2" />
            Fast-Track on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="btn-outline text-sm sm:text-base"
          >
            Submit Another Role
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-4 border-black shadow-[8px_8px_0_#000] overflow-hidden">
      <div className="bg-black border-b-4 border-black px-7 py-4 flex items-center gap-3 text-[#FFD700]">
        <Rocket className="w-5 h-5 shrink-0" />
        <p className="font-black text-xs sm:text-sm uppercase tracking-widest">
          Drop Your Proof of Work · 90-Second Application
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="career-name" className="block font-black text-xs uppercase tracking-wider mb-2">
              Full Name *
            </label>
            <input
              id="career-name"
              type="text"
              name="name"
              required
              placeholder="Aarav Verma"
              disabled={status === "submitting"}
              className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
            />
          </div>

          <div>
            <label htmlFor="career-email" className="block font-black text-xs uppercase tracking-wider mb-2">
              Email Address *
            </label>
            <input
              id="career-email"
              type="email"
              name="email"
              required
              placeholder="you@domain.com"
              disabled={status === "submitting"}
              className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="career-phone" className="block font-black text-xs uppercase tracking-wider mb-2">
              Phone / WhatsApp *
            </label>
            <input
              id="career-phone"
              type="tel"
              name="phone"
              required
              placeholder="+91 98765 43210"
              disabled={status === "submitting"}
              className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
            />
          </div>

          <div>
            <label htmlFor="career-experience" className="block font-black text-xs uppercase tracking-wider mb-2">
              Experience / Availability
            </label>
            <select
              id="career-experience"
              name="experience"
              disabled={status === "submitting"}
              className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
            >
              <option value="Student / Fresher (Immediate)">Student / Fresher (Immediate)</option>
              <option value="1–2 Years">1–2 Years</option>
              <option value="2–4+ Years">2–4+ Years</option>
              <option value="Freelance / Sprint Partner">Freelance / Sprint Partner</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="career-role" className="block font-black text-xs uppercase tracking-wider mb-2">
            Role Applying For *
          </label>
          <select
            id="career-role"
            name="role"
            required
            value={selectedRole}
            onChange={(e) => onRoleChange(e.target.value)}
            disabled={status === "submitting"}
            className="w-full border-4 border-black bg-[#FFD700]/25 px-4 py-3.5 text-base font-black text-black focus:outline-none focus:bg-white disabled:opacity-50"
          >
            {careerRoles.map((role) => (
              <option key={role.id} value={role.title}>
                {role.title} ({role.type})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="career-portfolio" className="block font-black text-xs uppercase tracking-wider mb-2">
              GitHub / Portfolio / Drive Resume Link *
            </label>
            <input
              id="career-portfolio"
              type="text"
              name="portfolioUrl"
              required
              placeholder="https://github.com/you or Drive link"
              disabled={status === "submitting"}
              className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
            />
          </div>

          <div>
            <label htmlFor="career-linkedin" className="block font-black text-xs uppercase tracking-wider mb-2">
              LinkedIn / X Profile (Optional)
            </label>
            <input
              id="career-linkedin"
              type="text"
              name="linkedinUrl"
              placeholder="https://linkedin.com/in/..."
              disabled={status === "submitting"}
              className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <label htmlFor="career-note" className="block font-black text-xs uppercase tracking-wider mb-2">
            What&apos;s the coolest thing you&apos;ve built or shipped? *
          </label>
          <textarea
            id="career-note"
            name="note"
            rows={4}
            required
            minLength={10}
            disabled={status === "submitting"}
            placeholder="Share 2–3 live links, repo highlights, AI workflows, or campaigns you shipped—skip the corporate fluff."
            className="w-full border-4 border-black bg-[#F4F4F5] px-4 py-3.5 text-base font-bold text-black focus:outline-none focus:bg-white resize-none disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="btn-primary w-full justify-center text-base py-4 disabled:opacity-50 cursor-pointer"
        >
          {status === "submitting" ? "Submitting Application..." : "Submit Application to Founders"}
          <ArrowRight className="w-5 h-5 ml-2" />
        </button>

        <p className="text-center font-black text-xs text-black/55 uppercase tracking-wider">
          Reviewed directly by Kishalay, Ayushman &amp; Bhairav · Zero ATS black hole
        </p>
      </form>
    </div>
  );
}
