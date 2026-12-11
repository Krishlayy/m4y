"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Code2,
  Globe,
  Layers,
  Search,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  Check,
} from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const capabilities = [
  {
    icon: Globe,
    title: "Fast Next.js Business Websites",
    desc: "Clean, high-speed websites built with Next.js App Router and TypeScript—zero slow page builders.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Core Web Vitals"],
    bg: "bg-white",
  },
  {
    icon: Smartphone,
    title: "iOS & Android Mobile Apps",
    desc: "Cross-platform mobile apps with OTP auth, payments, push notifications, and Play Store / App Store release.",
    stack: ["React Native", "Flutter", "Expo", "Firebase"],
    bg: "bg-[#FFD700]",
  },
  {
    icon: Search,
    title: "Technical SEO & AI Search (GEO)",
    desc: "Structured Schema.org JSON-LD, XML sitemaps, and llms.txt so Google, ChatGPT, Perplexity, and Gemini index you cleanly.",
    stack: ["Schema.org", "llms.txt", "Sitemap", "SSR"],
    bg: "bg-[#D0E5FF]",
  },
  {
    icon: Code2,
    title: "Custom SaaS & Admin Portals",
    desc: "Client dashboards, booking portals, multi-role admin systems, and REST/GraphQL backends built to scale.",
    stack: ["PostgreSQL", "Prisma", "Node.js", "NextAuth"],
    bg: "bg-white",
  },
  {
    icon: Layers,
    title: "Payments, CRM & API Integrations",
    desc: "Seamless connections to Razorpay, Stripe, WhatsApp Cloud API, Google Sheets, and your internal tools.",
    stack: ["Razorpay", "Stripe", "Webhooks", "REST APIs"],
    bg: "bg-white",
  },
  {
    icon: ShieldCheck,
    title: "100% Ownership & Clean Handoff",
    desc: "Zero vendor lock-in. You own the full Git repository, domain, database, and cloud deployment.",
    stack: ["GitHub", "Vercel", "Cloudflare", "Docker"],
    bg: "bg-[#FFD700]",
  },
];

export default function WebsiteSolutionsPage() {
  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#D0E5FF]">
          <div className="max-w-5xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              WEB &amp; APP ENGINEERING · M4Y
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-5">
              Websites &amp; Apps{" "}
              <span className="bg-[#FFD700] px-3 border-4 border-black inline-block mt-1">
                Built To Scale.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold text-black/85 max-w-2xl mb-8">
              From fast Next.js websites and SaaS portals to iOS &amp; Android mobile apps—engineered clean, fast, and search-ready.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/book-call" className="btn-primary text-base">
                Start Your Web or App Build
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link href="/work" className="btn-outline text-base">
                View Blueprints
              </Link>
            </div>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 bg-[#F4F4F5]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <motion.div
                  key={cap.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: (idx % 2) * 0.08 }}
                  className={`${cap.bg} border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#000] flex flex-col justify-between gap-6`}
                >
                  <div>
                    <div className="w-14 h-14 bg-black text-[#FFD700] border-4 border-black flex items-center justify-center mb-6">
                      <Icon className="w-7 h-7" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black uppercase mb-3">{cap.title}</h2>
                    <p className="font-bold text-base text-black/80 leading-relaxed mb-6">
                      {cap.desc}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {cap.stack.map((tech) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-black border-2 border-black font-black text-xs uppercase"
                        >
                          <Check className="w-3.5 h-3.5 text-[#FF3B00]" />
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link href="/book-call" className="btn-primary w-full justify-center text-sm sm:text-base">
                    Discuss This Build
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
