'use client';

import { useState } from 'react';
import Script from 'next/script';
import {
  CheckCircle2,
  CreditCard,
  Crown,
  Gift,
  Lock,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { Button, Modal } from '@/components/ui/Primitives';
import type {
  CustomerCouponView,
  PlatformPricing,
  PublicOfferView,
} from '@/lib/coupon-service';

declare global {
  interface Window {
    Cashfree?: (opts: { mode: 'sandbox' | 'production' }) => {
      checkout: (opts: {
        paymentSessionId: string;
        redirectTarget?: '_self' | '_modal';
      }) => Promise<{ error?: { message?: string }; paymentDetails?: unknown }>;
    };
  }
}

export type CheckoutSelection = 'SINGLE_COUPON' | 'MONTHLY_PLAN' | 'YEARLY_PLAN';

interface CashfreeCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  offer: PublicOfferView | null;
  defaultSelection?: CheckoutSelection;
  pricing: PlatformPricing;
  onSuccess: (result: {
    orderType: CheckoutSelection;
    coupon?: CustomerCouponView;
    planActivated?: 'NONE' | 'MONTHLY' | 'YEARLY';
    planExpiresAt?: string;
  }) => void;
}

function readStoredRef(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem('sliceperk_ref') ?? '';
  } catch {
    return '';
  }
}

export function CashfreeCheckoutModal({
  open,
  onClose,
  offer,
  defaultSelection,
  pricing,
  onSuccess,
}: CashfreeCheckoutModalProps) {
  return (
    <>
      <Script
        src="https://sdk.cashfree.com/js/v3/cashfree.js"
        strategy="lazyOnload"
      />
      <Modal
        open={open}
        onClose={onClose}
        title={
          offer ? `Unlock ${offer.shopName} Deal` : 'Choose Your Savings Plan'
        }
        maxWidthClass="max-w-lg"
      >
        {open && (
          <CashfreeCheckoutContent
            key={`${offer?.id ?? 'plan'}-${defaultSelection ?? 'default'}`}
            offer={offer}
            defaultSelection={defaultSelection}
            pricing={pricing}
            onSuccess={onSuccess}
          />
        )}
      </Modal>
    </>
  );
}

function CashfreeCheckoutContent({
  offer,
  defaultSelection,
  pricing,
  onSuccess,
}: Omit<CashfreeCheckoutModalProps, 'open' | 'onClose'>) {
  const [selection, setSelection] = useState<CheckoutSelection>(
    defaultSelection ?? (offer ? 'SINGLE_COUPON' : 'YEARLY_PLAN')
  );
  const [referralCode, setReferralCode] = useState(() => readStoredRef());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [testOrder, setTestOrder] = useState<{
    orderId: string;
    amount: number;
    orderType: CheckoutSelection;
  } | null>(null);

  const singlePrice = offer?.price ?? pricing.defaultCouponPrice;

  const selectedAmount =
    selection === 'SINGLE_COUPON'
      ? singlePrice
      : selection === 'MONTHLY_PLAN'
        ? pricing.monthlyPlanPrice
        : pricing.yearlyPlanPrice;

  const startCashfreeCheckout = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/payments/cashfree/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderType: selection,
          offerId: selection === 'SINGLE_COUPON' ? offer?.id : undefined,
          referralCode: referralCode.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        order?: { order_id: string; amount: number; order_type: CheckoutSelection };
        paymentSessionId?: string;
        sdkMode?: 'sandbox' | 'production';
        gatewayMode?: 'CASHFREE_LIVE' | 'CASHFREE_SANDBOX' | 'TEST_MODE';
        cashfreeConfigured?: boolean;
      };

      if (!res.ok || !data.ok || !data.order || !data.paymentSessionId) {
        setError(data.error ?? 'Could not initiate Cashfree checkout.');
        return;
      }

      if (data.gatewayMode === 'TEST_MODE' || !data.cashfreeConfigured) {
        setTestOrder({
          orderId: data.order.order_id,
          amount: data.order.amount,
          orderType: data.order.order_type,
        });
        return;
      }

      if (typeof window.Cashfree === 'function') {
        const cf = window.Cashfree({ mode: data.sdkMode ?? 'sandbox' });
        const cfRes = await cf.checkout({
          paymentSessionId: data.paymentSessionId,
          redirectTarget: '_modal',
        });
        if (cfRes?.error) {
          setError(cfRes.error.message ?? 'Cashfree checkout was cancelled.');
          return;
        }
        const verifyRes = await fetch('/api/payments/cashfree/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: data.order.order_id }),
        });
        const verifyData = (await verifyRes.json()) as {
          ok?: boolean;
          paid?: boolean;
          error?: string;
          coupon?: CustomerCouponView;
          planActivated?: 'NONE' | 'MONTHLY' | 'YEARLY';
          planExpiresAt?: string;
        };
        if (!verifyRes.ok || !verifyData.paid) {
          setError(
            verifyData.error ?? 'Payment is still pending. Check My Panel shortly.'
          );
          return;
        }
        onSuccess({
          orderType: selection,
          coupon: verifyData.coupon,
          planActivated: verifyData.planActivated,
          planExpiresAt: verifyData.planExpiresAt,
        });
      } else {
        setError('Cashfree SDK failed to load. Refresh and try again.');
      }
    } catch {
      setError('Network error initiating checkout.');
    } finally {
      setBusy(false);
    }
  };

  const completeTestOrder = async (simulateSuccess: boolean) => {
    if (!testOrder) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/payments/cashfree/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: testOrder.orderId,
          simulateSuccess,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        paid?: boolean;
        error?: string;
        coupon?: CustomerCouponView;
        planActivated?: 'NONE' | 'MONTHLY' | 'YEARLY';
        planExpiresAt?: string;
      };

      if (!res.ok) {
        setError(data.error ?? 'Could not verify test payment.');
        return;
      }

      if (!data.paid) {
        setTestOrder(null);
        setError('Payment cancelled.');
        return;
      }

      onSuccess({
        orderType: testOrder.orderType,
        coupon: data.coupon,
        planActivated: data.planActivated,
        planExpiresAt: data.planExpiresAt,
      });
    } catch {
      setError('Network error completing payment.');
    } finally {
      setBusy(false);
    }
  };

  if (testOrder) {
    return (
      <div className="space-y-4">
        <div className="rounded-[var(--radius-md)] border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--color-brand)]">
            <span>Cashfree PG Sandbox Test</span>
            <span className="font-mono-code">{testOrder.orderId}</span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[var(--color-text)] tabular-nums">
            ₹{testOrder.amount}
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
            Sandbox simulator active (configure{' '}
            <code className="font-mono-code">CASHFREE_APP_ID</code> &amp;{' '}
            <code className="font-mono-code">CASHFREE_SECRET_KEY</code> for live
            Cashfree gateway).
          </p>
        </div>

        {error && (
          <p className="rounded-[var(--radius-md)] bg-[var(--color-expired-bg)] px-3 py-2 text-sm font-medium text-[var(--color-expired)]">
            {error}
          </p>
        )}

        <div className="grid gap-2.5 sm:grid-cols-2">
          <Button
            type="button"
            variant="savings"
            fullWidth
            disabled={busy}
            onClick={() => void completeTestOrder(true)}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{busy ? 'Processing...' : 'Pay & Confirm (UPI/Card)'}</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            disabled={busy}
            onClick={() => void completeTestOrder(false)}
          >
            Cancel Payment
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {offer && (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-brand)]">
            {offer.shopName}
          </p>
          <p className="mt-0.5 text-sm font-bold text-[var(--color-text)]">
            {offer.title}
          </p>
        </div>
      )}

      <div className="space-y-2.5">
        {offer && (
          <button
            type="button"
            onClick={() => setSelection('SINGLE_COUPON')}
            className={`flex w-full cursor-pointer items-center justify-between rounded-[var(--radius-md)] border p-3.5 text-left transition ${
              selection === 'SINGLE_COUPON'
                ? 'border-[var(--color-brand)] bg-[var(--color-brand-subtle)] ring-1 ring-[var(--color-brand)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-bg)] text-[var(--color-brand)] shadow-xs">
                <Ticket className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-[var(--color-text)]">
                  Buy Single Coupon
                </p>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  One-time QR pass for this offer only
                </p>
              </div>
            </div>
            <span className="text-lg font-extrabold text-[var(--color-text)] tabular-nums">
              ₹{singlePrice}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setSelection('MONTHLY_PLAN')}
          className={`flex w-full cursor-pointer items-center justify-between rounded-[var(--radius-md)] border p-3.5 text-left transition ${
            selection === 'MONTHLY_PLAN'
              ? 'border-[var(--color-brand)] bg-[var(--color-brand-subtle)] ring-1 ring-[var(--color-brand)]'
              : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-bg)] text-[var(--color-brand)] shadow-xs">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-[var(--color-text)]">
                Monthly Unlimited Plan
              </p>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Unlock coupons across all shops for 30 days
              </p>
            </div>
          </div>
          <span className="text-lg font-extrabold text-[var(--color-text)] tabular-nums">
            ₹{pricing.monthlyPlanPrice}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelection('YEARLY_PLAN')}
          className={`relative flex w-full cursor-pointer items-center justify-between rounded-[var(--radius-md)] border p-3.5 text-left transition ${
            selection === 'YEARLY_PLAN'
              ? 'border-[var(--color-savings)] bg-[var(--color-savings-bg)] ring-1 ring-[var(--color-savings)]'
              : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-bg)] text-[var(--color-savings)] shadow-xs">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-[var(--color-text)]">
                  1-Year Unlimited Plan
                </p>
                <span className="rounded-full bg-[var(--color-savings)] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Best Value
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)]">
                365 days unlimited + {pricing.referralCommissionPercent}% referral
                rewards
              </p>
            </div>
          </div>
          <span className="text-lg font-extrabold text-[var(--color-savings)] tabular-nums">
            ₹{pricing.yearlyPlanPrice}
          </span>
        </button>
      </div>

      {selection === 'YEARLY_PLAN' && (
        <div>
          <label
            htmlFor="checkout-referral"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)]"
          >
            <Gift className="h-3.5 w-3.5 text-[var(--color-brand)]" aria-hidden="true" />
            <span>Have a Friend&apos;s Referral Code? (Optional)</span>
          </label>
          <input
            id="checkout-referral"
            type="text"
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
            placeholder="Enter referral code (e.g. SPRAH4K9)"
            className="font-mono-code h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 text-sm uppercase text-[var(--color-text)] focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none"
          />
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-expired)]"
        >
          {error}
        </div>
      )}

      <Button
        type="button"
        variant="primary"
        fullWidth
        disabled={busy}
        onClick={() => void startCashfreeCheckout()}
      >
        <CreditCard className="h-4 w-4" aria-hidden="true" />
        <span>
          {busy
            ? 'Opening Cashfree...'
            : `Pay ₹${selectedAmount} via Cashfree`}
        </span>
      </Button>

      <p className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--color-text-muted)]">
        <Lock className="h-3 w-3 text-[var(--color-savings)]" aria-hidden="true" />
        <span>Secured by Cashfree Payments · UPI, Cards &amp; Netbanking</span>
        <ShieldCheck className="h-3 w-3 text-[var(--color-savings)]" aria-hidden="true" />
      </p>
    </div>
  );
}
