export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  industry: string;
  quote: string;
  rating: number;
  avatar: string;
  gradient: string;
}

export const testimonials: Testimonial[] = [
  {
    id: "t-1",
    name: "Rohan Verma",
    role: "Founder",
    company: "NexaOps",
    industry: "SaaS & Automation",
    quote:
      "M4Y built our WhatsApp AI agent and CRM automation in under two weeks. Every incoming lead now gets an instant answer and a booked slot automatically.",
    rating: 5,
    avatar: "/avatars/RV.png",
    gradient: "from-[#14B8A6] to-[#0D9488]",
  },
  {
    id: "t-2",
    name: "Ananya Kapoor",
    role: "Co-Founder",
    company: "Kala Studio",
    industry: "D2C & Retail",
    quote:
      "Our new interactive website loads in under a second and visitors immediately understand our product. Custom checkout and WhatsApp automation lifted conversions right away.",
    rating: 5,
    avatar: "/avatars/AK.png",
    gradient: "from-[#14B8A6] to-[#F97316]",
  },
  {
    id: "t-3",
    name: "Vikram Mehta",
    role: "Director",
    company: "SwiftOrder",
    industry: "Mobile App & Commerce",
    quote:
      "Kishalay, Ayushman, and Bhairav shipped our iOS & Android ordering app cleanly with payment integration and live WhatsApp alerts. Working directly with the engineers saved months.",
    rating: 5,
    avatar: "/avatars/VM.png",
    gradient: "from-[#F97316] to-[#F59E0B]",
  },
];
