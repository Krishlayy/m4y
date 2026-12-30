"use client";

import { motion } from "framer-motion";
import { ArrowRight, Bot, Code2, Layers, PackagePlus, Server } from "lucide-react";
import Link from "next/link";

const capabilityBoxes = [
  {
    number: "01",
    title: "AI Automations & AI Agents",
    badge: "AUTONOMOUS AI & WORKFLOWS",
    bg: "bg-white",
    badgeClass: "bg-[#FFD700] text-black",
    desc: "Custom AI agents trained on your data (RAG), WhatsApp Cloud API bots, voice receptionists, and CRM/n8n workflow automations.",
    items: [
      "24/7 Web, WhatsApp & Voice AI Agents",
      "CRM, Google Sheets, Notion & API Pipelines",
      "Automated Lead Qualification & Booking",
    ],
    href: "/solutions/ai",
    cta: "Explore AI Systems",
    icon: Bot,
  },
  {
    number: "02",
    title: "Websites, Mobile Apps & SaaS",
    badge: "NEXT.JS, MOBILE & UI/UX",
    bg: "bg-[#FFD700]",
    badgeClass: "bg-black text-white",
    desc: "Custom Next.js websites (starting with a free 48-hour prototype), iOS & Android mobile apps, SaaS platforms, and headless e-commerce.",
    items: [
      "Free 48-Hour Custom Website Prototype Preview",
      "Cross-Platform iOS & Android Mobile Apps",
      "Multi-Tenant SaaS Portals & Interactive Motion UI",
    ],
    href: "/solutions/website",
    cta: "Explore Web & Apps",
    icon: Code2,
  },
  {
    number: "03",
    title: "Cloud, SEO/GEO & Dashboards",
    badge: "GOOGLE + AI SEARCH + APIS",
    bg: "bg-[#D0E5FF]",
    badgeClass: "bg-black text-[#FFD700]",
    desc: "Technical SEO and AI search (GEO) so you appear on Google, ChatGPT & Perplexity—backed by cloud APIs and live BI dashboards.",
    items: [
      "Technical SEO, Schema.org & llms.txt (GEO)",
      "Custom REST/GraphQL APIs, AWS & Cloudflare",
      "Real-Time Analytics & Server-Side CAPI",
    ],
    href: "/services/technical-seo-geo",
    cta: "Explore SEO & Cloud",
    icon: Server,
  },
  {
    number: "04",
    title: "Custom Software & SaaS Products",
    badge: "FULL-STACK PRODUCT ENGINEERING",
    bg: "bg-white",
    badgeClass: "bg-[#FF3B00] text-white",
    desc: "Custom web software, multi-tenant SaaS platforms, booking engines, client portals, and internal operational tools engineered from scratch.",
    items: [
      "Custom SaaS Portals & Role-Based Dashboards",
      "Subscription Billing, Razorpay/Stripe & Webhooks",
      "Automated Testing, Auth & PostgreSQL Backends",
    ],
    href: "/services/custom-saas-platforms",
    cta: "Explore Software Builds",
    icon: Layers,
  },
];

export default function ServicesFunnel() {
  return (
    <section id="technologies" className="bg-white text-black border-b-4 border-black py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-14 gap-6">
          <div className="max-w-2xl">
            <p className="font-black text-xs uppercase tracking-widest text-[#FF3B00] mb-3">
              01 · WHAT WE BUILD
            </p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter leading-[0.95] uppercase">
              10 Tech Services.{" "}
              <span className="bg-[#FFD700] px-2.5 border-4 border-black inline-block mt-1">
                Custom Built.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/pricing#custom-builder" className="btn-accent text-sm sm:text-base">
              <PackagePlus className="w-5 h-5 mr-2" />
              Build Custom Package
            </Link>
            <Link href="/services" className="btn-primary text-sm sm:text-base">
              View All 10 Services
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </div>

        {/* BIG 2x2 Capability Boxes with tactile motion */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {capabilityBoxes.map((box, index) => {
            const Icon = box.icon;
            return (
              <motion.div
                key={box.number}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: (index % 2) * 0.08 }}
                whileHover={{ x: -4, y: -4 }}
                className={`${box.bg} border-4 border-black p-8 sm:p-10 md:p-12 shadow-[8px_8px_0_#000] hover:shadow-[14px_14px_0_#000] transition-shadow flex flex-col justify-between gap-8 group`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <span
                      className={`px-3 py-1.5 border-2 border-black font-black text-xs uppercase tracking-widest ${box.badgeClass}`}
                    >
                      {box.badge}
                    </span>
                    <motion.div
                      whileHover={{ rotate: 8, scale: 1.08 }}
                      className="w-14 h-14 bg-white border-4 border-black flex items-center justify-center shadow-[4px_4px_0_#000]"
                    >
                      <Icon className="w-7 h-7 text-black" />
                    </motion.div>
                  </div>

                  <div className="flex items-baseline gap-3 mb-3">
                    <span className="text-3xl sm:text-4xl font-black text-[#FF3B00]">
                      {box.number}.
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black">
                      {box.title}
                    </h3>
                  </div>

                  <p className="text-base sm:text-lg font-bold text-black/80 leading-relaxed mb-6">
                    {box.desc}
                  </p>

                  <ul className="space-y-3 border-t-4 border-black/15 pt-5">
                    {box.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 font-bold text-sm sm:text-base text-black">
                        <span className="text-[#FF3B00] font-black">■</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Link href={box.href} className="btn-primary flex-1 justify-center text-sm sm:text-base">
                    {box.cta}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                  <Link href="/pricing#custom-builder" className="btn-outline justify-center text-sm sm:text-base">
                    Select in Package
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
