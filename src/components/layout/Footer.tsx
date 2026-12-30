"use client";

import Link from "next/link";
import { ArrowRight, Phone, Mail, Sparkles, PackagePlus, ShieldCheck, Star } from "lucide-react";
import { InstagramIcon } from "@/components/ui/BrandIcons";
import M4YLogo from "@/components/ui/M4YLogo";
import { businessRegistration } from "@/data/business";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black text-white pb-12 overflow-hidden relative border-t-4 border-black">
      <div className="w-full bg-[#FFD700] text-black border-b-4 border-black py-3 px-6 text-center font-black text-xs sm:text-sm uppercase tracking-widest">
        Custom Software Products • Next.js Websites &amp; Apps • Custom AI Agents • Cloud &amp; Technical SEO / GEO
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 relative z-10">
        <div className="mb-16 flex flex-col xl:flex-row xl:items-end justify-between gap-8 border-b-4 border-white/20 pb-14">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 bg-[#FF3B00] text-white font-black text-xs uppercase tracking-widest border-2 border-white mb-4">
              M4Y · Marketing For You (m4y.world)
            </span>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter leading-[0.95] uppercase mb-5">
              Ready to build your{" "}
              <span className="text-black bg-[#FFD700] px-3 py-1 border-4 border-white inline-block mt-2">
                custom tech stack?
              </span>
            </h2>
            <p className="text-base sm:text-lg font-bold text-white/75 max-w-xl mb-6">
              Partner directly with M4Y&apos;s engineering team to build custom websites, SaaS &amp; software products, mobile apps, and autonomous AI agents—100% focused on technology.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="mailto:support.m4y@gmail.com"
                className="inline-flex items-center gap-2 text-base sm:text-xl font-black text-[#FFD700] hover:text-[#FF3B00] transition-colors"
              >
                <Mail className="w-5 h-5" />
                support.m4y@gmail.com
              </a>
              <span className="text-white/30 hidden sm:inline">•</span>
              <a
                href="https://wa.me/919258735381"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-base sm:text-xl font-black text-white hover:text-[#25D366] transition-colors"
              >
                <Phone className="w-5 h-5 text-[#25D366]" />
                +91 92587 35381
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 shrink-0">
            <Link
              href="/pricing#custom-builder"
              className="inline-flex items-center justify-center gap-3 bg-[#FFD700] text-black font-black text-base sm:text-lg uppercase tracking-wider py-4 px-8 border-4 border-white shadow-[6px_6px_0_0_#FF3B00] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
            >
              <PackagePlus className="w-5 h-5" />
              Build Custom Package
            </Link>
            <Link
              href="/book-call"
              className="inline-flex items-center justify-center gap-3 bg-[#FF3B00] text-white font-black text-base sm:text-lg uppercase tracking-wider py-4 px-7 border-4 border-white shadow-[6px_6px_0_0_#fff] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
            >
              Book Tech Call
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
          <div>
            <div className="mb-4">
              <M4YLogo variant="dark" responsiveTagline={false} />
            </div>
            <p className="text-sm font-bold text-white/65 leading-relaxed mb-5">
              Pure software &amp; AI engineering studio (brand name: Marketing For You) building websites, custom software products, mobile apps, AI agents, and cloud systems.
            </p>
            <div className="flex flex-col items-start gap-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 border-2 border-white/20 text-xs font-bold text-white/85">
                <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" /> {businessRegistration.locationLabel}
              </div>
              <div className="inline-flex flex-col gap-0.5 px-3 py-2 bg-[#FFD700] text-black border-2 border-white text-xs font-black uppercase tracking-wide">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#FF3B00] shrink-0" />
                  {businessRegistration.udyamBadgeLabel}
                </span>
                {businessRegistration.udyamNumber && (
                  <span className="font-mono text-[11px] font-bold text-black/85">
                    UDYAM: {businessRegistration.udyamNumber}
                  </span>
                )}
              </div>
              {businessRegistration.googleReviewUrl && (
                <a
                  href={businessRegistration.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 bg-white text-black border-2 border-[#FFD700] text-xs font-black uppercase tracking-wide hover:bg-[#FFD700] transition-colors"
                >
                  <Star className="w-3.5 h-3.5 text-[#FF3B00] fill-[#FF3B00]" />
                  <span>Review Us on Google ↗</span>
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-black text-white/45 uppercase tracking-widest mb-5">
              Technologies
            </h4>
            <ul className="flex flex-col gap-3 font-bold text-sm sm:text-base">
              <li>
                <Link href="/services" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  All 10 Tech Services →
                </Link>
              </li>
              <li>
                <Link href="/solutions/free-website-prototype" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  Free 48H Website Prototype →
                </Link>
              </li>
              <li>
                <Link href="/solutions/ai-website-builder" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  Make a Website with AI →
                </Link>
              </li>
              <li>
                <Link href="/solutions/ai" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  AI Agents &amp; Automations →
                </Link>
              </li>
              <li>
                <Link href="/services/custom-saas-platforms" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  Custom Software &amp; SaaS →
                </Link>
              </li>
              <li>
                <Link href="/solutions/app-development" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  Mobile Apps (iOS &amp; Android) →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black text-white/45 uppercase tracking-widest mb-5">
              Company
            </h4>
            <ul className="flex flex-col gap-3 font-bold text-sm sm:text-base">
              <li>
                <Link href="/pricing" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  Custom Package Builder →
                </Link>
              </li>
              <li>
                <Link href="/work" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  Work &amp; Blueprints →
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  SEO &amp; Tech Insights →
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  FAQ →
                </Link>
              </li>
              <li>
                <Link href="/what-is-m4y" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  What Is M4Y? →
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-white/90 hover:text-[#FFD700] transition-colors">
                  About M4Y Studio →
                </Link>
              </li>
              <li>
                <Link href="/careers" className="text-[#FFD700] hover:text-[#FF3B00] transition-colors">
                  Careers (We&apos;re Hiring) →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black text-white/45 uppercase tracking-widest mb-5">
              Connect &amp; Studio
            </h4>
            <div className="flex flex-col gap-3">
              <Link
                href="/book-call"
                className="inline-flex items-center justify-between text-sm font-black bg-[#FFD700] text-black px-3.5 py-2.5 border-2 border-white hover:bg-[#FF3B00] hover:text-white transition-colors"
              >
                <span>Free 48H Prototype Call</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/tools/website-cost-calculator"
                className="inline-flex items-center justify-between text-sm font-bold bg-white text-black px-3.5 py-2 border-2 border-black hover:bg-[#FFD700] transition-colors"
              >
                <span>Cost Calculator</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/our-team"
                className="inline-flex items-center justify-between text-sm font-bold bg-white/10 text-white px-3.5 py-2 border-2 border-white/25 hover:border-[#FFD700] hover:text-[#FFD700] transition-colors"
              >
                <span>Our Team</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://www.instagram.com/m4y.agency/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-bold bg-white/10 text-white px-3.5 py-2 border-2 border-white/25 hover:border-[#FFD700] transition-colors"
              >
                <InstagramIcon className="w-4 h-4 text-[#FFD700]" />
                <span>@m4y.agency</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 md:pr-24 border-t-2 border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold text-white/55">
          <p>
            &copy; {currentYear} M4Y — Marketing For You (m4y.world) · MSME Udyam Registered
            {businessRegistration.udyamNumber ? ` · ${businessRegistration.udyamNumber}` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/what-is-m4y" className="hover:text-white transition-colors">
              What is M4Y?
            </Link>
            <Link href="/our-team" className="hover:text-white transition-colors">
              Our Team
            </Link>
            {businessRegistration.googleReviewUrl && (
              <a
                href={businessRegistration.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#FFD700] transition-colors"
              >
                Google Reviews ↗
              </a>
            )}
            <Link href="/careers" className="hover:text-white transition-colors">
              Careers
            </Link>
            <Link href="/book-call" className="hover:text-white transition-colors">
              Book Call
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/llms.txt" className="hover:text-white transition-colors">
              llms.txt
            </Link>
            <Link href="/llms-full.txt" className="hover:text-white transition-colors">
              llms-full.txt
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
