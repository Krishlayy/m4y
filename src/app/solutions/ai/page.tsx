"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Bot,
  Calendar,
  Database,
  MessageCircle,
  Phone,
  Workflow,
  ArrowRight,
  Check,
} from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const aiSystems = [
  {
    icon: Bot,
    title: "Custom AI Support & Sales Agents",
    desc: "Trained on your exact docs, pricing, and FAQs using RAG so customers get instant, accurate answers 24/7.",
    features: ["Web Chat & WhatsApp", "Knowledge Base Sync", "Guardrails & Human Handoff"],
    bg: "bg-white",
  },
  {
    icon: Workflow,
    title: "End-to-End AI Workflow Automations",
    desc: "Connect website forms, WhatsApp, CRMs, Google Sheets, Notion, and Slack with zero manual copy-pasting.",
    features: ["n8n / Make / Custom APIs", "Instant Lead Routing", "Automated Follow-ups"],
    bg: "bg-[#FFD700]",
  },
  {
    icon: Calendar,
    title: "AI Lead Qualification & Booking",
    desc: "Qualifies prospects conversationally, checks live calendar availability, and books calls automatically.",
    features: ["Calendar Sync", "Budget & Scope Scoring", "Reminder Notifications"],
    bg: "bg-[#D0E5FF]",
  },
  {
    icon: Phone,
    title: "AI Voice & Receptionist Agents",
    desc: "Natural voice agents that answer inbound inquiries, capture details, and route urgent calls cleanly.",
    features: ["Low-Latency Voice", "Call Summaries to CRM", "24/7 Availability"],
    bg: "bg-white",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Cloud API Systems",
    desc: "Official WhatsApp automation for instant replies, catalog sharing, order updates, and appointment confirmations.",
    features: ["Official Cloud API", "Template & Flow Automation", "CRM Webhook Sync"],
    bg: "bg-white",
  },
  {
    icon: Database,
    title: "Internal AI Co-Pilots & Dashboards",
    desc: "Custom internal tools that summarize reports, query your database in plain English, and automate repetitive ops.",
    features: ["Private & Secure", "Role-Based Access", "Custom Tool Calling"],
    bg: "bg-[#FFD700]",
  },
];

export default function AISolutionsPage() {
  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#FFD700]">
          <div className="max-w-5xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              AI ENGINEERING · M4Y
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-5">
              AI Agents &amp;{" "}
              <span className="bg-white px-3 border-4 border-black inline-block mt-1">
                Automations.
              </span>
            </h1>
            <p className="text-lg sm:text-xl font-bold text-black/85 max-w-2xl mb-8">
              Replace slow manual replies and disconnected spreadsheets with reliable AI agents and automated pipelines built directly for your stack.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/book-call" className="btn-primary text-base">
                Build an AI Agent
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link href="/pricing" className="btn-outline text-base">
                View AI Pricing
              </Link>
            </div>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 bg-[#F4F4F5]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            {aiSystems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: (idx % 2) * 0.08 }}
                  className={`${item.bg} border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#000] flex flex-col justify-between gap-6`}
                >
                  <div>
                    <div className="w-14 h-14 bg-black text-[#FFD700] border-4 border-black flex items-center justify-center mb-6">
                      <Icon className="w-7 h-7" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black uppercase mb-3">{item.title}</h2>
                    <p className="font-bold text-base text-black/80 leading-relaxed mb-6">
                      {item.desc}
                    </p>
                    <ul className="space-y-2.5">
                      {item.features.map((f) => (
                        <li key={f} className="flex items-center gap-2.5 font-bold text-sm sm:text-base">
                          <Check className="w-5 h-5 text-[#FF3B00] shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link href="/book-call" className="btn-primary w-full justify-center text-sm sm:text-base">
                    Request This Build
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
