export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  color: string;
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  category: string;
  icon: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  deliverables: string[];
  timeline: string;
  priceStartsFrom: string;
  gradient: string;
  techStack: string[];
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: "ai-engineering",
    name: "AI & Automation",
    slug: "ai-engineering",
    icon: "Bot",
    description:
      "Autonomous AI agents, RAG knowledge assistants, voice bots, and end-to-end workflow automation.",
    color: "text-[#FF3B00]",
  },
  {
    id: "web-app-dev",
    name: "Web, Mobile & SaaS",
    slug: "web-app-dev",
    icon: "Code",
    description:
      "Fast Next.js websites, iOS & Android mobile apps, custom SaaS portals, e-commerce, and interactive UI/UX.",
    color: "text-[#0044FF]",
  },
  {
    id: "cloud-seo-data",
    name: "Cloud, SEO & Analytics",
    slug: "cloud-seo-data",
    icon: "Server",
    description:
      "Cloud APIs, DevOps, real-time BI dashboards, technical SEO, and AI search optimization (GEO).",
    color: "text-black",
  },
  {
    id: "digital-marketing",
    name: "Meta Ads & Post Designs",
    slug: "digital-marketing",
    icon: "Megaphone",
    description:
      "Focused creative marketing strictly covering scroll-stopping post designs and Meta (Instagram & Facebook) ads.",
    color: "text-[#FF3B00]",
  },
];

export const services: Service[] = [
  {
    id: "ai-automations",
    name: "AI Automations",
    slug: "ai-automations",
    category: "ai-engineering",
    icon: "Zap",
    shortDescription:
      "Connect WhatsApp, CRM, forms, sheets, and internal tools with intelligent workflows that run automatically 24/7.",
    fullDescription:
      "M4Y (Marketing For You) designs and deploys production-grade AI automation pipelines that eliminate manual copy-pasting and operational bottlenecks. From instant WhatsApp lead routing and CRM syncing to automated invoicing, onboarding, and multi-app triggers, your business runs on reliable infrastructure.",
    features: [
      "WhatsApp Business Cloud API & Webhook Automation",
      "CRM, Google Sheets, Notion & ERP Sync",
      "Automated Lead Routing & Instant Follow-Ups",
      "Custom API Bridges & Scheduled Background Workers",
      "Error Monitoring, Retries & Real-Time Team Alerts",
    ],
    deliverables: [
      "End-to-End Automation Architecture",
      "Custom API & Webhook Integrations",
      "WhatsApp & Email Notification Flows",
      "Live Monitoring & Handover Documentation",
    ],
    timeline: "5–14 days",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#FFD700] to-[#FF3B00]",
    techStack: ["n8n", "Make", "Node.js", "Python", "WhatsApp Cloud API", "PostgreSQL"],
  },
  {
    id: "ai-agents",
    name: "AI Agents Build",
    slug: "ai-agents",
    category: "ai-engineering",
    icon: "Bot",
    shortDescription:
      "Custom autonomous AI agents trained on your business data to answer questions, qualify leads, book calls, and execute tasks.",
    fullDescription:
      "Looking for how to build an AI agent that actually works in production? We engineer custom AI agents powered by modern LLMs, retrieval-augmented generation (RAG), and deterministic tool calling—deploying across your website, WhatsApp, Instagram DM, or internal Slack.",
    features: [
      "RAG Knowledge Base Trained on Your Docs & Catalog",
      "Multi-Channel Deployment (Web, WhatsApp, Instagram DM)",
      "Tool Calling for Calendar Booking & Order Lookups",
      "Voice & Receptionist AI Agents with Human Handoff",
      "Prompt-Injection Guardrails & Evaluation Logs",
    ],
    deliverables: [
      "Custom AI Agent & Knowledge Base",
      "WhatsApp / Web Chat Integration",
      "CRM & Calendar Tool Connectors",
      "Admin Prompt & Knowledge Controls",
    ],
    timeline: "1–3 weeks",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#FF3B00] to-[#000000]",
    techStack: ["OpenAI", "Gemini", "Claude", "LangGraph", "Vector DB", "Next.js"],
  },
  {
    id: "website-development",
    name: "Website Development",
    slug: "website-development",
    category: "web-app-dev",
    icon: "Globe",
    shortDescription:
      "Fast Next.js websites built beyond generic AI website builders—preview your custom concept free in 48 hours.",
    fullDescription:
      "People often search how to get a website for free or how to make a website with AI—and quickly discover templates look identical and struggle to rank. M4Y bridges both worlds: we share a free 48-hour interactive prototype first, then engineer a blazing-fast Next.js, TypeScript, and Three.js website built to rank on Google and AI search.",
    features: [
      "Free 48-Hour Custom Website Prototype Preview",
      "Custom Next.js App Router, SSR & Edge Speed",
      "Built-In Google SEO & AI Search (GEO) Architecture",
      "Interactive Motion & Optional Three.js 3D Elements",
      "100% Source Code, Repo & Domain Ownership",
    ],
    deliverables: [
      "48-Hour Interactive Prototype",
      "Production Next.js Website",
      "Schema.org, Sitemap & llms.txt Setup",
      "Forms, Analytics & WhatsApp Integration",
    ],
    timeline: "1–2 weeks",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#0044FF] to-[#FFD700]",
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js", "Vercel"],
  },
  {
    id: "app-development",
    name: "App Development (iOS & Android)",
    slug: "app-development",
    category: "web-app-dev",
    icon: "Smartphone",
    shortDescription:
      "Cross-platform iOS & Android mobile apps with smooth UX, OTP auth, payments, push notifications, and cloud APIs.",
    fullDescription:
      "From consumer mobile apps and booking platforms to internal field-ops apps, M4Y builds unified iOS and Android applications backed by scalable databases and clean APIs. We handle UI prototyping, mobile engineering, Razorpay/Stripe payments, and Play Store / App Store deployment.",
    features: [
      "Unified iOS & Android Codebase",
      "OTP / OAuth Login, Push Alerts & Offline Mode",
      "Razorpay / Stripe Payments & Live Order Sync",
      "Scalable Backend API & Admin Control Panel",
      "App Store & Google Play Store Release Support",
    ],
    deliverables: [
      "Interactive App UI Prototype",
      "iOS & Android Production Builds",
      "Cloud Backend API & Database",
      "Store Submission & Repo Handover",
    ],
    timeline: "3–6 weeks",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#FF3B00] to-[#FFD700]",
    techStack: ["React Native", "Flutter", "Expo", "Node.js", "PostgreSQL", "Firebase"],
  },
  {
    id: "custom-saas-platforms",
    name: "Custom SaaS & Web Platforms",
    slug: "custom-saas-platforms",
    category: "web-app-dev",
    icon: "Layers",
    shortDescription:
      "Full-stack SaaS products, multi-tenant portals, booking engines, and custom internal software built from scratch.",
    fullDescription:
      "Need more than a brochure site? We engineer full-stack web applications, subscription SaaS products, multi-role customer portals, and automated booking platforms with clean database schemas, role-based access control, and billing.",
    features: [
      "Multi-Tenant SaaS Architecture & Role Permissions",
      "Subscription Billing, Coupons & Usage Tracking",
      "Custom Admin Panels & Client Portals",
      "Automated Email, SMS & WhatsApp Triggers",
      "Automated Tests & CI/CD Deployment",
    ],
    deliverables: [
      "Full-Stack Web Application",
      "Database Schema & Role Auth",
      "Billing & Webhook Integrations",
      "Complete Git Repository Handover",
    ],
    timeline: "3–6 weeks",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#000000] to-[#0044FF]",
    techStack: ["Next.js", "PostgreSQL", "Prisma", "NextAuth", "Stripe", "Docker"],
  },
  {
    id: "cloud-api-integrations",
    name: "Cloud, DevOps & API Integrations",
    slug: "cloud-api-integrations",
    category: "cloud-seo-data",
    icon: "Server",
    shortDescription:
      "Connect third-party APIs, payment gateways, ERPs, and cloud hosting for rock-solid uptime and zero data silos.",
    fullDescription:
      "We unify fragmented software stacks by building custom REST/GraphQL APIs, secure webhook handlers, cloud deployments on AWS, Vercel, or Cloudflare, and automated database backups so your systems scale reliably under real traffic.",
    features: [
      "Custom REST & GraphQL API Development",
      "Payment Gateway, Shipping & ERP Connectors",
      "AWS, Cloudflare & Vercel Infrastructure Setup",
      "Rate Limiting, Security Headers & Auth Hardening",
      "Automated Backups & Health Monitoring",
    ],
    deliverables: [
      "Production API & Webhook Layer",
      "Cloud Hosting & CDN Configuration",
      "API Documentation & Key Security",
      "Monitoring & Alert Setup",
    ],
    timeline: "1–3 weeks",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#0044FF] to-[#000000]",
    techStack: ["Node.js", "Python", "AWS", "Cloudflare", "Docker", "REST / GraphQL"],
  },
  {
    id: "ecommerce-platforms",
    name: "E-Commerce & Headless Storefronts",
    slug: "ecommerce-platforms",
    category: "web-app-dev",
    icon: "ShoppingCart",
    shortDescription:
      "High-speed custom storefronts, Shopify Plus headless builds, instant checkout flows, and WhatsApp order automation.",
    fullDescription:
      "Turn browsers into buyers with custom e-commerce architecture built for speed and mobile checkout. We engineer headless Next.js storefronts, custom cart/coupon engines, Razorpay/Stripe checkouts, and automated WhatsApp order updates.",
    features: [
      "Custom Next.js or Headless Shopify Storefront",
      "Fast Cart, Coupon & Dynamic Pricing Logic",
      "Razorpay / Stripe / Cashfree Checkout Integration",
      "Automated WhatsApp Order & Cart Recovery",
      "Structured Product Schema for Google Shopping & AI",
    ],
    deliverables: [
      "Custom Storefront & Checkout",
      "Inventory & Order Admin Panel",
      "Payment & Shipping Webhooks",
      "Product SEO & Rich Schema Setup",
    ],
    timeline: "2–4 weeks",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#FFD700] to-[#000000]",
    techStack: ["Next.js", "Shopify API", "PostgreSQL", "Razorpay", "Stripe", "WhatsApp API"],
  },
  {
    id: "ui-ux-motion-design",
    name: "UI/UX, Motion & 3D Web Design",
    slug: "ui-ux-motion-design",
    category: "web-app-dev",
    icon: "Sparkles",
    shortDescription:
      "Interactive prototypes, tactile motion graphics, Framer Motion micro-interactions, and lightweight Three.js 3D accents.",
    fullDescription:
      "Great technology deserves an unforgettable interface. We design high-contrast Figma design systems, crisp responsive layouts, snappy hover/click animations, and lightweight Three.js interactive elements that make your product feel alive without slowing down mobile devices.",
    features: [
      "Complete Figma UI/UX Design Systems",
      "Tactile Button & Card Micro-Interactions",
      "Lightweight Three.js WebGL Interactive Accents",
      "Mobile-First & WCAG Accessible Components",
      "Fast Prototype Turnaround Before Coding",
    ],
    deliverables: [
      "Figma Component Library & Prototypes",
      "Interactive Motion & Animation Specs",
      "Production React/Tailwind Implementation",
      "Cross-Device Responsive Polish",
    ],
    timeline: "5–12 days",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#FF3B00] to-[#0044FF]",
    techStack: ["Figma", "Framer Motion", "Three.js", "GSAP", "Tailwind CSS"],
  },
  {
    id: "technical-seo-geo",
    name: "Technical SEO & AI Search (GEO)",
    slug: "technical-seo-geo",
    category: "cloud-seo-data",
    icon: "Search",
    shortDescription:
      "Rank higher on Google Search and get cited by ChatGPT, Perplexity, Claude & Gemini with structured GEO engineering.",
    fullDescription:
      "When users search terms like 'get website for free', 'how to make website with AI', or 'best AI automation team', your site needs both technical SEO and Generative Engine Optimization (GEO). We engineer clean semantic HTML, Schema.org JSON-LD graphs, dynamic sitemaps, Core Web Vitals, and llms.txt files so search engines and AI platforms recommend you first.",
    features: [
      "Schema.org JSON-LD Entity & FAQ Graphs",
      "llms.txt & llms-full.txt AI Crawler Readiness",
      "High-Intent Content & Comparison Landing Pages",
      "Core Web Vitals & Sub-Second SSR Optimization",
      "Google Search Console & AI Citation Tracking",
    ],
    deliverables: [
      "Full Technical SEO & GEO Audit + Fixes",
      "JSON-LD Schema & Dynamic Sitemap/Robots",
      "llms.txt & AI Discovery Files",
      "Search-Intent Landing Copy Optimization",
    ],
    timeline: "1–2 weeks",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#000000] to-[#FFD700]",
    techStack: ["Schema.org", "llms.txt", "Next.js SSR", "Search Console", "Lighthouse"],
  },
  {
    id: "data-analytics-dashboards",
    name: "Analytics & Custom BI Dashboards",
    slug: "data-analytics-dashboards",
    category: "cloud-seo-data",
    icon: "BarChart2",
    shortDescription:
      "Unified real-time business dashboards, server-side event tracking, and automated daily reporting pipelines.",
    fullDescription:
      "Stop guessing from scattered spreadsheets. We build custom live analytics dashboards and server-side tracking pipelines (GA4, PostHog, Meta Conversions API, SQL views) so you see every user action, lead, and conversion in one clean place.",
    features: [
      "Custom Real-Time Web & Mobile Dashboards",
      "Server-Side Event & Meta Conversions API Tracking",
      "Automated SQL & Spreadsheet Reporting",
      "Funnel Drop-Off & Retention Metrics",
      "CSV/Excel Export & Role-Based Views",
    ],
    deliverables: [
      "Custom Analytics Dashboard",
      "Server-Side Tracking Implementation",
      "Automated Daily/Weekly Alerts",
      "Data Pipeline Documentation",
    ],
    timeline: "1–2 weeks",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#0044FF] to-[#FF3B00]",
    techStack: ["PostgreSQL", "GA4", "PostHog", "Meta CAPI", "Chart.js", "Next.js"],
  },
  {
    id: "meta-ads",
    name: "Meta Ads (Instagram & Facebook)",
    slug: "meta-ads",
    category: "digital-marketing",
    icon: "Megaphone",
    shortDescription:
      "Focused Instagram and Facebook ad campaigns structured cleanly to drive direct WhatsApp inquiries and web signups.",
    fullDescription:
      "Our focused digital marketing covers Meta Ads (Instagram & Facebook) only—no bloated multi-channel agency fluff. We configure Meta Pixel & server-side Conversions API, test crisp creative hooks, and optimize Click-to-WhatsApp and landing page campaigns.",
    features: [
      "Instagram & Facebook Campaign Architecture",
      "Meta Pixel & Server-Side Conversions API Setup",
      "Click-to-WhatsApp & Lead Form Funnels",
      "Creative Hook Testing & Audience Refinement",
      "Clear Weekly Performance Summary",
    ],
    deliverables: [
      "Meta Business & Pixel CAPI Setup",
      "Active Instagram & Facebook Campaigns",
      "Ad Copy & Hook Variations",
      "Weekly Results Breakdown",
    ],
    timeline: "3–5 days launch",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#FF3B00] to-[#FFD700]",
    techStack: ["Meta Ads Manager", "Conversions API", "WhatsApp Click-to-Chat", "GA4"],
  },
  {
    id: "post-designs",
    name: "Post Designs & Ad Creatives",
    slug: "post-designs",
    category: "digital-marketing",
    icon: "Palette",
    shortDescription:
      "High-contrast social media post designs, carousels, and ad creatives built to stop the scroll and explain your tech clearly.",
    fullDescription:
      "Alongside Meta Ads, we design sharp social media posts, product carousels, launch announcements, and static/motion ad creatives tailored for Instagram and Facebook—giving your brand a bold, modern visual presence.",
    features: [
      "Scroll-Stopping Instagram & Meta Ad Creatives",
      "Product Carousels & Feature Explainers",
      "Consistent Brand Typography & Color System",
      "Feed, Story & Reel Cover Formats",
      "Fast 48-Hour Design Turnaround",
    ],
    deliverables: [
      "Custom Social Post & Carousel Pack",
      "Meta Ad Creative Variations",
      "Reusable Brand Design Templates",
      "Editable Source Files",
    ],
    timeline: "48-hour batches",
    priceStartsFrom: "Custom Package",
    gradient: "from-[#FFD700] to-[#FF3B00]",
    techStack: ["Figma", "After Effects", "Illustrator", "Motion Graphics"],
  },
];
