'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  CheckCircle2,
  Home,
  IndianRupee,
  LogOut,
  QrCode,
  Receipt,
  RefreshCw,
  Store,
  Ticket,
} from 'lucide-react';
import { CashierPortal } from '@/components/CashierPortal';
import type { AuthShopSummary, AuthUserSummary } from '@/components/OtpLoginCard';
import { ThemeToggleButton } from '@/components/ThemeProvider';
import { Badge, Button } from '@/components/ui/Primitives';
import type { RestaurantDashboardData } from '@/lib/coupon-service';
import { formatShortDate } from '@/lib/coupon-utils';

interface RestaurantDashboardClientProps {
  initialUser: AuthUserSummary;
  initialShop: AuthShopSummary;
  initialDashboard: RestaurantDashboardData;
}

export function RestaurantDashboardClient({
  initialUser,
  initialShop,
  initialDashboard,
}: RestaurantDashboardClientProps) {
  const router = useRouter();
  const [dashboard, setDashboard] =
    useState<RestaurantDashboardData>(initialDashboard);
  const [tab, setTab] = useState<'OVERVIEW' | 'SCANNER' | 'REDEMPTIONS'>(
    'OVERVIEW'
  );
  const [refreshing, setRefreshing] = useState(false);
  const [livePolling, setLivePolling] = useState(true);

  const refreshDashboard = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/restaurant/dashboard', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as RestaurantDashboardData & {
          ok?: boolean;
        };
        if (data.shop) {
          setDashboard(data);
        }
      }
    } finally {
      setRefreshing(false);
    }
  };

  const refreshRef = useRef(refreshDashboard);
  useEffect(() => {
    refreshRef.current = refreshDashboard;
  });

  useEffect(() => {
    if (!livePolling) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshRef.current();
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [livePolling]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'CASHIER' }),
    });
    router.push('/login?role=restaurant');
    router.refresh();
  };

  const maxDailySales = Math.max(
    1,
    ...dashboard.dailySales.map((d) => d.finalSales)
  );

  return (
    <div className="mx-auto max-w-[var(--container-max)] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Restaurant Brand Header */}
      <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
        <div className="brand-gradient h-1.5 w-full" />
        <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            {dashboard.shop.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={dashboard.shop.imageUrl}
                alt={dashboard.shop.name}
                className="h-12 w-12 shrink-0 rounded-2xl border border-[var(--color-border)] object-cover"
              />
            ) : (
              <span className="brand-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white">
                <Store className="h-6 w-6" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-lg font-extrabold text-[var(--color-text)] sm:text-2xl">
                  {dashboard.shop.name}
                </h1>
                <Badge variant="savings">{dashboard.shop.category}</Badge>
              </div>
              <p className="truncate text-xs text-[var(--color-text-muted)]">
                Signed in as {initialUser.name} · {dashboard.shop.address}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggleButton size="sm" />
            <button
              type="button"
              onClick={() => setLivePolling((prev) => !prev)}
              aria-pressed={livePolling}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-extrabold transition ${
                livePolling
                  ? 'border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                  : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  livePolling ? 'animate-pulse bg-[var(--color-savings)]' : 'bg-[var(--color-text-muted)]'
                }`}
              />
              <span>{livePolling ? 'LIVE' : 'PAUSED'}</span>
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-text)]"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Site</span>
            </Link>
            <Button
              type="button"
              variant="secondary"
              className="min-h-[38px] px-3.5 text-xs"
              onClick={() => void refreshDashboard()}
              disabled={refreshing}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </Button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] px-3.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-sm)]">
        <button
          type="button"
          onClick={() => {
            setTab('OVERVIEW');
            void refreshDashboard();
          }}
          className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-bold transition sm:text-sm ${
            tab === 'OVERVIEW'
              ? 'brand-gradient text-white shadow-xs'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]'
          }`}
        >
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span>Sales &amp; Stats</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('SCANNER')}
          className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-bold transition sm:text-sm ${
            tab === 'SCANNER'
              ? 'brand-gradient text-white shadow-xs'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]'
          }`}
        >
          <QrCode className="h-4 w-4" aria-hidden="true" />
          <span>Counter Scan</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('REDEMPTIONS');
            void refreshDashboard();
          }}
          className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-bold transition sm:text-sm ${
            tab === 'REDEMPTIONS'
              ? 'brand-gradient text-white shadow-xs'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]'
          }`}
        >
          <Receipt className="h-4 w-4" aria-hidden="true" />
          <span>Redemptions</span>
        </button>
      </div>

      {tab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* 4 KPI Cards */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-[22px] border border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] p-4 shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--color-savings)]">
                <span>Coupons Redeemed</span>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[var(--color-savings)] tabular-nums sm:text-3xl">
                {dashboard.metrics.totalRedeemed}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-text-secondary)]">
                of {dashboard.metrics.totalIssued} claimed
              </p>
            </div>

            <div className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--color-text-muted)]">
                <span>Coupons Left</span>
                <Ticket className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[var(--color-text)] tabular-nums sm:text-3xl">
                {dashboard.metrics.couponsLeft}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                +{dashboard.metrics.pendingRedemption} waiting at counter
              </p>
            </div>

            <div className="rounded-[22px] border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] p-4 shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--color-brand)]">
                <span>Sales Done</span>
                <IndianRupee className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[var(--color-brand)] tabular-nums sm:text-3xl">
                ₹{dashboard.metrics.totalFinalRevenue}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-text-secondary)]">
                Net collected revenue
              </p>
            </div>

            <div className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--color-text-muted)]">
                <span>Gross &amp; Discounts</span>
                <BarChart3 className="h-4 w-4 text-[var(--color-text-secondary)]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[var(--color-text)] tabular-nums sm:text-3xl">
                ₹{dashboard.metrics.totalOriginalBill}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                ₹{dashboard.metrics.totalDiscountGiven} discount given
              </p>
            </div>
          </section>

          {/* Daily Sales Overview */}
          <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
            <h2 className="text-base font-extrabold text-[var(--color-text)]">
              Sales Overview (Recent Days)
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              Daily coupon redemptions and net revenue completed at your
              counter.
            </p>

            {dashboard.dailySales.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-[var(--color-bg)] p-4 text-center text-xs text-[var(--color-text-muted)]">
                No redemptions yet. Open the Counter Scan tab to redeem your
                first customer coupon!
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {dashboard.dailySales.map((day) => {
                  const pct = Math.max(
                    8,
                    Math.round((day.finalSales / maxDailySales) * 100)
                  );
                  return (
                    <div key={day.date} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-code font-semibold text-[var(--color-text)]">
                          {day.date}
                        </span>
                        <span className="tabular-nums text-[var(--color-text-secondary)]">
                          {day.redemptions} redeemed ·{' '}
                          <strong className="text-[var(--color-brand)]">
                            ₹{day.finalSales}
                          </strong>
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                        <div
                          className="brand-gradient h-full rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Offer-by-Offer Redeemed vs Left */}
          <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
            <h2 className="text-base font-extrabold text-[var(--color-text)]">
              Offers: Redeemed &amp; Coupons Left
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {dashboard.offers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[var(--color-text)]">
                      {offer.title}
                    </h3>
                    <Badge
                      variant={offer.status === 'ACTIVE' ? 'savings' : 'neutral'}
                    >
                      {offer.status}
                    </Badge>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-xl bg-[var(--color-surface)] p-2">
                      <p className="font-extrabold text-[var(--color-savings)] tabular-nums">
                        {offer.redeemedCount}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-muted)]">
                        Redeemed
                      </p>
                    </div>
                    <div className="rounded-xl bg-[var(--color-surface)] p-2">
                      <p className="font-extrabold text-[var(--color-text)] tabular-nums">
                        {offer.leftToClaim}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-muted)]">
                        Left
                      </p>
                    </div>
                    <div className="rounded-xl bg-[var(--color-surface)] p-2">
                      <p className="font-extrabold text-[var(--color-brand)] tabular-nums">
                        ₹{offer.salesVolume}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-muted)]">
                        Sales
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'SCANNER' && (
        <CashierPortal
          initialUser={initialUser}
          initialShop={initialShop}
          dedicatedShop={{
            id: dashboard.shop.id,
            slug: dashboard.shop.slug,
            name: dashboard.shop.name,
            category: dashboard.shop.category,
            tagline: dashboard.shop.tagline,
            description: dashboard.shop.description,
            imageUrl: dashboard.shop.imageUrl,
            address: dashboard.shop.address,
            shopCode: dashboard.shop.shopCode,
          }}
        />
      )}

      {tab === 'REDEMPTIONS' && (
        <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
          <h2 className="text-base font-extrabold text-[var(--color-text)]">
            Recent Counter Redemptions
          </h2>
          {dashboard.recentRedemptions.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--color-text-muted)]">
              No redemptions recorded yet.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {dashboard.recentRedemptions.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-[var(--color-text)]">
                      {r.customerName} ·{' '}
                      <span className="font-mono-code text-[var(--color-brand)]">
                        {r.code}
                      </span>
                    </p>
                    <p className="text-[var(--color-text-muted)]">
                      {r.offerTitle} · {formatShortDate(r.redeemedAt)}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-extrabold text-[var(--color-text)]">
                      Paid ₹{r.finalBill}
                    </p>
                    <p className="text-[11px] font-semibold text-[var(--color-savings)]">
                      Saved ₹{r.discountAmount} (Bill ₹{r.originalBill})
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
