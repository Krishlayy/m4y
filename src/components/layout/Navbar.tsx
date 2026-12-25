"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Menu, PackagePlus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import M4YLogo from "@/components/ui/M4YLogo";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { name: "Services", href: "/services" },
    { name: "Packages", href: "/pricing" },
    { name: "Work", href: "/work" },
    { name: "Insights", href: "/blog" },
    { name: "About", href: "/about" },
  ];

  return (
    <>
      <header
        className={`sticky top-0 left-0 right-0 z-50 transition-all duration-200 bg-white border-b-4 border-black ${
          scrolled ? "py-2.5 shadow-[0_4px_0_#000]" : "py-3.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center shrink-0">
              <M4YLogo variant="light" />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-5 lg:gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-sm lg:text-base font-black text-black uppercase tracking-wider hover:text-[#FF3B00] transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              <Link
                href="/careers"
                className="hidden lg:inline-block text-sm lg:text-base font-black text-black uppercase tracking-wider hover:text-[#FF3B00] transition-colors"
              >
                Careers
              </Link>
              <Link href="/pricing#custom-builder" className="btn-accent !py-2.5 !px-5 text-xs lg:text-sm">
                <PackagePlus className="w-4 h-4 mr-1.5" />
                <span>Custom Package</span>
              </Link>
            </nav>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-12 h-12 border-4 border-black flex items-center justify-center bg-white shadow-[4px_4px_0_#000] hover:bg-[#FFD700] transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[60] bg-black/60"
              onClick={() => setMobileOpen(false)}
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 right-0 z-[70] h-full w-[85vw] max-w-sm bg-white border-l-4 border-black shadow-[-8px_0_0_#000] flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b-4 border-black bg-[#FF3B00]">
                <span className="text-2xl font-black text-white uppercase tracking-tighter">
                  M4Y Tech
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="w-10 h-10 border-4 border-white flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col flex-1 px-6 py-6 gap-2 overflow-y-auto">
                {[
                  ...navLinks,
                  { name: "Careers", href: "/careers" },
                  { name: "FAQ", href: "/faq" },
                  { name: "Contact", href: "/contact" },
                ].map(
                  (link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between w-full py-4 border-b-2 border-black font-black uppercase text-lg tracking-wide text-black hover:text-[#FF3B00] transition-colors"
                    >
                      <span>{link.name}</span>
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  )
                )}
              </nav>

              <div className="px-6 py-6 border-t-4 border-black space-y-3">
                <Link
                  href="/pricing#custom-builder"
                  onClick={() => setMobileOpen(false)}
                  className="btn-accent w-full justify-center text-base"
                >
                  <PackagePlus className="w-5 h-5 mr-2" />
                  Build Custom Package
                </Link>
                <Link
                  href="/book-call"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full justify-center text-base"
                >
                  Book Free Tech Call
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
