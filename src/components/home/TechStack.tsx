"use client";

import { motion } from "framer-motion";

const tools = [
  { name: "OpenAI & GPT", cat: "AI Agents" },
  { name: "Google Gemini", cat: "AI Agents" },
  { name: "Anthropic Claude", cat: "AI Agents" },
  { name: "LangGraph & RAG", cat: "AI Agents" },
  { name: "n8n & Make", cat: "Automation" },
  { name: "WhatsApp Cloud API", cat: "Automation" },
  { name: "Next.js & React", cat: "Web Dev" },
  { name: "Three.js & Framer", cat: "Motion & 3D" },
  { name: "TypeScript", cat: "Web Dev" },
  { name: "React Native", cat: "Mobile App" },
  { name: "Flutter", cat: "Mobile App" },
  { name: "Node.js & Python", cat: "Backend" },
  { name: "PostgreSQL & Prisma", cat: "Backend" },
  { name: "AWS & Cloudflare", cat: "Cloud" },
  { name: "Schema.org & llms.txt", cat: "SEO / GEO" },
  { name: "Docker & CI/CD", cat: "DevOps" },
  { name: "Figma Systems", cat: "UI/UX Design" },
];

const catColors: Record<string, string> = {
  "AI Agents": "bg-[#FFD700] text-black",
  Automation: "bg-[#FF3B00] text-white",
  "Web Dev": "bg-white text-black",
  "Motion & 3D": "bg-[#FFD700] text-black",
  "Mobile App": "bg-[#0044FF] text-white",
  Backend: "bg-[#25D366] text-black",
  Cloud: "bg-white text-black",
  "SEO / GEO": "bg-[#FFD700] text-black",
  DevOps: "bg-[#FF3B00] text-white",
  "UI/UX Design": "bg-white text-black",
};

export default function TechStack() {
  return (
    <section className="bg-[#0A0A0A] text-white border-b-4 border-black py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-14">
          <div>
            <p className="font-black text-xs uppercase tracking-widest text-[#FFD700] mb-3">
              03 · TECHNOLOGY STACK
            </p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter leading-[0.95]">
              Modern tools.{" "}
              <span className="text-black bg-[#FFD700] px-3 py-1 border-4 border-white inline-block mt-2">
                Built to scale.
              </span>
            </h2>
          </div>
          <p className="text-base sm:text-lg font-bold text-white/75 max-w-md">
            Production AI models, custom software backends, full-stack web &amp; mobile frameworks, and resilient cloud infrastructure.
          </p>
        </div>

        <div className="flex flex-wrap gap-3.5">
          {tools.map((tool, i) => (
            <motion.div
              key={tool.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.25, delay: i * 0.02 }}
              whileHover={{ y: -3, scale: 1.03 }}
              className="flex items-center gap-3 px-4 py-3 border-4 border-white/20 bg-white/5 hover:border-[#FFD700] transition-colors cursor-default"
            >
              <span
                className={`text-xs font-black px-2.5 py-0.5 uppercase tracking-wider border-2 border-black ${
                  catColors[tool.cat] || "bg-white text-black"
                }`}
              >
                {tool.cat}
              </span>
              <span className="font-black text-white uppercase tracking-wide text-sm sm:text-base">
                {tool.name}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
