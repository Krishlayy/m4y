'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/Navbar';

export function LayoutChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDedicatedShopPortal =
    pathname.startsWith('/pos/') || pathname.startsWith('/offers/');

  return (
    <>
      {!isDedicatedShopPortal && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isDedicatedShopPortal && (
        <footer className="border-t border-[var(--color-border)] bg-white py-8">
          <div className="mx-auto flex max-w-[var(--container-max)] flex-col justify-between gap-4 px-4 text-sm text-[var(--color-text-secondary)] sm:flex-row sm:items-center sm:px-6">
            <div className="space-y-1">
              <p className="font-bold text-[var(--color-text)]">
                SlicePerk — Verified Local Deals &amp; Counter Passes
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Single-use QR coupon passes for restaurants, cafes, salons,
                fitness studios, and neighborhood stores.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold">
              <Link
                href="/#stores"
                className="inline-flex min-h-[44px] items-center text-[var(--color-text-secondary)] transition hover:text-[var(--color-brand)]"
              >
                Top Stores
              </Link>
              <Link
                href="/explore"
                className="inline-flex min-h-[44px] items-center text-[var(--color-text-secondary)] transition hover:text-[var(--color-brand)]"
              >
                All Deals
              </Link>
              <Link
                href="/#newsletter"
                className="inline-flex min-h-[44px] items-center text-[var(--color-text-secondary)] transition hover:text-[var(--color-brand)]"
              >
                Deal Alerts
              </Link>
              <Link
                href="/owner"
                className="inline-flex min-h-[44px] items-center text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
              >
                Partner Admin
              </Link>
            </div>
          </div>
        </footer>
      )}
    </>
  );
}
