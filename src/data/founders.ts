export interface Socials {
  linkedin?: string;
  twitter?: string;
  instagram?: string;
}

export interface Founder {
  id: string;
  name: string;
  role: string;
  department: string;
  bio: string;
  avatar: string;
  initials: string;
  socials: Socials;
  skills: string[];
  gradient: string;
}

export const founders: Founder[] = [
  {
    id: "f-1",
    name: "Kishalay Sharma",
    role: "Co-Founder · AI Agents & Web Systems",
    department: "AI Engineering & Interactive Web",
    bio: "Architects custom AI agents, RAG knowledge systems, WhatsApp workflow automations, and fast Next.js websites engineered for Google SEO and AI search visibility.",
    avatar: "/founder-krishlay.png",
    initials: "KS",
    socials: {
      linkedin: "https://www.linkedin.com/in/kishalay-sharma-35752b223/",
      instagram: "https://www.instagram.com/m4y.agency/",
    },
    skills: ["AI Agents & RAG", "Workflow Automation", "Next.js & Three.js", "Technical SEO & GEO"],
    gradient: "from-[#CCFF00] to-[#00F0FF]",
  },
  {
    id: "f-2",
    name: "Ayushman Singh",
    role: "Co-Founder · Apps, Cloud & Meta Ads",
    department: "Mobile Apps, Backend & Creative Growth",
    bio: "Leads cross-platform iOS & Android mobile app development, cloud APIs, and database systems—while directing focused Meta Ads and post design systems.",
    avatar: "/founder-ayushman.png",
    initials: "AS",
    socials: {
      linkedin: "https://www.linkedin.com/in/ayushmansingh21/",
      instagram: "https://www.instagram.com/m4y.agency/",
    },
    skills: ["Mobile App Dev", "Cloud & APIs", "Meta Ads", "Post Design Systems"],
    gradient: "from-[#FFD700] to-[#FF3B00]",
  },
  {
    id: "f-3",
    name: "Bhairav K Sharma",
    role: "Co-Founder · Technology & Product Strategy",
    department: "Systems Architecture & Product Solutions",
    bio: "Drives M4Y's product engineering, SaaS architecture, and AI automation strategy—turning complex business workflows into fast, intuitive websites, apps, and scalable systems.",
    avatar: "/founder-bhairav.png",
    initials: "BS",
    socials: {
      linkedin: "https://www.linkedin.com/in/bhairav-k-sharma-777282288/",
      instagram: "https://www.instagram.com/m4y.agency/",
    },
    skills: ["Product Engineering", "SaaS Architecture", "AI Workflows", "Systems Strategy"],
    gradient: "from-[#00F0FF] to-[#CCFF00]",
  },
];
