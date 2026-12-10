'use client';

import { QrCode, ShieldCheck, Tag, Ticket } from 'lucide-react';
import { Badge } from '@/components/ui/Primitives';
import { AnimatedHeadline, CountUp } from '@/components/ui/motion';

interface ExploreHeroProps {
  totalOffers: number;
  totalShops: number;
  totalCategories: number;
}

export function ExploreHero({
  totalOffers,
  totalShops,
  totalCategories,
}: ExploreHeroProps) {
  const stats = [
    { label: 'Live coupons', value: totalOffers },
    { label: 'Local stores', value: totalShops },
    { label: 'Categories', value: totalCategories },
  ];

  return (
    <section className="relative isolate overflow-hidden border-b border-[var(--color-border)] bg-gradient-to-b from-white via-[var(--color-brand-subtle)]/60 to-[var(--color-bg)]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="animate-blob absolute -left-20 -top-10 h-64 w-64 rounded-full bg-orange-300/30 blur-3xl" />
        <div
          className="animate-blob absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl"
          style={{ animationDelay: '-7s' }}
        />
      </div>

      <div className="mx-auto grid max-w-[var(--container-max)] items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Badge variant="savings">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {totalShops} Verified {totalShops === 1 ? 'Store' : 'Stores'} ·
              Instant Counter Passes
            </span>
          </Badge>

          <AnimatedHeadline
            text="Find a verified coupon, copy in one click."
            highlight={['verified', 'coupon']}
            className="text-3xl font-extrabold leading-[1.08] tracking-tight text-[var(--color-text)] sm:text-5xl"
          />

          <p className="max-w-xl text-base leading-relaxed text-[var(--color-text-secondary)]">
            Browse active discount codes and minimum-spend deals across local
            businesses. Claim a pass, then show its QR code at the counter.
          </p>

          <dl className="flex gap-8 pt-2">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className="text-2xl font-extrabold text-[var(--color-brand)] sm:text-3xl">
                  <CountUp value={s.value} className="tabular-nums" />
                </dd>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  {s.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>

        {/* Decorative floating chips */}
        <div
          aria-hidden="true"
          className="relative hidden h-44 lg:col-span-4 lg:block"
        >
          <span
            className="animate-float absolute left-4 top-2 flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--color-brand)] text-white shadow-[var(--shadow-md)]"
            style={{ ['--r' as string]: '-8deg' }}
          >
            <Ticket className="h-9 w-9" />
          </span>
          <span
            className="animate-float absolute right-6 top-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-text)] text-white shadow-[var(--shadow-md)]"
            style={{ ['--r' as string]: '10deg', animationDelay: '-1.5s' }}
          >
            <QrCode className="h-7 w-7" />
          </span>
          <span
            className="animate-float absolute bottom-0 left-24 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-savings)] text-white shadow-[var(--shadow-md)]"
            style={{ ['--r' as string]: '6deg', animationDelay: '-3s' }}
          >
            <Tag className="h-6 w-6" />
          </span>
        </div>
      </div>
    </section>
  );
}
