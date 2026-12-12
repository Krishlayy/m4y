'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  CheckCircle2,
  Copy,
  Crown,
  LogOut,
  MapPin,
  QrCode,
  Receipt,
  Share2,
  Sparkles,
  Ticket,
  UserCircle2,
} from 'lucide-react';
import { CashfreeCheckoutModal, type CheckoutSelection } from '@/components/CashfreeCheckoutModal';
import { CustomerProfileModal } from '@/components/CustomerProfileModal';
import type { AuthUserSummary } from '@/components/OtpLoginCard';
import { QrCodeDisplay } from '@/components/QrCodeDisplay';
import { Badge, Button, Modal, Toast } from '@/components/ui/Primitives';
import type { CustomerAccountPanelData, CustomerCouponView } from '@/lib/coupon-service';
import { formatShortDate } from '@/lib/coupon-utils';

interface AccountPanelClientProps {
  initialPanel: CustomerAccountPanelData;
}

export function AccountPanelClient({ initialPanel }: AccountPanelClientProps) {
  const router = useRouter();
  const [panel, setPanel] = useState<CustomerAccountPanelData>(initialPanel);
  const [couponTab, setCouponTab] = useState<'ACTIVE' | 'USED' | 'EXPIRED'>(
    'ACTIVE'
  );
  const [qrCoupon, setQrCoupon] = useState<CustomerCouponView | null>(null);
  const [profileOpen, setProfileOpen] = useState(
    !initialPanel.user.profileCompleted
  );
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] =
    useState<CheckoutSelection>('YEARLY_PLAN');
  const [copiedCode, setCopiedCode] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'info' | 'error';
  } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const activeOnly = panel.coupons.filter((c) => c.status === 'ACTIVE');
      window.localStorage.setItem(
        'sliceperk_cached_passes',
        JSON.stringify(activeOnly)
      );
    } catch {
      // Ignore storage error
    }
  }, [panel.coupons]);

  const refreshPanel = async () => {
    const res = await fetch('/api/customer/profile', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as CustomerAccountPanelData & { ok?: boolean };
      if (data.user) {
        setPanel(data);
      }
    }
  };

  const handleCopyReferral = async (asLink = false) => {
    const code = panel.referral.referralCode;
    const text = asLink
      ? `${window.location.origin}/?ref=${encodeURIComponent(code)}`
      : code;

    if (asLink && typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Join SlicePerk & Save on Dining',
          text: `Use my referral code ${code} to unlock restaurant & local coupons all year!`,
          url: text,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(true);
      setToast({
        variant: 'success',
        message: asLink
          ? `Referral link copied! Earn ${panel.referral.commissionPercent}% on 1-Year Plans.`
          : `Referral code ${code} copied!`,
      });
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setToast({ variant: 'info', message: `Your referral code: ${code}` });
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'CUSTOMER' }),
    });
    router.push('/login');
    router.refresh();
  };

  const filteredCoupons = panel.coupons.filter((c) => c.status === couponTab);

  // Page 8 calculations: payback ring, unique places, and 5-friend progress
  const uniquePlaces = useMemo(() => {
    const redeemedIds = new Set(
      panel.coupons.filter((c) => c.status === 'USED').map((c) => c.shopId)
    );
    return redeemedIds.size > 0
      ? redeemedIds.size
      : new Set(panel.coupons.map((c) => c.shopId)).size;
  }, [panel.coupons]);

  const passCost =
    panel.user.activePlan === 'YEARLY'
      ? panel.pricing.yearlyPlanPrice
      : panel.user.activePlan === 'MONTHLY'
        ? panel.pricing.monthlyPlanPrice
        : panel.pricing.defaultCouponPrice * Math.max(1, panel.stats.totalCouponsOwned);

  const paybackPct =
    passCost > 0
      ? Math.round((panel.stats.totalMoneySaved / passCost) * 100)
      : 0;
  const aheadAmount = panel.stats.totalMoneySaved - passCost;
  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress = Math.min(100, Math.max(8, paybackPct));
  const ringOffset =
    ringCircumference - (ringProgress / 100) * ringCircumference;

  const referralSlotsFilled = Math.min(5, panel.referral.yearlyConversionsCount);
  const referralSlotsLeft = Math.max(0, 5 - referralSlotsFilled);

  const authSummary: AuthUserSummary = {
    id: panel.user.id,
    name: panel.user.name,
    phone: panel.user.phone,
    email: panel.user.email,
    role: 'CUSTOMER',
    shopId: null,
    referralCode: panel.user.referralCode,
    profileCompleted: panel.user.profileCompleted,
    activePlan: panel.user.activePlan,
    planExpiresAt: panel.user.planExpiresAt,
    isPlanActive: panel.user.isPlanActive,
  };

  return (
    <div className="mx-auto max-w-[var(--container-max)] space-y-6 px-4 py-6 sm:px-6 sm:py-10">
      {/* Page 5/6/8 Top Greeting & Savings Header */}
      <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="brand-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs">
              <UserCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-brand)]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Your Savings Panel</span>
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-2xl">
                  Hey {panel.user.name}
                </h1>
                <Badge variant={panel.user.isPlanActive ? 'savings' : 'neutral'}>
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {panel.user.isPlanActive
                      ? `${panel.user.activePlan === 'YEARLY' ? 'Yearly' : 'Monthly'} Pass`
                      : 'Pay-Per-Coupon'}
                  </span>
                </Badge>
              </div>
              <p className="font-mono-code mt-1 text-xs text-[var(--color-text-muted)]">
                {panel.user.phone || 'Mobile number required'}
                {panel.user.email ? ` · ${panel.user.email}` : ''}
                {panel.user.isPlanActive && panel.user.planExpiresAt
                  ? ` · Valid till ${formatShortDate(panel.user.planExpiresAt)}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="brand-gradient inline-flex min-h-[38px] items-center rounded-full px-3.5 text-xs font-extrabold text-white shadow-xs tabular-nums">
              ₹{panel.stats.totalMoneySaved} saved
            </span>
            <Button
              type="button"
              variant="secondary"
              className="min-h-[38px] px-3.5 text-xs"
              onClick={() => setProfileOpen(true)}
            >
              Edit Profile
            </Button>
            <Button
              type="button"
              variant="dark"
              className="min-h-[38px] px-3.5 text-xs"
              onClick={() => {
                setCheckoutPlan('YEARLY_PLAN');
                setCheckoutOpen(true);
              }}
            >
              <Crown className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span>{panel.user.isPlanActive ? 'Extend Pass' : 'Get Pass'}</span>
            </Button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      {/* Page 8: "Your savings" Ring Hero + 3 Stat Pills + Dark "Refer & earn 20%" Card */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Your savings Ring + 3 Stat Pills */}
        <div className="space-y-4 lg:col-span-6">
          <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
            <div className="flex items-center gap-5">
              {/* Circular SVG Payback Ring */}
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                  <defs>
                    <linearGradient id="savingsRingGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FF8A2B" />
                      <stop offset="100%" stopColor="#FF3D68" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--color-surface-muted)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#savingsRingGrad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-base font-extrabold leading-none text-[var(--color-text)] tabular-nums">
                    {paybackPct}%
                  </span>
                  <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[var(--color-text-muted)]">
                    paid back
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Your total savings
                </p>
                <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-[var(--color-text)] tabular-nums sm:text-4xl">
                  ₹{panel.stats.totalMoneySaved}
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)] tabular-nums">
                  {panel.user.isPlanActive
                    ? `Pass cost ₹${passCost} · `
                    : 'Cumulative discounts · '}
                  <strong className="text-[var(--color-savings)]">
                    {aheadAmount >= 0
                      ? `₹${aheadAmount} ahead`
                      : `₹${Math.abs(aheadAmount)} to break even`}
                  </strong>
                </p>
              </div>
            </div>
          </section>

          {/* 3 Stat Pills (matching Page 8) */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-center shadow-[var(--shadow-sm)]">
              <p className="text-2xl font-extrabold text-[var(--color-text)] tabular-nums">
                {panel.stats.totalCouponsOwned}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[var(--color-text-muted)]">
                coupons
              </p>
            </div>
            <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-center shadow-[var(--shadow-sm)]">
              <p className="text-2xl font-extrabold text-[var(--color-savings)] tabular-nums">
                {panel.stats.redeemedCouponsCount}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[var(--color-text-muted)]">
                redeemed
              </p>
            </div>
            <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-center shadow-[var(--shadow-sm)]">
              <p className="text-2xl font-extrabold text-[var(--color-brand)] tabular-nums">
                {uniquePlaces}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[var(--color-text-muted)]">
                places
              </p>
            </div>
          </div>
        </div>

        {/* Right: Dark Refer & Earn 20% Card (matching Page 8) */}
        <section className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#2D253E] bg-[#120F18] p-5 text-white shadow-[var(--shadow-md)] sm:p-6 lg:col-span-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gradient-to-br from-[#FF8A2B]/30 to-[#FF3D68]/25 blur-3xl"
          />

          <div className="relative space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <h2 className="text-lg font-extrabold tracking-tight">
                  Refer &amp; earn {panel.referral.commissionPercent}%
                </h2>
              </div>
              <span className="brand-gradient-text text-xl font-extrabold tabular-nums">
                ₹{panel.user.commissionBalance}
              </span>
            </div>

            {/* 5-segment progress bar */}
            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((slot) => (
                <span
                  key={slot}
                  className={`h-2 rounded-full transition ${
                    slot < referralSlotsFilled
                      ? 'brand-gradient'
                      : 'bg-white/15'
                  }`}
                />
              ))}
            </div>

            <p className="text-xs leading-relaxed text-stone-300">
              {referralSlotsLeft === 0
                ? '5 of 5 friends joined! Your yearly pass has paid for itself.'
                : `${referralSlotsFilled} of 5 friends. ${referralSlotsLeft} more yearly sign-up${
                    referralSlotsLeft === 1 ? '' : 's'
                  } and your own ₹${panel.pricing.yearlyPlanPrice} pass is free.`}
            </p>
          </div>

          <div className="relative mt-5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopyReferral(false)}
              className="flex min-h-[46px] flex-1 cursor-pointer items-center justify-between rounded-2xl border border-dashed border-white/25 bg-white/5 px-4 text-left transition hover:border-white/50"
            >
              <span className="font-mono-code text-sm font-extrabold tracking-[0.12em] text-white">
                {panel.referral.referralCode}
              </span>
              {copiedCode ? (
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 text-stone-400" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleCopyReferral(true)}
              className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl bg-[#10B981] px-5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#059669]"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>Share</span>
            </button>
          </div>
        </section>
      </div>

      {/* Commission History */}
      {panel.referral.commissions.length > 0 && (
        <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[var(--color-text-muted)]">
            Referral Commission History
          </p>
          <div className="space-y-2">
            {panel.referral.commissions.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-[var(--radius-md)] bg-[var(--color-bg)] px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-bold text-[var(--color-text)]">
                    {c.referredUserName} bought 1-Year Plan (₹{c.planAmount})
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {formatShortDate(c.createdAt)} · {c.commissionPercent}% commission
                  </p>
                </div>
                <span className="font-extrabold text-[var(--color-savings)] tabular-nums">
                  +₹{c.commissionAmount}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* My Coupons Section */}
      <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--color-text)]">
              My Coupon Passes
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              Tap any active coupon to open the counter QR code.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1">
            {(
              [
                ['ACTIVE', `Active (${panel.stats.activeCouponsCount})`],
                ['USED', `Redeemed (${panel.stats.redeemedCouponsCount})`],
                ['EXPIRED', `Expired (${panel.stats.expiredCouponsCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCouponTab(key)}
                className={`min-h-[36px] cursor-pointer rounded-full px-3 text-xs font-bold transition ${
                  couponTab === key
                    ? 'bg-[var(--color-text)] text-[var(--color-bg)] shadow-xs'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredCoupons.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-[var(--color-border-strong)] p-8 text-center">
            <p className="text-sm font-bold text-[var(--color-text)]">
              No {couponTab.toLowerCase()} coupons yet
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Browse local deals to buy a single pass or unlock them with a plan.
            </p>
            <div className="mt-4">
              <Link
                href="/explore"
                className="brand-gradient inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 text-xs font-bold text-white"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>Browse Deals</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCoupons.map((c) => (
              <article
                key={c.id}
                className="flex flex-col justify-between rounded-[20px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 transition hover:border-[var(--color-border-strong)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold uppercase tracking-wider text-[var(--color-brand)]">
                        {c.shopName}
                      </p>
                      <h3 className="mt-0.5 truncate text-sm font-extrabold text-[var(--color-text)]">
                        {c.offerTitle}
                      </h3>
                    </div>
                    <Badge
                      variant={
                        c.status === 'ACTIVE'
                          ? 'savings'
                          : c.status === 'USED'
                            ? 'neutral'
                            : 'expired'
                      }
                    >
                      {c.status}
                    </Badge>
                  </div>
                  <p className="font-mono-code mt-1.5 text-xs font-bold text-[var(--color-text-secondary)]">
                    Code: {c.code}
                  </p>
                </div>

                <div className="mt-3.5 border-t border-[var(--color-border)] pt-3">
                  {c.status === 'USED' && c.originalBill !== null ? (
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-[var(--color-text-muted)]">
                        Bill ₹{c.originalBill}
                      </span>
                      <span className="inline-flex items-center gap-1 font-extrabold text-[var(--color-savings)]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Saved ₹{c.discountAmount}
                      </span>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant={c.status === 'ACTIVE' ? 'primary' : 'secondary'}
                      className="min-h-[40px] text-xs"
                      fullWidth
                      onClick={() => setQrCoupon(c)}
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      <span>Show Counter QR</span>
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Recent Payment Orders */}
      {panel.orders.length > 0 && (
        <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <div className="mb-3 flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-[var(--color-text)]">
              Cashfree Orders &amp; Plans
            </h2>
          </div>
          <div className="space-y-2">
            {panel.orders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg)] px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[var(--color-text)]">
                    {ord.order_type === 'SINGLE_COUPON'
                      ? 'Single Coupon Pass'
                      : ord.order_type === 'MONTHLY_PLAN'
                        ? 'Monthly Unlimited Plan'
                        : '1-Year Unlimited Plan'}
                  </p>
                  <p className="font-mono-code text-[11px] text-[var(--color-text-muted)]">
                    {ord.order_id} · {formatShortDate(ord.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-extrabold text-[var(--color-text)] tabular-nums">
                    ₹{ord.amount}
                  </span>
                  <Badge
                    variant={
                      ord.status === 'PAID'
                        ? 'savings'
                        : ord.status === 'FAILED'
                          ? 'expired'
                          : 'amber'
                    }
                  >
                    {ord.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Page 7 Immersive Counter QR Modal */}
      <Modal
        open={Boolean(qrCoupon)}
        onClose={() => setQrCoupon(null)}
        title={qrCoupon ? `${qrCoupon.shopName} Pass` : 'Counter Pass'}
      >
        {qrCoupon && (
          <QrCodeDisplay
            immersive
            code={qrCoupon.code}
            qrPayload={qrCoupon.qrPayload}
            size={192}
            used={qrCoupon.status !== 'ACTIVE'}
            shopName={`${qrCoupon.shopName} · ${qrCoupon.shopAddress}`}
            discountLabel={qrCoupon.offerTitle}
            minBill={qrCoupon.minBill}
            validTillLabel={formatShortDate(qrCoupon.expiresAt)}
            passTierLabel={
              panel.user.isPlanActive
                ? panel.user.activePlan === 'YEARLY'
                  ? 'Yearly'
                  : 'Monthly'
                : 'Single'
            }
            onCopied={(code) =>
              setToast({ variant: 'success', message: `Copied ${code}!` })
            }
          />
        )}
      </Modal>

      <CustomerProfileModal
        open={profileOpen}
        user={authSummary}
        onClose={() => {
          if (panel.user.profileCompleted) setProfileOpen(false);
        }}
        onCompleted={() => {
          setProfileOpen(false);
          setToast({ variant: 'success', message: 'Profile saved!' });
          void refreshPanel();
        }}
      />

      <CashfreeCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        offer={null}
        defaultSelection={checkoutPlan}
        pricing={panel.pricing}
        onSuccess={() => {
          setCheckoutOpen(false);
          setToast({
            variant: 'success',
            message: 'Plan activated via Cashfree!',
          });
          void refreshPanel();
        }}
      />

      {toast && (
        <Toast
          message={toast.message}
          variant={toast.variant}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}
