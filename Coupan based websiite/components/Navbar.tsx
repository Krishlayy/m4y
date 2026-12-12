'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Crown,
  Gift,
  LayoutGrid,
  LogIn,
  Menu,
  MessageSquare,
  Percent,
  Search,
  Store,
  Ticket,
  UserCircle2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ThemeToggleButton } from '@/components/ThemeProvider';

const CONSUMER_LINKS = [
  { href: '/#browse', label: 'Browse' },
  { href: '/#deals', label: "Tonight's deals" },
  { href: '/#how', label: 'How it works' },
  { href: '/#plans', label: 'Passes' },
  { href: '/#refer', label: 'Refer & earn' },
  { href: '/contact', label: 'Partner with us' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signedInName, setSignedInName] = useState<string | null>(null);

  const isAdminRoute =
    pathname.startsWith('/owner') ||
    pathname.startsWith('/restaurant') ||
    pathname.startsWith('/cashier');

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session?portal=CUSTOMER', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { authenticated?: boolean; user?: { name?: string } } | null) => {
        if (!active) return;
        setSignedInName(
          data?.authenticated && data.user?.name ? data.user.name : null
        );
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [pathname]);

  // Owner / Restaurant portals render their own dedicated command-center header
  if (isAdminRoute) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/90 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-14 max-w-[var(--container-max)] items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex min-h-[42px] items-center gap-2.5 rounded-[var(--radius-sm)]"
          >
            <span
              aria-hidden="true"
              className="brand-gradient flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-[var(--shadow-sm)] sm:h-9 sm:w-9"
            >
              <Percent className="h-4 w-4 stroke-[2.6]" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-[var(--color-text)] sm:text-lg">
              sliceperk
            </span>
          </Link>

          {/* Desktop Primary Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {CONSUMER_LINKS.map((item) => {
              const active =
                item.href !== '/' &&
                !item.href.startsWith('/#') &&
                pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-[40px] items-center rounded-full px-3.5 text-[13px] font-semibold transition duration-150 ${
                    active
                      ? 'bg-[var(--color-brand-subtle)] text-[var(--color-brand)]'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            <ThemeToggleButton />

            {signedInName ? (
              <Link
                href="/account"
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-bold transition duration-150 ${
                  pathname.startsWith('/account')
                    ? 'border-[var(--color-brand)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-brand)]'
                }`}
              >
                <UserCircle2 className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                <span className="max-w-[140px] truncate">{signedInName}</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/explore"
                  className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-brand)] hover:text-[var(--color-text)]"
                >
                  All Deals
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--color-text)] px-4 text-xs font-bold text-[var(--color-bg)] shadow-[var(--shadow-sm)] transition hover:opacity-90"
                >
                  <span>Start saving</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Right Actions */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggleButton size="sm" />

            {signedInName ? (
              <Link
                href="/account"
                className="inline-flex min-h-[36px] max-w-[130px] items-center gap-1.5 truncate rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-3 text-xs font-bold text-[var(--color-brand)]"
              >
                <UserCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{signedInName}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[var(--color-text)] px-3.5 text-xs font-bold text-[var(--color-bg)] shadow-[var(--shadow-sm)]"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start saving</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] transition duration-150 hover:border-[var(--color-brand)]"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile drawer navigation"
            className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-4 shadow-lg md:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/#stores"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-semibold text-[var(--color-text)]"
              >
                <Store className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                <span>Tonight&apos;s spots</span>
              </Link>
              <Link
                href="/#plans"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-semibold text-[var(--color-text)]"
              >
                <Crown className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                <span>Passes &amp; Plans</span>
              </Link>
              <Link
                href="/explore"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-semibold text-[var(--color-text)]"
              >
                <Ticket className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                <span>All Deals</span>
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-semibold text-[var(--color-text)]"
              >
                <MessageSquare className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                <span>Partner / Contact</span>
              </Link>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--color-border)] pt-3">
              <Link
                href="/restaurant"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[42px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] px-3 text-xs font-bold text-[var(--color-text)]"
              >
                Restaurant Portal
              </Link>
              <Link
                href="/owner"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[42px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] px-3 text-xs font-bold text-[var(--color-text)]"
              >
                Owner Admin
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* Mobile Floating Pill Bottom Dock (matches Pages 5, 6, 8) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <nav
          aria-label="Mobile quick navigation"
          className="pointer-events-auto mx-auto grid max-w-md grid-cols-4 items-center gap-1 rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-1.5 shadow-[var(--shadow-md)] backdrop-blur-md"
        >
          {[
            {
              href: '/',
              label: 'Discover',
              icon: Search,
              match: (p: string) => p === '/',
            },
            {
              href: '/explore',
              label: 'Deals',
              icon: LayoutGrid,
              match: (p: string) => p.startsWith('/explore'),
            },
            {
              href: '/account',
              label: 'Savings',
              icon: BarChart3,
              match: (p: string) => p.startsWith('/account'),
            },
            {
              href: '/#refer',
              label: 'Refer',
              icon: Gift,
              match: () => false,
            },
          ].map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className="flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-2xl transition"
              >
                <span
                  className={`flex h-9 w-12 items-center justify-center rounded-xl transition ${
                    active
                      ? 'brand-gradient text-white shadow-[var(--shadow-sm)]'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                  }`}
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    active
                      ? 'text-[var(--color-brand)]'
                      : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
