"use client";

import { motion } from "framer-motion";

const stats = [
  { number: "10+", label: "Software & AI Services" },
  { number: "48 Hrs", label: "Free Prototype Preview" },
  { number: "UDYAM", label: "MSME Govt. Registered" },
  { number: "100%", label: "Code Ownership" },
];

export default function StatBar() {
  return (
    <section className="border-b-4 border-black bg-black text-white overflow-hidden">
      <div className="grid grid-cols-2 md:grid-cols-4 divide-y-4 md:divide-y-0 md:divide-x-4 divide-white/20">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: i * 0.06 }}
            whileHover={{ backgroundColor: "#FF3B00" }}
            className="flex flex-col items-center justify-center px-6 py-8 transition-colors duration-150 group"
          >
            <span className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-[#FFD700] group-hover:text-white transition-colors">
              {stat.number}
            </span>
            <span className="text-xs font-black uppercase tracking-widest text-white/75 group-hover:text-white mt-1.5 text-center">
              {stat.label}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
