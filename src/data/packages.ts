export interface Package {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  deliverables: string[];
  timeline: string;
  support: string;
  isRecommended: boolean;
  badge?: string;
  gradient: string;
  category: "ai" | "web-app" | "cloud";
}

export const packages: Package[] = [
  {
    id: "web-launch",
    name: "Website & SEO/GEO Launch",
    slug: "web-launch",
    tagline: "Free 48-hour prototype + fast custom Next.js website built to rank",
    price: "Custom Package",
    period: "tailored scope",
    description:
      "Custom Next.js website with tactile motion design, technical SEO, AI search (GEO) schema, and direct WhatsApp lead capture.",
    features: [
      "Free 48-hour interactive prototype preview",
      "Custom Next.js + Tailwind UI (no generic templates)",
      "Google SEO + AI Search (llms.txt & JSON-LD)",
      "WhatsApp & custom inquiry routing",
      "100% source code & domain ownership",
    ],
    deliverables: [
      "Responsive Production Website",
      "Technical SEO & GEO Setup",
      "Full Git Repository Ownership",
    ],
    timeline: "1–2 weeks",
    support: "Direct Engineering Team Access",
    isRecommended: false,
    gradient: "from-[#0044FF] to-[#FFD700]",
    category: "web-app",
  },
  {
    id: "ai-automation-agents",
    name: "AI Agents & Automation Suite",
    slug: "ai-automation-agents",
    tagline: "Our flagship build for 24/7 autonomous ops & customer replies",
    price: "Custom Package",
    period: "tailored scope",
    description:
      "Custom AI agent trained on your business data plus end-to-end WhatsApp, CRM, and calendar workflow automations.",
    features: [
      "Custom AI Agent (Web, WhatsApp or IG DM)",
      "RAG knowledge base synced to your docs",
      "Automated CRM, Sheets & calendar booking",
      "Human-handoff & safety guardrails",
      "Real-time lead alerts & activity logs",
    ],
    deliverables: [
      "Production AI Agent Deployment",
      "Automated Workflow Pipelines",
      "Monitoring Dashboard & Team Walkthrough",
    ],
    timeline: "1–3 weeks",
    support: "Priority Engineering Support",
    isRecommended: true,
    badge: "Most Requested",
    gradient: "from-[#FFD700] to-[#FF3B00]",
    category: "ai",
  },
  {
    id: "app-saas-build",
    name: "Mobile App & SaaS Platform",
    slug: "app-saas-build",
    tagline: "For startups & companies shipping iOS, Android, or SaaS products",
    price: "Custom Package",
    period: "tailored scope",
    description:
      "Full-stack mobile app (iOS & Android) or custom SaaS web application with database, authentication, payments, and admin panel.",
    features: [
      "Cross-platform iOS & Android or SaaS Web App",
      "Database architecture, auth & role permissions",
      "Payment gateway & third-party API integrations",
      "Admin dashboard for managing users & data",
      "Play Store / App Store / Cloud deployment",
    ],
    deliverables: [
      "Design Prototype & Technical Spec",
      "Full Production App & Backend API",
      "Complete Git Repo & Ownership",
    ],
    timeline: "3–6 weeks",
    support: "Direct Engineering Channel",
    isRecommended: false,
    gradient: "from-[#000000] to-[#FF3B00]",
    category: "web-app",
  },
  {
    id: "custom-software-cloud",
    name: "Custom Software, APIs & Cloud",
    slug: "custom-software-cloud",
    tagline: "Internal business software, CRM integrations & scalable cloud APIs",
    price: "Custom Package",
    period: "tailored scope",
    description:
      "Custom REST/GraphQL backends, ERP/payment connectors, AWS & Cloudflare infrastructure, and real-time analytics dashboards.",
    features: [
      "Custom REST & GraphQL API engineering",
      "Razorpay, Stripe, ERP & webhook integrations",
      "AWS, Cloudflare & Vercel cloud deployments",
      "Real-time BI dashboards & SQL pipelines",
      "Automated backups & security hardening",
    ],
    deliverables: [
      "Production Cloud API & Backend",
      "Unified Internal Ops Dashboard",
      "Architecture & API Documentation",
    ],
    timeline: "1–3 weeks",
    support: "Direct Engineering Updates",
    isRecommended: false,
    gradient: "from-[#FF3B00] to-[#FFD700]",
    category: "cloud",
  },
];
