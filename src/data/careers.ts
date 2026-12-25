export type CareerCategory = "Engineering & AI" | "Creative & Growth" | "Internships";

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
    id: "performance-creative-motion-designer",
    title: "Performance Creative & Motion Designer",
    category: "Creative & Growth",
    type: "Full-Time / Freelance Retainer",
    location: "Remote (India)",
    experience: "1–3 Years",
    summary:
      "Design thumb-stopping Meta Ad creatives, carousel systems, product UI mockups, and punchy 15–30s motion reels built to convert attention into leads.",
    stack: ["Figma", "After Effects / Premiere", "GSAP / Motion", "Meta Ad Specs", "Brand Typography"],
    deliverables: [
      "Produce scroll-stopping ad hooks, brand post kits, and high-CTR landing visuals",
      "Rapidly iterate creative variations based on Meta Ads CTR & CPA feedback",
      "Design clean social proof assets and interactive prototype visuals",
    ],
    accentBg: "bg-white",
  },
  {
    id: "tech-growth-seo-intern",
    title: "AI Web & Technical SEO / Growth Intern",
    category: "Internships",
    type: "Paid Internship (3–6 Months + PPO)",
    location: "Remote (India)",
    experience: "Students / Fresh Grads with Proof of Work",
    summary:
      "Learn hands-on engineering & growth directly alongside M4Y's 3 co-founders—shipping live client sites, schema/GEO optimizations, and automation workflows.",
    stack: ["Next.js / HTML / CSS", "Technical SEO & GEO", "Prompt Workflows", "Content & Outreach"],
    deliverables: [
      "Ship real client prototypes and SEO/GEO landing pages within your first 2 weeks",
      "Assist with B2B outreach research, audit decks, and automation QA",
      "Fast-track conversion to full-time role based on shipped output",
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
    badge: "01 · DIRECT ACCESS",
    title: "Work Directly With Founders",
    description:
      "Zero corporate layers or middle managers. You build alongside Kishalay, Ayushman & Bhairav from day one.",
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
    detail: "Quick, zero-fluff conversation with a co-founder about what you built and how you think.",
  },
  {
    step: "03",
    title: "Paid Trial Sprint → Offer",
    detail: "Solve one real scoped task (paid for full-time sprints) so both sides know it's a great fit.",
  },
];
