export type CareerCategory = "Engineering & AI" | "Product Design" | "Internships";

export interface CareerRole {
  id: string;
  title: string;
  category: CareerCategory;
  type: string;
  location: string;
  experience: string;
  summary: string;
  stack: string[];
  deliverables: string[];
  accentBg: string;
}

export const careerRoles: CareerRole[] = [
  {
    id: "ai-automation-agent-engineer",
    title: "AI Automation & Agent Engineer",
    category: "Engineering & AI",
    type: "Full-Time / Project Sprint",
    location: "Remote (India)",
    experience: "1–3 Years or Strong Portfolio",
    summary:
      "Build production AI agents, WhatsApp Cloud API workflows, RAG knowledge pipelines, and CRM/ERP automations that replace manual busywork for global clients.",
    stack: ["TypeScript", "Python", "OpenAI / Gemini APIs", "n8n / Workflows", "WhatsApp API", "PostgreSQL"],
    deliverables: [
      "Ship multi-step tool-calling AI agents with clean guardrails and fallback handling",
      "Connect webhooks, Google Sheets, Stripe/Razorpay, and internal CRMs reliably",
      "Work directly with Kishalay & Bhairav from architecture blueprint to production",
    ],
    accentBg: "bg-[#FFD700]",
  },
  {
    id: "fullstack-nextjs-threejs-engineer",
    title: "Full-Stack Next.js & Creative Web Engineer",
    category: "Engineering & AI",
    type: "Full-Time / Contract",
    location: "Remote (India)",
    experience: "1–4 Years or Shipped Live Sites",
    summary:
      "Engineer fast, interactive Next.js websites and Three.js / WebGL product experiences—including our signature 48-hour interactive prototype builds.",
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Three.js / R3F", "Prisma"],
    deliverables: [
      "Turn Figma/concepts into responsive, high-Core-Web-Vitals web apps in days",
      "Craft interactive 3D / scroll-driven scenes without hurting mobile smoothness",
      "Bake in clean technical SEO, JSON-LD schema, and server actions cleanly",
    ],
    accentBg: "bg-white",
  },
  {
    id: "mobile-app-engineer",
    title: "Mobile App Engineer (React Native / Flutter)",
    category: "Engineering & AI",
    type: "Full-Time / Contract",
    location: "Remote (India)",
    experience: "1–3 Years",
    summary:
      "Build cross-platform iOS & Android apps integrated with realtime cloud backends, push notifications, payments, and AI-powered user flows.",
    stack: ["React Native / Expo", "Flutter", "TypeScript / Dart", "REST & WebSockets", "App Store / Play Console"],
    deliverables: [
      "Ship smooth 60fps mobile interfaces with offline resilience and biometric/OTP auth",
      "Collaborate directly with Ayushman on cloud APIs, Razorpay/Stripe, and releases",
      "Own Play Store & App Store submission readiness and telemetry",
    ],
    accentBg: "bg-[#D0E5FF]",
  },
  {
    id: "product-uiux-3d-designer",
    title: "Product UI/UX & Interactive Web Designer",
    category: "Product Design",
    type: "Full-Time / Contract",
    location: "Remote (India)",
    experience: "1–3 Years",
    summary:
      "Design clean, conversion-ready Figma design systems, SaaS dashboards, mobile app interfaces, and tactile web/3D interaction prototypes for software products.",
    stack: ["Figma", "Design Systems", "Framer Motion", "Prototyping", "Responsive UI"],
    deliverables: [
      "Craft high-clarity UI systems for SaaS web apps, mobile apps, and custom websites",
      "Build interactive component libraries and Figma prototypes ready for Next.js",
      "Collaborate directly with frontend engineers on motion polish & accessibility",
    ],
    accentBg: "bg-white",
  },
  {
    id: "ai-web-technical-seo-intern",
    title: "Software, AI & Technical SEO Engineering Intern",
    category: "Internships",
    type: "Paid Internship (3–6 Months + PPO)",
    location: "Remote (India)",
    experience: "Students / Fresh Grads with Proof of Work",
    summary:
      "Work hands-on alongside M4Y engineers—shipping live Next.js prototypes, SaaS features, Schema/GEO architecture, and AI agent workflows.",
    stack: ["Next.js / TypeScript", "Technical SEO & GEO", "AI Workflows", "PostgreSQL"],
    deliverables: [
      "Ship real website prototypes and software modules within your first 2 weeks",
      "Assist with Schema.org JSON-LD audits, Core Web Vitals tuning, and QA",
      "Fast-track conversion to full-time engineering role based on shipped output",
    ],
    accentBg: "bg-[#CCFF00]",
  },
  {
    id: "wildcard-builder",
    title: "Wildcard Builder (Open Application)",
    category: "Internships",
    type: "Full-Time / Internship / Part-Time",
    location: "Remote (India & Global)",
    experience: "Show What You've Built",
    summary:
      "Don't fit neatly into a checkbox? If you obsess over AI tools, fast UI, sales engineering, video hooks, or shipping weird cool products—pitch yourself directly.",
    stack: ["Proof of Work", "GitHub / Behance / Live Links", "High Ownership"],
    deliverables: [
      "Send 2–3 links to projects, repos, reels, or campaigns you shipped yourself",
      "Tell us what part of M4Y's stack you want to 10x",
    ],
    accentBg: "bg-[#FFD700]",
  },
];

export const careerPerks = [
  {
    badge: "01 · DIRECT ENGINEERING",
    title: "Zero Corporate Layers",
    description:
      "Work directly with the product engineering team from day one—fast code reviews, zero bloated management meetings.",
  },
  {
    badge: "02 · REMOTE-FIRST",
    title: "100% Remote & Outcome-Driven",
    description:
      "We care about clean commits, fast shipping, and reliable delivery—not hours spent pretending to look busy on calls.",
  },
  {
    badge: "03 · PROOF OVER PAPER",
    title: "Portfolio & GitHub Beat Degrees",
    description:
      "A live link, GitHub repo, design reel, or shipped automation matters 10x more to us than a formatted PDF resume.",
  },
  {
    badge: "04 · MSME REGISTERED",
    title: "Registered & Rapidly Scaling",
    description:
      "Govt. of India MSME / Udyam registered studio building for global & Indian clients with fast growth and PPO/lead paths.",
  },
];

export const hiringSteps = [
  {
    step: "01",
    title: "Send Proof of Work",
    detail: "Share your GitHub, portfolio, or 2 best shipped links in the form below—takes 90 seconds.",
  },
  {
    step: "02",
    title: "15-Min Builder Chat",
    detail: "Quick, zero-fluff conversation with our engineering team about what you built and how you think.",
  },
  {
    step: "03",
    title: "Paid Trial Sprint → Offer",
    detail: "Solve one real scoped task (paid for full-time sprints) so both sides know it's a great fit.",
  },
];
