import { Metadata } from "next";
import SolutionLandingTemplate from "@/components/shared/SolutionLandingTemplate";
import { getSiteUrl } from "@/lib/site-url";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo-schema";

const pagePath = "/solutions/app-development";

export const metadata: Metadata = {
  title: "iOS & Android Mobile App Development Agency (React Native & Flutter)",
  description:
    "M4Y builds production iOS & Android mobile apps with OTP authentication, Razorpay/Stripe payments, push notifications, AI assistants, and App Store / Google Play deployment.",
  keywords: [
    "app development agency India",
    "iOS Android mobile app developer",
    "React Native Flutter development",
    "custom business mobile app",
    "M4Y Marketing For You",
  ],
  alternates: { canonical: `${getSiteUrl()}${pagePath}` },
  openGraph: {
    title: "Mobile App Development (iOS & Android) | M4Y",
    description:
      "Ship fast React Native & Flutter apps with cloud backends, payments, push alerts, and live AI workflows.",
    url: `${getSiteUrl()}${pagePath}`,
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "M4Y" }],
  },
};

const faqs = [
  {
    q: "Do you build for both iPhone (iOS) and Android from one codebase?",
    a: "Yes. Using React Native (Expo) or Flutter paired with a Node.js/PostgreSQL cloud backend, we launch on both the Apple App Store and Google Play cleanly without double engineering time.",
  },
  {
    q: "Can our mobile app include OTP login, payments, and WhatsApp alerts?",
    a: "Yes. Every app we build supports phone OTP or OAuth login, Razorpay/Stripe checkout, Firebase push notifications, and real-time WhatsApp order/booking updates.",
  },
  {
    q: "Do we get the full source code and store accounts?",
    a: "Yes, 100%. All GitHub code, APIs, cloud databases, and Apple/Google developer console releases stay under your ownership.",
  },
];

export default function AppDevelopmentSolutionPage() {
  const schemas = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/services" },
      { name: "Mobile App Development", path: pagePath },
    ]),
    buildServiceJsonLd({
      name: "iOS & Android Mobile App Development",
      description:
        "Cross-platform React Native & Flutter mobile apps with OTP login, payments, push notifications, and custom backends.",
      path: pagePath,
      serviceType: "Mobile App Development",
    }),
    buildFaqJsonLd(faqs),
  ];

  return (
    <SolutionLandingTemplate
      badge="MOBILE APP ENGINEERING · iOS & ANDROID"
      headline="Custom Mobile Apps."
      highlight="Both Stores. One Team."
      intro="Ship fast, responsive iOS & Android mobile apps backed by scalable cloud APIs, Razorpay/Stripe payments, push notifications, and optional AI copilots—engineered cleanly from prototype to app stores."
      heroBg="bg-[#FFD700]"
      primaryCtaText="Plan Your Mobile App"
      primaryCtaHref="/book-call"
      packagePreselect="App Development (iOS & Android),Cloud, DevOps & API Integrations"
      highlights={[
        {
          title: "React Native & Flutter Speed",
          desc: "One clean codebase compiling natively to iOS and Android—cutting build timelines in half while keeping 60fps UX.",
        },
        {
          title: "Payments, OTP & Push Alerts",
          desc: "Production-tested Razorpay/Stripe checkout, phone/Google login, Firebase Cloud Messaging, and real-time sync.",
        },
        {
          title: "Full Store Publishing Support",
          desc: "We guide App Store Connect and Google Play Console review through clean release with full repository ownership.",
        },
      ]}
      comparisonTitle="Outsourced Slow Agencies vs. M4Y Direct App Engineering"
      comparisonLeftLabel="Traditional Slow Agencies"
      comparisonRightLabel="M4Y App Studio"
      comparisonRows={[
        {
          feature: "Communication Layer",
          generic: "Non-technical sales reps & middlemen",
          m4y: "Direct collaboration with our mobile engineering team",
        },
        {
          feature: "Backend & Admin Dashboard",
          generic: "Charged separately with hidden add-ons",
          m4y: "Clean REST/GraphQL API + Admin portal included",
        },
        {
          feature: "AI & WhatsApp Integration",
          generic: "Static screens only",
          m4y: "Built-in AI search, chat & WhatsApp alerts",
        },
      ]}
      stepsTitle="How We Launch Your App"
      steps={[
        {
          name: "Architecture & UI Wireframe",
          text: "Define user roles, screens, payment gateway, and database schema in one focused kickoff.",
        },
        {
          name: "Weekly TestFlight & APK Builds",
          text: "Test real builds on your own iPhone and Android devices every week—never wait months to touch the app.",
        },
        {
          name: "App Store & Play Store Release",
          text: "Ship live to both stores with crash monitoring, analytics, and complete code handoff.",
        },
      ]}
      faqs={faqs}
      schemas={schemas}
    />
  );
}
