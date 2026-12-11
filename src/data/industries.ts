export interface IndustryPage {
  slug: string;
  /** Plural audience, e.g. "Salons & Spas" */
  name: string;
  /** Singular noun used in sentences */
  noun: string;
  /** Main conversion action for this audience */
  goal: string;
  pains: [string, string, string];
  features: [string, string, string];
  faq: { q: string; a: string };
}

export const industryPages: IndustryPage[] = [
  {
    slug: "salons-and-spas",
    name: "Salons & Spas",
    noun: "salon or spa",
    goal: "online and WhatsApp bookings",
    pains: [
      "Walk-in dependence and missed calls while staff are with clients",
      "Instagram looks great but has no booking path",
      "Local searches like 'salon near me' go to competitors with better pages",
    ],
    features: [
      "Service menu with prices and one-tap WhatsApp booking",
      "Before/after gallery that loads fast on mobile",
      "Google Business-ready schema so you appear in local results",
    ],
    faq: {
      q: "Can customers book my salon appointments on the website?",
      a: "Yes. We add a booking form or WhatsApp click-to-chat on every service, and an AI agent can answer price and slot questions after hours.",
    },
  },
  {
    slug: "restaurants-and-cafes",
    name: "Restaurants & Cafes",
    noun: "restaurant or cafe",
    goal: "table reservations and direct orders",
    pains: [
      "Paying heavy commissions to delivery aggregators",
      "PDF menus that are slow and unreadable on phones",
      "No way to collect customer contacts for repeat visits",
    ],
    features: [
      "Fast mobile menu with categories and photos",
      "WhatsApp ordering and reservation links",
      "Restaurant schema with hours, cuisine and location for search",
    ],
    faq: {
      q: "Can a restaurant website reduce delivery-app commissions?",
      a: "It can shift repeat customers to direct ordering by WhatsApp or your own page, so you keep the margin the aggregator would take.",
    },
  },
  {
    slug: "doctors-and-clinics",
    name: "Doctors & Clinics",
    noun: "clinic",
    goal: "appointment requests",
    pains: [
      "Patients cannot find timings, doctors or services quickly",
      "Phone lines busy during consultation hours",
      "Trust is built on reviews and credentials that are not shown online",
    ],
    features: [
      "Doctor profiles with qualifications and specialties",
      "Appointment request form with WhatsApp confirmation",
      "MedicalBusiness schema and clear contact details for local search",
    ],
    faq: {
      q: "Is a clinic website allowed to show patient reviews?",
      a: "Follow your local medical advertising rules. We structure the page so approved testimonials and credentials can be shown compliantly.",
    },
  },
  {
    slug: "real-estate-agents",
    name: "Real Estate Agents",
    noun: "real estate business",
    goal: "qualified property enquiries",
    pains: [
      "Listings buried on portals where competitors sit beside you",
      "Enquiries arrive with no budget or location detail",
      "Slow follow-up loses buyers to the first agent who replies",
    ],
    features: [
      "Fast listing pages with galleries, maps and enquiry forms",
      "AI agent that asks budget and location, then books site visits",
      "Lead capture straight to WhatsApp and Google Sheets or CRM",
    ],
    faq: {
      q: "Can I list properties without paying portal fees?",
      a: "Yes. Your own site can host listings and rank for local searches, with enquiries routed directly to you.",
    },
  },
  {
    slug: "coaching-and-education",
    name: "Coaching Institutes & Tutors",
    noun: "coaching or education business",
    goal: "demo-class sign-ups",
    pains: [
      "Parents search locally and judge by what they find online",
      "Results and faculty are shared only by word of mouth",
      "Admissions queries repeat all day on the phone",
    ],
    features: [
      "Course pages with fees, batches and faculty",
      "Demo-class booking form with WhatsApp reminders",
      "FAQ and chatbot that handles common admission questions",
    ],
    faq: {
      q: "Can the website handle admission enquiries automatically?",
      a: "An AI agent trained on your course and fee details can answer common questions and collect student details around the clock.",
    },
  },
  {
    slug: "gyms-and-fitness-studios",
    name: "Gyms & Fitness Studios",
    noun: "gym or fitness studio",
    goal: "free-trial sign-ups",
    pains: [
      "Seasonal membership dips with no steady lead source",
      "Class schedules and pricing live only in Instagram posts",
      "Trial requests go unanswered outside opening hours",
    ],
    features: [
      "Class timetable and membership plans in one fast page",
      "Free-trial form that notifies you on WhatsApp instantly",
      "Local SEO pages for each area you serve",
    ],
    faq: {
      q: "How does a website help a gym get more members?",
      a: "It captures local searches, shows plans and schedules clearly, and turns visitors into trial bookings with a single tap.",
    },
  },
  {
    slug: "lawyers-and-ca-firms",
    name: "Lawyers & CA Firms",
    noun: "law or accounting practice",
    goal: "consultation requests",
    pains: [
      "Clients search by problem, such as 'GST notice help', not by firm name",
      "Credibility signals are missing online",
      "Generic websites look identical to every competitor",
    ],
    features: [
      "Practice-area pages written around real client questions",
      "Consultation booking with document checklist",
      "LegalService schema, author profiles and FAQ markup",
    ],
    faq: {
      q: "Can a professional-services site rank for problem-based searches?",
      a: "Yes. Dedicated pages answering specific client questions are the most reliable way to rank and to be quoted by AI assistants.",
    },
  },
  {
    slug: "photographers-and-creatives",
    name: "Photographers & Creatives",
    noun: "photography or creative business",
    goal: "project enquiries",
    pains: [
      "Heavy galleries make slow sites that Google ranks lower",
      "Portfolio on social platforms that you do not control",
      "Enquiries lack date, budget and project detail",
    ],
    features: [
      "Optimized image galleries that stay fast",
      "Packages page and structured enquiry form",
      "Portfolio schema and image SEO for search visibility",
    ],
    faq: {
      q: "Will large photo galleries slow my website down?",
      a: "Not when images are properly sized, lazy-loaded and served in modern formats, which we do by default.",
    },
  },
  {
    slug: "ecommerce-and-d2c-brands",
    name: "E-commerce & D2C Brands",
    noun: "online store",
    goal: "orders and repeat customers",
    pains: [
      "Marketplace fees and no ownership of customer data",
      "Slow product pages that waste ad spend",
      "Abandoned carts with no automated follow-up",
    ],
    features: [
      "Fast product pages with Product schema for rich results",
      "WhatsApp order updates and abandoned-cart nudges",
      "Meta Pixel plus Conversions API for accurate ad tracking",
    ],
    faq: {
      q: "Should a D2C brand have its own site as well as marketplaces?",
      a: "Yes. Your own store gives you customer data, better margins and a place to send ad traffic that you control.",
    },
  },
  {
    slug: "startups-and-saas",
    name: "Startups & SaaS",
    noun: "startup",
    goal: "waitlist and demo sign-ups",
    pains: [
      "Landing page changes wait on engineering time",
      "Docs and comparison pages that capture search demand do not exist",
      "No clear path from visitor to demo or trial",
    ],
    features: [
      "Next.js marketing site that ships with your product",
      "Comparison, pricing and docs pages built to rank",
      "Event tracking for sign-up funnels and AI assistant for sales questions",
    ],
    faq: {
      q: "Why build a startup site in Next.js instead of a no-code tool?",
      a: "Server-rendered pages load fast, rank well and can share components and APIs with your product, at the cost of needing developer help.",
    },
  },
];

export function getIndustryPage(slug: string) {
  return industryPages.find((i) => i.slug === slug);
}
