'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

export function LayoutChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDedicatedShopPortal =
    pathname.startsWith('/pos/') || pathname.startsWith('/offers/');
  const isAdminRoute =
    pathname.startsWith('/owner') ||
    pathname.startsWith('/restaurant') ||
    pathname.startsWith('/cashier');

  return (
    <>
      {!isDedicatedShopPortal && <Navbar />}
      <main
        className={`flex-1 ${
          !isDedicatedShopPortal && !isAdminRoute ? 'pb-24 md:pb-0' : ''
        }`}
      >
        {children}
      </main>
      {!isDedicatedShopPortal && !isAdminRoute && (
        <>
          <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-7 pb-28 transition-colors md:py-8 md:pb-8">
            <div className="mx-auto flex max-w-[var(--container-max)] flex-col justify-between gap-4 px-4 text-sm text-[var(--color-text-secondary)] sm:flex-row sm:items-center sm:px-6">
              <div className="flex items-center gap-3">
                <span className="text-base font-extrabold tracking-tight text-[var(--color-text)]">
                  sliceperk
                </span>
                <span className="hidden text-xs text-[var(--color-text-muted)] sm:inline">
                  · Verified restaurant coupons, passes &amp; counter QR
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
                <Link
                  href="/#stores"
                  className="inline-flex min-h-[36px] items-center text-[var(--color-text-secondary)] transition hover:text-[var(--color-brand)]"
                >
                  Top Shops
                </Link>
                <Link
                  href="/#plans"
                  className="inline-flex min-h-[36px] items-center text-[var(--color-text-secondary)] transition hover:text-[var(--color-brand)]"
                >
                  Passes
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex min-h-[36px] items-center text-[var(--color-text-secondary)] transition hover:text-[var(--color-brand)]"
                >
                  All Deals
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[36px] items-center text-[var(--color-text-secondary)] transition hover:text-[var(--color-brand)]"
                >
                  List your restaurant
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-[36px] items-center text-[var(--color-brand)] transition hover:text-[var(--color-brand-hover)]"
                >
                  Single Login
                </Link>
                <Link
                  href="/restaurant"
                  className="inline-flex min-h-[36px] items-center text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
                >
                  Restaurant Portal
                </Link>
                <Link
                  href="/owner"
                  className="inline-flex min-h-[36px] items-center text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
                >
                  Owner Admin
                </Link>
              </div>
            </div>
          </footer>

          {/* Floating WhatsApp / Daily Alerts Quick Button (Desktop, matching Page 3) */}
          <Link
            href="/#daily-alerts"
            aria-label="Get new deals on WhatsApp"
            title="New deals on WhatsApp"
            className="fixed bottom-6 right-6 z-30 hidden h-12 w-12 items-center justify-center rounded-2xl bg-[#10B981] text-white shadow-[var(--shadow-md)] transition hover:scale-105 hover:bg-[#059669] md:inline-flex"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </Link>
        </>
      )}
    </>
  );
}
