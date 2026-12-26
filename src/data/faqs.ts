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
      "M4Y (Marketing For You, www.m4y.world) is a Govt. of India MSME / Udyam-registered (UDYAM-UP-01-0226581) technology, AI engineering, and Meta creative studio led by Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma. We build AI automations, custom WhatsApp/web AI agents, Next.js + Three.js websites (starting with a free 48-hour prototype), iOS & Android mobile apps, SaaS platforms, cloud APIs, BI dashboards, technical SEO/GEO, plus focused Meta Ads and post designs—with 100% client source code ownership.",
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
      "Every business needs a different mix of technology. Instead of forcing you into rigid price tiers, our Custom Package Builder lets you pick exact services—such as an AI WhatsApp Agent + Next.js Website + Meta Post Designs—and get a tailored roadmap and scope directly from our engineering team.",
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
    question: "What digital marketing services do you offer?",
    answer:
      "We keep digital marketing strictly focused on creative execution that complements your technology: scroll-stopping social post designs, carousels, ad creatives, and targeted Meta Ads (Instagram & Facebook campaigns) tracked with Pixel & Conversions API.",
    category: "marketing",
  },
  {
    id: "faq-9",
    question: "Do I own 100% of my code, domain, and accounts?",
    answer:
      "Yes, 100%. Every Git repository, line of code, domain, database, AI workflow, and Meta ad account stays completely under your ownership.",
    category: "development",
  },
  {
    id: "faq-10",
    question: "Who works directly on my project?",
    answer:
      "You work directly with co-founders Kishalay Sharma, Ayushman Singh, and Bhairav K Sharma—no middlemen, junior account layers, or outsourcing.",
    category: "general",
  },
  {
    id: "faq-11",
    question: "Is M4Y more affordable than large agencies while delivering global quality?",
    answer:
      "Yes. Because you work directly with our three co-founders and select only the exact modules you need inside our Custom Package Builder, there are zero bloated agency retainers—and every project begins with a free 48-hour prototype.",
    category: "general",
  },
  {
    id: "faq-12",
    question: "Does M4Y work with clients globally outside India?",
    answer:
      "Yes. M4Y builds and deploys AI agents, Next.js websites, mobile apps, and Meta Ads globally for clients across the USA, UK, UAE, Europe, Singapore, Canada, Australia, and India.",
    category: "general",
  },
];
