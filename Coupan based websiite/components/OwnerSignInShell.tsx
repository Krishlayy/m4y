'use client';

import { useCallback, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowLeft, Building2, Download, QrCode, Ticket } from 'lucide-react';
import { ThemeToggleButton } from '@/components/ThemeProvider';
import { AnimatedHeadline } from '@/components/ui/motion';

const Hero3D = dynamic(
  () => import('@/components/Hero3D').then((m) => m.Hero3D),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full animate-pulse rounded-[var(--radius-lg)] bg-[var(--color-brand-subtle)]" />
    ),
  }
);

const FEATURES = [
  {
    icon: Building2,
    title: 'Every business in one place',
    text: 'Switch between shops, photos and offers without signing in again.',
  },
  {
    icon: QrCode,
    title: 'Dedicated counter links',
    text: 'Each shop gets its own private verification page for cashiers.',
  },
  {
    icon: Download,
    title: 'Live numbers, exportable',
    text: 'Track issued and redeemed coupons and download CSV reports.',
  },
];

export function OwnerSignInShell({ children }: { children: ReactNode }) {
  const [no3d, setNo3d] = useState(false);
  const handleUnsupported = useCallback(() => setNo3d(true), []);

  return (
    <section className="relative isolate min-h-[calc(100vh-4rem)] overflow-hidden bg-[var(--color-bg)]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="animate-blob absolute -left-24 top-0 h-72 w-72 rounded-full bg-orange-400/20 blur-3xl" />
        <div
          className="animate-blob absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-rose-400/20 blur-3xl"
          style={{ animationDelay: '-6s' }}
        />
      </div>

      <div className="mx-auto max-w-[var(--container-max)] px-4 pt-6 sm:px-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-bold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to SlicePerk</span>
          </Link>
          <ThemeToggleButton size="sm" />
        </div>
      </div>

      <div className="mx-auto grid max-w-[var(--container-max)] items-center gap-10 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-2">
        <div className="space-y-6">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--color-brand)]">
            Owner Console
          </p>
          <AnimatedHeadline
            text="Run every coupon campaign from one place."
            highlight={['coupon', 'campaign']}
            className="text-3xl font-extrabold leading-[1.08] tracking-tight text-[var(--color-text)] sm:text-5xl"
          />

          <ul className="stagger-in space-y-3">
            {FEATURES.map((f) => (
              <li
                key={f.title}
                className="flex items-start gap-3 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
                  <f.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[var(--color-text)]">{f.title}</p>
                  <p className="text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
                    {f.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden h-[250px] lg:block">
            {no3d ? (
              <div
                aria-hidden="true"
                className="flex h-full items-center justify-center rounded-[24px] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]"
              >
                <Ticket className="h-16 w-16" />
              </div>
            ) : (
              <Hero3D onUnsupported={handleUnsupported} />
            )}
          </div>
        </div>

        <div className="mx-auto w-full max-w-md space-y-3 lg:mx-0 lg:ml-auto">
          <div className="text-center lg:text-left">
            <h2 className="text-xl font-extrabold text-[var(--color-text)]">
              Owner Console Sign In
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Manage partner businesses, shop photos, coupon campaigns and
              dedicated verification portals.
            </p>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
