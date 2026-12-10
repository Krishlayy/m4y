'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Store,
  Tag,
  ThumbsDown,
  ThumbsUp,
  Ticket,
} from 'lucide-react';
import { Badge, Button } from '@/components/ui/Primitives';
import type { PublicOfferView } from '@/lib/coupon-service';
import { formatShortDate, isIsoExpired } from '@/lib/coupon-utils';

export function isOfferUnavailable(offer: PublicOfferView): boolean {
  return offer.remainingCoupons <= 0 || isIsoExpired(offer.validUntil);
}

export function sortOffersActiveFirst(
  offers: PublicOfferView[]
): PublicOfferView[] {
  return [...offers].sort((a, b) => {
    const aUnavailable = isOfferUnavailable(a) ? 1 : 0;
    const bUnavailable = isOfferUnavailable(b) ? 1 : 0;
    if (aUnavailable !== bUnavailable) {
      return aUnavailable - bUnavailable;
    }
    return 0;
  });
}

interface CouponCardProps {
  offer: PublicOfferView;
  isCollecting?: boolean;
  isRevealed?: boolean;
  onCollect: (offerId: number) => void;
  onRevealCode: (offerId: number, code: string) => void;
  onViewQr: (offer: PublicOfferView) => void;
  onCopied: (code: string) => void;
  hideStoreLink?: boolean;
}

export function CouponCard({
  offer,
  isCollecting = false,
  isRevealed = false,
  onCollect,
  onRevealCode,
  onViewQr,
  onCopied,
  hideStoreLink = false,
}: CouponCardProps) {
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [copiedJustNow, setCopiedJustNow] = useState(false);

  const collected = offer.collectedCoupon;
  const expired = isIsoExpired(offer.validUntil);
  const soldOut = offer.remainingCoupons <= 0;
  const unavailable = expired || soldOut;
  const isCodePass = offer.minBill === 0;

  const discountLabel =
    offer.discountType === 'PERCENT'
      ? `${offer.discountValue}% OFF`
      : `₹${offer.discountValue} OFF`;

  const remainingRatio = Math.max(
    0,
    Math.min(
      100,
      Math.round((offer.remainingCoupons / Math.max(1, offer.maxCoupons)) * 100)
    )
  );

  const triggerCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedJustNow(true);
      onCopied(code);
      setTimeout(() => setCopiedJustNow(false), 1800);
    } catch {
      onCopied(code);
    }
  };

  return (
    <article
      className={`flex flex-col justify-between overflow-hidden rounded-[var(--radius-lg)] border transition duration-200 ${
        unavailable
          ? 'border-[var(--color-border)] bg-[var(--color-surface-muted)] opacity-75 grayscale-[25%]'
          : 'border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)] hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]'
      }`}
    >
      {/* Top Status Stripe */}
      <div
        className={`h-1.5 w-full ${
          unavailable
            ? 'bg-[var(--color-border-strong)]'
            : collected
              ? 'bg-[var(--color-savings)]'
              : 'bg-[var(--color-brand)]'
        }`}
      />

      {/* Store Row + Deal/Code Type */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]/55 px-5 py-3">
        <div className="flex min-w-0 items-center gap-3">
          {offer.shopImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={offer.shopImageUrl}
              alt={offer.shopName}
              width={44}
              height={44}
              loading="lazy"
              className="h-11 w-11 shrink-0 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]"
            >
              <Store className="h-5 w-5" />
            </span>
          )}
          <div className="min-w-0">
            {hideStoreLink ? (
              <p className="truncate text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                {offer.shopName}
              </p>
            ) : (
              <Link
                href={`/offers/${offer.shopSlug}`}
                className="block truncate text-xs font-bold uppercase tracking-wider text-[var(--color-brand-hover)] hover:underline"
              >
                {offer.shopName}
              </Link>
            )}
            <p className="truncate text-xs text-[var(--color-text-muted)]">
              {offer.shopAddress}
            </p>
          </div>
        </div>

        <Badge variant={expired ? 'expired' : soldOut ? 'neutral' : isCodePass ? 'brand' : 'amber'}>
          <Tag className="h-3 w-3" aria-hidden="true" />
          <span>
            {expired
              ? 'Expired'
              : soldOut
                ? 'Claimed out'
                : isCodePass
                  ? 'Code'
                  : `Deal · ₹${offer.minBill}+`}
          </span>
        </Badge>
      </div>

      {/* Big Discount + 1-Line Title + Verified Signals */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <p
              className={`text-2xl font-extrabold tracking-tight tabular-nums ${
                unavailable
                  ? 'text-[var(--color-text-muted)]'
                  : 'text-[var(--color-brand)]'
              }`}
            >
              {discountLabel}
            </p>
            {!unavailable && (
              <Badge variant="savings">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                <span>
                  {offer.issuedCount > 0
                    ? `Verified · ${offer.issuedCount} claimed`
                    : 'Verified today'}
                </span>
              </Badge>
            )}
          </div>

          <h2
            title={offer.title}
            className="truncate text-base font-bold text-[var(--color-text)]"
          >
            {offer.title}
          </h2>

          <p className="line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {offer.description}
          </p>
        </div>

        {/* Expiry + Inventory + Action / Show Code Flow */}
        <div className="mt-5 space-y-3 border-t border-[var(--color-border)] pt-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
              <span>
                {expired
                  ? `Ended ${formatShortDate(offer.validUntil)}`
                  : `Expires ${formatShortDate(offer.validUntil)}`}
              </span>
              <span className="tabular-nums font-semibold text-[var(--color-text-secondary)]">
                {offer.remainingCoupons} / {offer.maxCoupons} left
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  unavailable
                    ? 'bg-[var(--color-border-strong)]'
                    : remainingRatio < 25
                      ? 'bg-[var(--accent-amber)]'
                      : 'bg-[var(--color-savings)]'
                }`}
                style={{ width: `${remainingRatio}%` }}
              />
            </div>
          </div>

          {collected ? (
            <div className="space-y-2.5">
              {isRevealed ? (
                <div className="space-y-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-savings)] bg-[var(--color-savings-bg)] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-base font-extrabold tracking-wider text-[var(--color-text)]">
                      {collected.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => void triggerCopy(collected.code)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-white px-3 text-xs font-semibold text-[var(--color-savings)] shadow-[var(--shadow-sm)] transition hover:bg-[var(--color-brand-subtle)]"
                    >
                      {copiedJustNow ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onViewQr(offer)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 font-semibold text-[var(--color-brand-hover)] hover:underline"
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      <span>Show QR Pass</span>
                    </button>

                    <a
                      href={`/offers/${offer.shopSlug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
                    >
                      <span>Open Store</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  variant={collected.status === 'USED' ? 'secondary' : 'savings'}
                  fullWidth
                  onClick={() => {
                    void triggerCopy(collected.code);
                    onRevealCode(offer.id, collected.code);
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {collected.status === 'USED'
                      ? `Used · ${collected.code}`
                      : 'Show Code & Copy'}
                  </span>
                </Button>
              )}

              {/* Trust Feedback Row */}
              <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
                <span>Did this work?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Mark coupon as working"
                    aria-pressed={feedback === 'up'}
                    onClick={() => setFeedback('up')}
                    className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border px-2 transition ${
                      feedback === 'up'
                        ? 'border-[var(--color-savings)] bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                        : 'border-[var(--color-border)] bg-white hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Report coupon issue"
                    aria-pressed={feedback === 'down'}
                    onClick={() => setFeedback('down')}
                    className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border px-2 transition ${
                      feedback === 'down'
                        ? 'border-[var(--color-expired)] bg-[var(--color-expired-bg)] text-[var(--color-expired)]'
                        : 'border-[var(--color-border)] bg-white hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="primary"
              fullWidth
              disabled={unavailable || isCollecting}
              onClick={() => onCollect(offer.id)}
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              <span>
                {expired
                  ? 'Expired'
                  : soldOut
                    ? 'Claimed out'
                    : isCollecting
                      ? 'Revealing...'
                      : isCodePass
                        ? 'Show Code'
                        : 'Get Deal'}
              </span>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
