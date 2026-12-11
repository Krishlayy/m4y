import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFD700] text-black border-8 border-black p-6">
      <div className="bg-white border-4 border-black shadow-[12px_12px_0_#000] max-w-xl w-full p-10 text-center">
        <p className="inline-block px-3 py-1 bg-[#FF3B00] text-white font-black text-xs uppercase tracking-widest border-2 border-black mb-4">
          Error 404
        </p>
        <h1 className="text-7xl sm:text-8xl font-black tracking-tighter mb-4">404</h1>
        <p className="text-lg font-bold text-black/80 mb-8">
          That page doesn&apos;t exist. Head back to M4Y (Marketing For You) to explore AI automations, AI agents, websites, and apps.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/" className="btn-primary text-base">
            Back to Home
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
          <Link href="/services" className="btn-outline text-base">
            View Services
          </Link>
        </div>
      </div>
    </div>
  );
}
