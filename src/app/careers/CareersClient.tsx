"use client";

import { useState } from "react";
import { ArrowRight, Briefcase, Check, Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { careerRoles, hiringSteps, type CareerCategory } from "@/data/careers";
import { businessRegistration } from "@/data/business";
import CareerApplicationForm from "./CareerApplicationForm";

const categories: ("All" | CareerCategory)[] = [
  "All",
  "Engineering & AI",
  "Product Design",
  "Internships",
];

export default function CareersClient() {
  const [activeCategory, setActiveCategory] = useState<"All" | CareerCategory>("All");
  const [selectedRole, setSelectedRole] = useState<string>(careerRoles[0]?.title || "");

  const visibleRoles =
    activeCategory === "All"
      ? careerRoles
      : careerRoles.filter((role) => role.category === activeCategory);

  const handleSelectRole = (roleTitle: string) => {
    setSelectedRole(roleTitle);
    const applySection = document.getElementById("apply");
    if (applySection) {
      applySection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      {/* Open Positions */}
      <section id="open-roles" className="px-5 sm:px-8 py-20 border-b-4 border-black bg-[#F4F4F5]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-block px-3 py-1 bg-[#FF3B00] text-white font-black text-xs uppercase tracking-widest border-2 border-black mb-3">
                OPEN ROLES · {visibleRoles.length} TRACKS
              </span>
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter">
                Join the Builder Roster.
              </h2>
            </div>

            <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Filter open roles">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2.5 border-4 border-black font-black text-xs sm:text-sm uppercase tracking-wider transition-all cursor-pointer ${
                      isActive
                        ? "bg-black text-[#FFD700] shadow-[4px_4px_0_#FF3B00]"
                        : "bg-white text-black hover:bg-[#FFD700]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {visibleRoles.map((role) => (
              <article
                key={role.id}
                className={`${role.accentBg} border-4 border-black p-7 sm:p-8 shadow-[8px_8px_0_#000] flex flex-col justify-between transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className="inline-block px-3 py-1 bg-black text-white font-black text-[11px] uppercase tracking-widest">
                      {role.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-black border-2 border-black font-black text-[11px] uppercase">
                      <Clock className="w-3.5 h-3.5 text-[#FF3B00]" />
                      {role.type}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-3">
                    {role.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-black uppercase text-black/70 mb-4">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#FF3B00]" />
                      {role.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-black" />
                      {role.experience}
                    </span>
                  </div>

                  <p className="font-bold text-sm sm:text-base text-black/85 leading-relaxed mb-5">
                    {role.summary}
                  </p>

                  <ul className="space-y-2 mb-6">
                    {role.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm font-bold text-black/85">
                        <Check className="w-4 h-4 text-[#FF3B00] shrink-0 mt-0.5" strokeWidth={3} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {role.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 bg-white/90 border-2 border-black font-mono text-[11px] font-bold text-black"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectRole(role.title)}
                    className="btn-primary w-full justify-center text-sm sm:text-base py-3.5"
                  >
                    Apply for This Role
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Application & 3-Step Hiring Flow */}
      <section id="apply" className="px-5 sm:px-8 py-20 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#FFD700] border-4 border-black p-7 sm:p-8 shadow-[8px_8px_0_#000]">
              <p className="font-black text-xs uppercase tracking-widest text-black/70 mb-2">
                HOW WE HIRE
              </p>
              <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tighter mb-6">
                Fast 3-Step Builder Loop.
              </h2>
              <div className="space-y-5">
                {hiringSteps.map((step) => (
                  <div key={step.step} className="bg-white border-4 border-black p-4 flex items-start gap-4">
                    <span className="px-2.5 py-1 bg-black text-[#FFD700] font-black text-sm shrink-0">
                      {step.step}
                    </span>
                    <div>
                      <h3 className="font-black text-base uppercase mb-1">{step.title}</h3>
                      <p className="font-bold text-sm text-black/80">{step.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-black text-white border-4 border-black p-7 shadow-[8px_8px_0_#FF3B00] space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#25D366] text-black font-black text-xs uppercase tracking-wider border-2 border-white">
                <ShieldCheck className="w-4 h-4" />
                {businessRegistration.udyamBadgeLabel}
              </div>
              {businessRegistration.udyamNumber && (
                <p className="font-mono text-xs font-bold text-[#FFD700]">
                  UDYAM REG NO: {businessRegistration.udyamNumber}
                </p>
              )}
              <p className="font-bold text-sm text-white/80 leading-relaxed">
                Prefer sending a quick voice note or Loom walkthrough directly to the engineering team?
              </p>
              <div className="space-y-2.5 pt-1">
                <a
                  href={`mailto:${businessRegistration.email}?subject=Career%20Application%20%E2%80%94%20M4Y`}
                  className="flex items-center gap-3 text-sm sm:text-base font-black text-[#FFD700] hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  {businessRegistration.email}
                </a>
                <a
                  href={businessRegistration.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm sm:text-base font-black text-white hover:text-[#25D366] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#25D366] shrink-0" />
                  {businessRegistration.whatsappNumber}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <CareerApplicationForm selectedRole={selectedRole} onRoleChange={setSelectedRole} />
          </div>
        </div>
      </section>
    </>
  );
}
