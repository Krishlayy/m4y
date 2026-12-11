'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Primitives';

export function CheckoutReturnClient({ orderId }: { orderId: string }) {
  const [status, setStatus] = useState<'loading' | 'paid' | 'failed'>(
    orderId ? 'loading' : 'failed'
  );
  const [message, setMessage] = useState(
    orderId ? 'Verifying your Cashfree payment...' : 'Missing order ID.'
  );

  useEffect(() => {
    if (!orderId) {
      return;
    }
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/payments/cashfree/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          paid?: boolean;
          error?: string;
          coupon?: { code: string };
          planActivated?: string;
        };
        if (!active) return;
        if (res.ok && data.paid) {
          setStatus('paid');
          setMessage(
            data.coupon
              ? `Payment confirmed! Your coupon code ${data.coupon.code} is ready in My Panel.`
              : `Payment confirmed! Your ${data.planActivated ?? ''} plan is now active.`
          );
        } else {
          setStatus('failed');
          setMessage(
            data.error ?? 'Payment was not completed. Please try again.'
          );
        }
      } catch {
        if (!active) return;
        setStatus('failed');
        setMessage('Could not reach verification server.');
      }
    })();
    return () => {
      active = false;
    };
  }, [orderId]);

  return (
    <div className="mx-auto max-w-md px-4 py-14 text-center">
      <div className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 shadow-[var(--shadow-md)]">
        {status === 'loading' ? (
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-[var(--color-brand)]" />
        ) : status === 'paid' ? (
          <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--color-savings)]" />
        ) : (
          <XCircle className="mx-auto h-12 w-12 text-[var(--color-expired)]" />
        )}

        <h1 className="mt-4 text-xl font-extrabold text-[var(--color-text)]">
          {status === 'loading'
            ? 'Confirming Payment'
            : status === 'paid'
              ? 'Payment Successful!'
              : 'Payment Pending / Failed'}
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          {message}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <Link href="/account">
            <Button type="button" variant="primary" fullWidth>
              Go to My Panel
            </Button>
          </Link>
          <Link href="/explore">
            <Button type="button" variant="secondary" fullWidth>
              Browse More Deals
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
