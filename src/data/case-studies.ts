export interface CaseStudyResult {
  metric: string;
  before: string;
  after: string;
  improvement: string;
}

export interface ChartData {
  labels: string[];
  revenue: number[];
  leads: number[];
}

export interface CaseStudy {
  id: string;
  title: string;
  slug: string;
  client: string;
  industry: string;
  thumbnail: string;
  challenge: string;
  solution: string;
  approach: string[];
  timeline: string;
  services: string[];
  results: CaseStudyResult[];
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialRole: string;
  roi: string;
  chartData: ChartData;
  tags: string[];
  gradient: string;
}

export const caseStudies: CaseStudy[] = [
  {
    id: "cs-1",
    title: "24/7 WhatsApp AI Agent & CRM Automation Engine",
    slug: "ai-support-whatsapp-agent",
    client: "Service & Consultation Studio",
    industry: "AI Agents & Automation",
    thumbnail: "/agency-office.png",
    challenge:
      "Incoming WhatsApp and website inquiries waited hours for manual replies, causing prospects to drop off before booking a call or receiving service details.",
    solution:
      "M4Y built a custom RAG-powered AI agent connected to WhatsApp Cloud API, Google Calendar, and a live CRM sheet to answer questions in seconds and book qualified calls automatically.",
    approach: [
      "Indexed service docs, pricing rules, and FAQs into a structured vector knowledge base",
      "Connected WhatsApp Cloud API webhooks to an LLM agent with deterministic guardrails",
      "Automated calendar slot checking and instant booking confirmation messages",
      "Synced every qualified inquiry into a live spreadsheet and founder alert feed",
    ],
    timeline: "10 days",
    services: ["AI Agents Build", "AI Automations"],
    results: [
      { metric: "First Response Time", before: "3.5 hours", after: "< 3 seconds", improvement: "Instant 24/7" },
      { metric: "Call Booking Completion", before: "18%", after: "64%", improvement: "3.5x Lift" },
      { metric: "Manual Follow-Up Hours", before: "15 hrs/wk", after: "1 hr/wk", improvement: "93% Saved" },
    ],
    testimonialQuote:
      "Our inquiries now get accurate answers and booked slots even at midnight—without anyone manually copying messages into spreadsheets.",
    testimonialAuthor: "Operations Lead",
    testimonialRole: "Partner Client",
    roi: "24/7 Autonomous Ops",
    chartData: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      revenue: [18, 34, 51, 64],
      leads: [40, 85, 130, 190],
    },
    tags: ["AI Agents", "WhatsApp API", "Automation"],
    gradient: "from-[#14B8A6] to-[#0D9488]",
  },
  {
    id: "cs-2",
    title: "Interactive 3D Next.js Platform & Booking Portal",
    slug: "nextjs-3d-web-platform",
    client: "D2C & Tech Brand Launch",
    industry: "Website Development",
    thumbnail: "/agency-office.png",
    challenge:
      "A generic slow template website failed to explain a technical product clearly, resulting in high bounce rates and poor visibility in Google and AI search answers.",
    solution:
      "We engineered a custom Next.js + Three.js interactive site with clear service architecture, structured Schema.org + llms.txt indexing, and one-tap inquiry flows.",
    approach: [
      "Rebuilt frontend in Next.js App Router with lightweight GPU-friendly Three.js scenes",
      "Simplified navigation and enlarged action cards so visitors find buttons effortlessly",
      "Added structured JSON-LD Schema, sitemap, and llms.txt for Google & AI discovery",
      "Integrated direct WhatsApp and booking endpoints with instant backup logging",
    ],
    timeline: "14 days",
    services: ["Website Development", "AI Automations"],
    results: [
      { metric: "Lighthouse Performance", before: "54", after: "96+", improvement: "Sub-1s Load" },
      { metric: "Visitor-to-Inquiry Rate", before: "1.4%", after: "4.6%", improvement: "3.2x Lift" },
      { metric: "Search & AI Indexing", before: "Unstructured", after: "Full Schema + GEO", improvement: "Indexed" },
    ],
    testimonialQuote:
      "Visitors actually understand what we build within 5 seconds now, and the interactive 3D showcase sets us apart immediately.",
    testimonialAuthor: "Product Founder",
    testimonialRole: "Tech Startup",
    roi: "3.2x More Inquiries",
    chartData: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      revenue: [14, 24, 38, 46],
      leads: [25, 55, 95, 140],
    },
    tags: ["Next.js", "Three.js", "SEO & GEO"],
    gradient: "from-[#14B8A6] to-[#38BDF8]",
  },
  {
    id: "cs-3",
    title: "Cross-Platform Mobile App & Cloud Ordering API",
    slug: "cross-platform-mobile-app",
    client: "Multi-Outlet Commerce Brand",
    industry: "App Development",
    thumbnail: "/agency-office.png",
    challenge:
      "Relying solely on third-party aggregator apps meant high commissions and zero direct relationship with repeat customers.",
    solution:
      "M4Y developed a cross-platform iOS & Android mobile app with instant OTP login, live order tracking, Razorpay checkout, and automated WhatsApp order updates.",
    approach: [
      "Designed a clean mobile-first ordering flow in Figma and built with React Native",
      "Engineered a PostgreSQL + Node.js API for real-time menu, cart, and coupon logic",
      "Integrated payment webhooks and automated WhatsApp order status notifications",
      "Shipped both iOS and Android builds with an intuitive owner web dashboard",
    ],
    timeline: "5 weeks",
    services: ["App Development", "AI Automations"],
    results: [
      { metric: "Checkout Time", before: "3.2 mins", after: "38 secs", improvement: "5x Faster" },
      { metric: "Direct Repeat Orders", before: "12%", after: "44%", improvement: "3.6x Lift" },
      { metric: "Platform Commissions", before: "28%", after: "2%", improvement: "92% Saved" },
    ],
    testimonialQuote:
      "Having our own fast mobile app plus automated WhatsApp receipts turned one-time buyers into direct repeat customers.",
    testimonialAuthor: "Managing Partner",
    testimonialRole: "Retail Brand",
    roi: "Owned Mobile Channel",
    chartData: {
      labels: ["Month 1", "Month 2", "Month 3", "Month 4"],
      revenue: [12, 22, 35, 44],
      leads: [300, 750, 1400, 2200],
    },
    tags: ["Mobile App", "React Native", "Cloud API"],
    gradient: "from-[#F97316] to-[#F59E0B]",
  },
  {
    id: "cs-4",
    title: "Custom SaaS Operations Portal & Billing Engine",
    slug: "custom-saas-billing-portal",
    client: "B2B Operations Team",
    industry: "Custom SaaS & Software",
    thumbnail: "/agency-office.png",
    challenge:
      "Managing client onboarding, role-based access, subscriptions, and invoices across disconnected spreadsheets created manual errors and delayed approvals.",
    solution:
      "We engineered a custom multi-tenant SaaS web application in Next.js and PostgreSQL with role-based permissions, automated Razorpay/Stripe billing webhooks, and live SQL reporting.",
    approach: [
      "Designed a multi-tenant PostgreSQL + Prisma schema with strict role permissions",
      "Built custom admin and client dashboards in Next.js App Router",
      "Integrated automated invoice generation and Stripe/Razorpay webhook sync",
      "Added server-side audit logging, automated CSV exports, and CI checks",
    ],
    timeline: "4 weeks",
    services: ["Custom SaaS & Web Platforms", "Cloud, DevOps & API Integrations"],
    results: [
      { metric: "Manual Admin Hours", before: "22 hrs/wk", after: "2 hrs/wk", improvement: "91% Automated" },
      { metric: "Onboarding Time", before: "3 days", after: "4 minutes", improvement: "Self-Serve" },
      { metric: "System Uptime & Speed", before: "Spreadsheet lag", after: "99.9% / <300ms", improvement: "Production Grade" },
    ],
    testimonialQuote:
      "Replacing six manual spreadsheets with one custom SaaS portal gave our team real-time control and saved hours every single day.",
    testimonialAuthor: "Operations Director",
    testimonialRole: "B2B Software Client",
    roi: "91% Ops Automated",
    chartData: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      revenue: [20, 42, 68, 91],
      leads: [45, 95, 160, 240],
    },
    tags: ["Custom SaaS", "PostgreSQL", "Cloud API"],
    gradient: "from-[#0044FF] to-[#000000]",
  },
];
