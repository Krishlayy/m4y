"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useState } from "react";

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div className="relative z-50 bg-[#FF3B00] border-b-4 border-black text-white">
      <div className="flex items-center justify-center gap-3 px-10 py-2.5 text-center">
        <span className="w-2.5 h-2.5 bg-[#FFD700] rounded-full animate-pulse shrink-0" />
        <p className="font-black text-xs sm:text-sm uppercase tracking-wider">
          Custom Websites, Software Products &amp; AI Agents —{" "}
          <Link
            href="/book-call"
            className="underline underline-offset-4 text-[#FFD700] hover:text-white transition-colors"
          >
            Claim a Free 48H Prototype →
          </Link>
        </p>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 border-2 border-white/60 flex items-center justify-center hover:border-white hover:bg-white hover:text-[#FF3B00] transition-all cursor-pointer"
          aria-label="Close announcement"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
