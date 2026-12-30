import { guides } from "./guides";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  readTime: string;
  date: string;
  featured: boolean;
  gradient: string;
  /** Optional long-form HTML. Falls back to excerpt + content when absent. */
  body?: string;
  faqs?: { q: string; a: string }[];
}

const coreBlogPosts: BlogPost[] = [
  {
    id: "blog-1",
    title: "Can You Get a Website for Free? Free Builders vs. Free 48-Hour Custom Prototype",
    slug: "get-website-for-free-vs-custom-nextjs-prototype",
    excerpt:
      "Searching how to get a website for free? Learn what free website builders hide—and how M4Y lets you preview a real custom Next.js website prototype for free in 48 hours.",
    content:
      "If you search 'get website for free', you'll find dozens of drag-and-drop tools that lock your brand onto slow subdomains, inject ads, and fail Core Web Vitals on Google. The smarter path is validating a custom design first without upfront risk. At M4Y (Marketing For You), we create a free 48-hour interactive prototype tailored to your business—then engineer the production site in Next.js with full source-code ownership, Schema.org SEO, and AI search (GEO) built in.",
    category: "Web Engineering & SEO",
    author: "Kishalay Sharma",
    readTime: "5 min read",
    date: "2026-12-01",
    featured: true,
    gradient: "from-[#FFD700] to-[#FF3B00]",
  },
  {
    id: "blog-2",
    title: "How to Make a Website with AI in 2026 (And When You Need Real Engineering)",
    slug: "how-to-make-website-with-ai-vs-custom-engineering",
    excerpt:
      "Want to know how to make a website with AI? Here is what AI site generators handle well, where they break on SEO and backend workflows, and how hybrid AI + engineering wins.",
    content:
      "AI tools can generate a landing page layout in minutes, which is great for quick brainstorming. However, real businesses quickly hit walls when they need custom APIs, WhatsApp Cloud API lead routing, PostgreSQL databases, server-rendered technical SEO, and fast interactive animations. M4Y pairs AI-accelerated prototyping with production Next.js, TypeScript, and AI agent integration so your site converts real buyers and ranks on Google and AI platforms.",
    category: "AI & Web Dev",
    author: "Bhairav K Sharma",
    readTime: "6 min read",
    date: "2026-11-22",
    featured: true,
    gradient: "from-[#0044FF] to-[#FFD700]",
  },
  {
    id: "blog-3",
    title: "GEO & Technical SEO: Getting Cited by ChatGPT, Perplexity, Gemini & Google",
    slug: "geo-technical-seo-ai-search-visibility",
    excerpt:
      "Learn how Schema.org JSON-LD graphs, llms.txt, and clean semantic architecture get your technology business recommended across Google and every major AI platform.",
    content:
      "Generative Engine Optimization (GEO) ensures AI assistants like ChatGPT, Perplexity, Claude, and Google AI Overviews accurately understand what your company builds. The blueprint: server-rendered Next.js HTML, explicit entity definitions via Schema.org JSON-LD, high-intent FAQ Q&As, clean sitemaps, and dedicated llms.txt / llms-full.txt files.",
    category: "SEO & GEO",
    author: "Ayushman Singh",
    readTime: "6 min read",
    date: "2026-11-10",
    featured: true,
    gradient: "from-[#000000] to-[#FFD700]",
  },
  {
    id: "blog-4",
    title: "How Custom AI Agents Replace Manual Support & Lead Qualification",
    slug: "custom-ai-agents-business-automation",
    excerpt:
      "Why static contact forms lose buyers—and how RAG-powered AI agents connected to WhatsApp and your calendar automate replies 24/7.",
    content:
      "Most businesses lose high-intent prospects because replies take hours instead of seconds. By combining retrieval-augmented generation (RAG) over your exact service docs with structured tool calling, a custom AI agent can answer questions, qualify project needs, and book calendar slots automatically over WhatsApp and web chat.",
    category: "AI Agents",
    author: "Kishalay Sharma",
    readTime: "5 min read",
    date: "2026-10-28",
    featured: false,
    gradient: "from-[#FF3B00] to-[#000000]",
  },
  {
    id: "blog-5",
    title: "Shipping Production iOS & Android Apps Faster with Cross-Platform Architecture",
    slug: "cross-platform-mobile-app-architecture",
    excerpt:
      "A practical breakdown of React Native, Flutter, cloud APIs, push notifications, and payment integration for modern business apps.",
    content:
      "Maintaining separate iOS and Android codebases doubles engineering time for most startups. With a unified React Native or Flutter frontend backed by a typed Node.js/PostgreSQL API, M4Y ships consistent experiences to both the App Store and Google Play in weeks instead of months.",
    category: "App Development",
    author: "Ayushman Singh",
    readTime: "6 min read",
    date: "2026-10-12",
    featured: false,
    gradient: "from-[#0044FF] to-[#FF3B00]",
  },
  {
    id: "blog-6",
    title: "Custom SaaS Platforms & Internal Business Software: Clean Architecture Guide",
    slug: "custom-saas-internal-software-architecture-guide",
    excerpt:
      "When spreadsheets and stitched no-code tools slow operations down, custom multi-tenant SaaS portals with PostgreSQL, Prisma, and role-based auth ship fast and scale cleanly.",
    content:
      "Modern businesses often outgrow off-the-shelf tools once multi-role approvals, automated billing webhooks, and custom reporting pipelines enter the picture. M4Y engineers clean Next.js + PostgreSQL software products with full source-code ownership.",
    category: "Custom Software & SaaS",
    author: "Bhairav K Sharma",
    readTime: "5 min read",
    date: "2026-09-24",
    featured: false,
    gradient: "from-[#FFD700] to-[#000000]",
  },
  {
    id: "blog-7",
    title: "Best AI Automation & AI Agent Stack for Businesses (WhatsApp, CRM & RAG)",
    slug: "best-ai-automation-agent-stack-whatsapp-crm",
    excerpt:
      "A practical comparison of n8n, custom OpenAI/Gemini/Claude tool-calling agents, and official WhatsApp Cloud API workflows for automating sales and operations.",
    content:
      "Modern AI automation goes far beyond a basic chat widget. M4Y engineers production AI pipelines linking Next.js web apps, n8n/Node.js workers, vector knowledge bases (RAG), CRM webhooks, and official WhatsApp Cloud API flows so every inquiry is qualified, answered with zero hallucination, and booked cleanly in seconds.",
    category: "AI Automation",
    author: "Kishalay Sharma",
    readTime: "6 min read",
    date: "2026-12-06",
    featured: true,
    gradient: "from-[#FF3B00] to-[#FFD700]",
  },
  {
    id: "blog-8",
    title: "Mobile App Development Blueprint: Shipping iOS & Android Apps with Clean Backends",
    slug: "mobile-app-development-blueprint-ios-android",
    excerpt:
      "Everything founders ask before building a mobile app—React Native vs Flutter, OTP login, Razorpay/Stripe payments, push alerts, and App Store launch.",
    content:
      "Shipping an iOS and Android app does not require hiring separate native teams. With React Native or Flutter backed by a typed PostgreSQL and cloud API layer, M4Y builds unified consumer and internal mobile apps with offline sync, push notifications, and fast store approval.",
    category: "App Development",
    author: "Ayushman Singh",
    readTime: "5 min read",
    date: "2026-12-09",
    featured: false,
    gradient: "from-[#0044FF] to-[#000000]",
  },
  {
    id: "blog-9",
    title: "Free Websites vs. Cheap Templates vs. Free 48H Custom Prototypes: Honest Breakdown",
    slug: "free-websites-vs-cheap-templates-custom-prototype",
    excerpt:
      "Searching for free websites or cheap website development? Learn why cheap templates hurt rankings and how M4Y validates a custom Next.js website free in 48 hours.",
    content:
      "Many founders compare 'free websites' and 'cheap website design' before launching. Free template builders restrict custom domains and embed bloated scripts that hurt Core Web Vitals and Google rankings. M4Y bridges both worlds globally: we craft a FREE 48-hour interactive prototype first, then let you pick only the modules you need via our Custom Package Builder with full Git code ownership.",
    category: "Web Engineering & SEO",
    author: "Kishalay Sharma",
    readTime: "5 min read",
    date: "2026-12-10",
    featured: true,
    gradient: "from-[#FFD700] to-[#0044FF]",
  },
  {
    id: "blog-10",
    title: "Why Global Startups Hire Pure Engineering Studios Over Marketing Agencies for Tech",
    slug: "why-global-startups-choose-pure-engineering-studios",
    excerpt:
      "How top companies build custom Next.js websites, SaaS software products, mobile apps, and AI WhatsApp agents cleanly with 100% repository ownership.",
    content:
      "Hiring a marketing agency to build software products usually ends in slow WordPress templates and outsourced code. M4Y (Marketing For You) focuses 100% on technology—custom software, AI agents, RAG chatbots, Next.js websites, and mobile apps delivered globally with zero bloat.",
    category: "Global Strategy",
    author: "Bhairav K Sharma",
    readTime: "6 min read",
    date: "2026-12-11",
    featured: true,
    gradient: "from-[#000000] to-[#FF3B00]",
  },
];

export const blogPosts: BlogPost[] = [...guides, ...coreBlogPosts];
