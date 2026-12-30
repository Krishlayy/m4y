export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: "general" | "ai" | "development" | "marketing" | "seo";
}

export const faqs: FAQ[] = [
  {
    id: "faq-3",
    question: "What is M4Y (Marketing For You) and what does m4y.world build?",
    answer:
      "M4Y (domain www.m4y.world) kept 'Marketing For You' as our founding brand name, while operating strictly as a technology and software engineering studio (Govt. of India MSME Udyam Registered: UDYAM-UP-01-0226581). We no longer offer ad or marketing retainers—our sole focus is building custom websites (starting with a free 48-hour interactive prototype), custom software & SaaS products, iOS & Android mobile apps, AI agents, workflow automations, cloud APIs, and Technical SEO / GEO with 100% client source code ownership.",
    category: "general",
  },
  {
    id: "faq-1",
    question: "Can I get a website for free or test a prototype before committing?",
    answer:
      "Many founders search 'get website for free' and end up stuck on slow, generic free builders with poor Google SEO and locked-in branding. At M4Y (Marketing For You), we build a FREE 48-hour interactive website prototype so you can see your real custom design before moving to full Next.js production.",
    category: "seo",
  },
  {
    id: "faq-2",
    question: "How to make a website with AI—and when should an engineering team build it?",
    answer:
      "AI website generators can mock up a quick static page, but they rarely handle real authentication, PostgreSQL databases, WhatsApp API automation, technical Schema.org SEO, or fast Core Web Vitals. M4Y combines AI speed with real Next.js, TypeScript, and Three.js engineering so your website ranks on Google and gets cited across AI platforms.",
    category: "seo",
  },
  {
    id: "faq-4",
    question: "How does your Custom Package Builder work instead of fixed pricing?",
    answer:
      "Every project needs a different mix of software. Instead of rigid price tiers, our Custom Package Builder lets you pick exact engineering modules—such as a Custom AI Agent + Next.js Website + SaaS Portal—and receive a tailored roadmap and scope directly from our team.",
    category: "general",
  },
  {
    id: "faq-5",
    question: "What kind of AI automations and AI agents do you build?",
    answer:
      "We build 24/7 WhatsApp and website AI agents trained on your company docs (RAG), AI appointment booking and lead qualification bots, voice/receptionist agents, and workflow automations connecting WhatsApp, CRMs, Google Sheets, Notion, Slack, and custom REST/GraphQL APIs.",
    category: "ai",
  },
  {
    id: "faq-6",
    question: "How do you get websites listed on Google, ChatGPT, Perplexity & Gemini?",
    answer:
      "We implement both technical SEO and Generative Engine Optimization (GEO): clean server-rendered Next.js HTML, Schema.org JSON-LD entity and FAQ graphs, XML sitemaps, Core Web Vitals optimization, and dedicated llms.txt / llms-full.txt files so AI crawlers and search engines accurately recommend your brand.",
    category: "seo",
  },
  {
    id: "faq-7",
    question: "Do you build mobile apps for both iOS and Android?",
    answer:
      "Yes. We build cross-platform mobile apps (React Native / Flutter) for iOS and Android with OTP/OAuth authentication, Razorpay/Stripe payments, push notifications, cloud databases, and App Store / Google Play deployment.",
    category: "development",
  },
  {
    id: "faq-8",
    question: "Do you still run marketing campaigns or social media management?",
    answer:
      "No. Although we kept Marketing For You (M4Y) as our brand name, we transitioned purely into software engineering and AI systems. Our team focuses 100% on custom software products, high-speed Next.js websites, mobile apps, AI agents, and technical SEO/GEO.",
    category: "general",
  },
  {
    id: "faq-9",
    question: "Do I own 100% of my code, domain, and cloud accounts?",
    answer:
      "Yes, 100%. Every Git repository, line of code, domain, database, cloud deployment, and AI workflow stays completely under your ownership.",
    category: "development",
  },
  {
    id: "faq-10",
    question: "Who builds my website, software product, or AI agent?",
    answer:
      "Your project is scoped, designed, and engineered directly by M4Y's dedicated engineering team—no outsourcing chains or non-technical middlemen.",
    category: "general",
  },
  {
    id: "faq-11",
    question: "Is M4Y more cost-effective than traditional software agencies?",
    answer:
      "Yes. Because you work directly with our engineers and choose only the exact software, website, or AI modules you need inside our Custom Package Builder, there are zero bloated retainers—and every web build starts with a free 48-hour interactive prototype.",
    category: "general",
  },
  {
    id: "faq-12",
    question: "Does M4Y work with clients globally outside India?",
    answer:
      "Yes. M4Y builds and deploys AI agents, custom software, Next.js websites, and mobile apps globally for clients across the USA, UK, UAE, Europe, Singapore, Canada, Australia, and India.",
    category: "general",
  },
];
