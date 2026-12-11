"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Cpu } from "lucide-react";
import Link from "next/link";

type CaseStudy = {
  id: string;
  title: string;
  slug: string;
  client: string;
  industry: string | null;
  results: string;
  problem: string;
  metrics: unknown;
};

export default function CaseStudyList({ caseStudies }: { caseStudies: CaseStudy[] }) {
  if (!caseStudies || caseStudies.length === 0) {
    return (
      <div className="bg-white border-4 border-black p-12 text-center shadow-[8px_8px_0_#000]">
        <h3 className="text-2xl font-black uppercase mb-2">No case studies yet</h3>
        <p className="font-bold text-black/70">Check back soon for new engineering breakdowns.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {caseStudies.map((study, index) => (
        <motion.div
          key={study.id}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: (index % 2) * 0.08 }}
          className="bg-white border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#000] flex flex-col justify-between gap-6"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b-4 border-black/15">
              {study.industry && (
                <span className="px-3 py-1 bg-[#FFD700] text-black border-2 border-black font-black text-xs uppercase tracking-wider">
                  {study.industry}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-black text-white font-black text-xs uppercase tracking-wider">
                <Cpu className="w-3.5 h-3.5 text-[#FFD700]" />
                {study.results || "Production Build"}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-3">
              {study.title}
            </h2>
            <p className="font-bold text-base text-black/75 leading-relaxed">
              {study.problem}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href={`/case-studies/${study.slug}`}
              className="btn-primary flex-1 justify-center text-sm sm:text-base"
            >
              Read Case Study
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
            <Link href="/book-call" className="btn-outline justify-center text-sm sm:text-base">
              Build Similar
            </Link>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
