export const businessRegistration = {
  brandName: "M4Y — Marketing For You",
  legalName: "Marketing For You (M4Y)",
  domain: "https://www.m4y.world",
  tagline: "Custom Websites, Software Products & AI Agents.",
  positioning:
    "M4Y (Marketing For You) is a pure technology and software engineering studio (not a marketing agency). We build custom software & SaaS products, high-speed Next.js websites (free 48-hour prototype), iOS & Android mobile apps, custom AI agents, and Technical SEO / GEO.",
  udyamRegistered: true,
  udyamBadgeLabel: "MSME · Udyam Registered Enterprise (Govt. of India)",
  /**
   * Public Udyam Registration Number (MSME Govt. of India).
   * Can be overridden via NEXT_PUBLIC_UDYAM_NUMBER if needed.
   */
  udyamNumber: process.env.NEXT_PUBLIC_UDYAM_NUMBER?.trim() || "UDYAM-UP-01-0226581",
  /**
   * Google Business Profile direct review & profile links.
   * Can be overridden via NEXT_PUBLIC_GOOGLE_REVIEW_URL / NEXT_PUBLIC_GOOGLE_PROFILE_URL.
   */
  googleReviewUrl:
    process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL?.trim() ||
    "https://g.page/r/CcH66HLvZv8TEBM/review",
  googleProfileUrl: process.env.NEXT_PUBLIC_GOOGLE_PROFILE_URL?.trim() || "",
  email: "support.m4y@gmail.com",
  whatsappNumber: "+91 92587 35381",
  whatsappHref: "https://wa.me/919258735381",
  locationLabel: "India · Remote & Global",
} as const;
