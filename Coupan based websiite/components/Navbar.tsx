'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Ticket, X } from 'lucide-react';
import { useState } from 'react';

const CONSUMER_LINKS = [
  { href: '/#stores', label: 'Top Stores' },
  { href: '/#deals', label: 'Trending Deals' },
  { href: '/#categories', label: 'Categories' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[var(--container-max)] items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-2.5 rounded-[var(--radius-sm)]"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] text-xs font-bold tracking-tight text-white shadow-[var(--shadow-sm)]"
          >
            SP
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight text-[var(--color-text)]">
              SlicePerk
            </span>
            <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--color-brand-hover)]">
              Verified Local Deals
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {CONSUMER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] px-3.5 text-sm font-medium text-[var(--color-text-secondary)] transition duration-150 hover:bg-[var(--color-brand-subtle)] hover:text-[var(--color-text)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/explore"
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] px-4 text-sm font-semibold shadow-[var(--shadow-sm)] transition duration-150 ${
              pathname.startsWith('/explore')
                ? 'bg-[var(--color-brand-hover)] text-white'
                : 'bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-hover)]'
            }`}
          >
            <Ticket className="h-4 w-4" aria-hidden="true" />
            <span>Browse All Deals</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white text-[var(--color-text)] transition duration-150 hover:bg-[var(--color-brand-subtle)] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--color-border)] bg-white px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {CONSUMER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-[var(--radius-sm)] px-3.5 text-sm font-medium text-[var(--color-text)] transition hover:bg-[var(--color-brand-subtle)]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-[var(--color-border)] pt-3">
              <Link
                href="/explore"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-brand)] text-sm font-semibold text-white"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>Browse All Deals</span>
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
