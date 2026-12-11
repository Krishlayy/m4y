"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const TYPES = [
  { id: "landing", label: "Landing page", min: 8000, max: 25000 },
  { id: "business", label: "Business website (3-8 pages)", min: 20000, max: 70000 },
  { id: "ecom", label: "E-commerce store", min: 60000, max: 250000 },
  { id: "webapp", label: "Web app / SaaS portal", min: 150000, max: 800000 },
] as const;

const EXTRAS = [
  { id: "whatsapp", label: "WhatsApp lead routing", min: 3000, max: 10000 },
  { id: "ai", label: "AI chatbot / agent", min: 15000, max: 60000 },
  { id: "booking", label: "Online booking", min: 8000, max: 30000 },
  { id: "cms", label: "Blog / CMS", min: 5000, max: 20000 },
  { id: "seo", label: "Technical SEO + schema setup", min: 5000, max: 20000 },
  { id: "design", label: "Custom brand design", min: 10000, max: 40000 },
] as const;

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function WebsiteCostCalculator() {
  const [type, setType] = useState<(typeof TYPES)[number]["id"]>("business");
  const [extras, setExtras] = useState<string[]>(["seo"]);

  const { min, max } = useMemo(() => {
    const t = TYPES.find((x) => x.id === type)!;
    return EXTRAS.filter((e) => extras.includes(e.id)).reduce(
      (acc, e) => ({ min: acc.min + e.min, max: acc.max + e.max }),
      { min: t.min as number, max: t.max as number },
    );
  }, [type, extras]);

  const toggle = (id: string) =>
    setExtras((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="font-black uppercase text-sm tracking-widest mb-3">1. What are you building?</legend>
        <div className="grid sm:grid-cols-2 gap-3">
          {TYPES.map((t) => (
            <label
              key={t.id}
              className={`border-4 border-black p-4 font-bold cursor-pointer ${type === t.id ? "bg-[#FFD700]" : "bg-white"}`}
            >
              <input
                type="radio"
                name="type"
                className="sr-only"
                checked={type === t.id}
                onChange={() => setType(t.id)}
              />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-black uppercase text-sm tracking-widest mb-3">2. Add features</legend>
        <div className="grid sm:grid-cols-2 gap-3">
          {EXTRAS.map((e) => (
            <label
              key={e.id}
              className={`border-4 border-black p-4 font-bold cursor-pointer ${extras.includes(e.id) ? "bg-[#FFD700]" : "bg-white"}`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={extras.includes(e.id)}
                onChange={() => toggle(e.id)}
              />
              {e.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="border-4 border-black bg-black text-white p-6 shadow-[8px_8px_0_#FFD700]" aria-live="polite">
        <p className="text-xs font-black uppercase tracking-widest text-[#FFD700]">Typical market range</p>
        <p className="text-3xl sm:text-5xl font-black mt-2">
          {inr(min)} – {inr(max)}
        </p>
        <p className="mt-3 text-sm font-bold text-white/75">
          Indicative one-time build cost in India. Not an M4Y quote; real pricing depends on scope.
        </p>
        <Link href="/book-call" className="btn-primary mt-5 inline-flex">
          Get my free 48-hour prototype
        </Link>
      </div>
    </div>
  );
}
