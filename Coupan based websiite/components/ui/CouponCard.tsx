'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Navigation,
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
import {
  buildGoogleMapsDirectionsUrl,
  formatShortDate,
  isIsoExpired,
} from '@/lib/coupon-utils';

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
  hasActivePlan?: boolean;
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
  hasActivePlan = false,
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
      ? `${offer.discountValue}% off`
      : `₹${offer.discountValue} off`;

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
          : 'border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]'
      }`}
    >
      {/* Top Accent Bar */}
      <div
        className={`h-1.5 w-full ${
          unavailable
            ? 'bg-[var(--color-border-strong)]'
            : collected
              ? 'bg-[var(--color-savings)]'
              : 'brand-gradient'
        }`}
      />

      {/* Store Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]/60 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {offer.shopImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={offer.shopImageUrl}
              alt={offer.shopName}
              width={42}
              height={42}
              loading="lazy"
              className="h-10 w-10 shrink-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] object-cover sm:h-11 sm:w-11"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)] sm:h-11 sm:w-11"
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
                className="block truncate text-xs font-bold uppercase tracking-wider text-[var(--color-brand)] hover:underline"
              >
                {offer.shopName}
              </Link>
            )}
            <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
              <span className="truncate">{offer.shopAddress}</span>
              <a
                href={buildGoogleMapsDirectionsUrl({
                  name: offer.shopName,
                  address: offer.shopAddress,
                  mapsUrl: offer.shopMapsUrl,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[var(--color-brand)] hover:underline"
              >
                <Navigation className="h-3 w-3" aria-hidden="true" />
                <span>Maps</span>
              </a>
            </div>
          </div>
        </div>

        <Badge
          variant={
            expired ? 'expired' : soldOut ? 'neutral' : isCodePass ? 'brand' : 'amber'
          }
          className="shrink-0"
        >
          <Tag className="h-3 w-3" aria-hidden="true" />
          <span>
            {expired
              ? 'Expired'
              : soldOut
                ? 'Claimed out'
                : isCodePass
                  ? 'No min bill'
                  : `₹${offer.minBill}+ bill`}
          </span>
        </Badge>
      </div>

      {/* Discount & Details */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p
              className={`text-2xl font-extrabold tracking-tight tabular-nums ${
                unavailable
                  ? 'text-[var(--color-text-muted)]'
                  : 'brand-gradient-text'
              }`}
            >
              {discountLabel}
            </p>
            {!unavailable && (
              <div className="flex items-center gap-1.5">
                {!collected && (
                  <Badge variant={hasActivePlan || offer.price <= 0 ? 'savings' : 'brand'}>
                    {hasActivePlan
                      ? 'Plan ₹0'
                      : offer.price <= 0
                        ? 'Free'
                        : `Pass ₹${offer.price}`}
                  </Badge>
                )}
                <Badge variant="savings">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {offer.issuedCount > 0
                      ? `${offer.issuedCount} claimed`
                      : 'Live'}
                  </span>
                </Badge>
              </div>
            )}
          </div>

          <h3
            title={offer.title}
            className="truncate text-base font-bold text-[var(--color-text)]"
          >
            {offer.title}
          </h3>

          <p className="line-clamp-2 min-h-[2.6rem] text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {offer.description}
          </p>
        </div>

        {/* Inventory & CTA */}
        <div className="mt-4 space-y-3 border-t border-[var(--color-border)] pt-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
              <span>
                {expired
                  ? `Ended ${formatShortDate(offer.validUntil)}`
                  : `Valid till ${formatShortDate(offer.validUntil)}`}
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
                      ? 'bg-amber-500'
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
                    <span className="font-mono-code text-base font-extrabold tracking-wider text-[var(--color-text)]">
                      {collected.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => void triggerCopy(collected.code)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[var(--color-surface)] px-3 text-xs font-bold text-[var(--color-savings)] shadow-[var(--shadow-sm)] transition hover:opacity-90"
                    >
                      {copiedJustNow ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onViewQr(offer)}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 font-bold text-[var(--color-brand)] hover:underline"
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      <span>Show Counter QR</span>
                    </button>

                    <a
                      href={`/offers/${offer.shopSlug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
                    >
                      <span>Store</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="savings"
                    className="px-3 text-xs"
                    onClick={() => {
                      void triggerCopy(collected.code);
                      onRevealCode(offer.id, collected.code);
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {collected.status === 'USED'
                        ? `Used · ${collected.code}`
                        : 'Show Code'}
                    </span>
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="px-3 text-xs"
                    onClick={() => onViewQr(offer)}
                  >
                    <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Show QR</span>
                  </Button>
                </div>
              )}

              {/* Trust Feedback Row */}
              <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
                <span>Worked at counter?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Mark coupon as working"
                    aria-pressed={feedback === 'up'}
                    onClick={() => setFeedback('up')}
                    className={`inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-full border px-2 transition ${
                      feedback === 'up'
                        ? 'border-[var(--color-savings)] bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Report coupon issue"
                    aria-pressed={feedback === 'down'}
                    onClick={() => setFeedback('down')}
                    className={`inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-full border px-2 transition ${
                      feedback === 'down'
                        ? 'border-[var(--color-expired)] bg-[var(--color-expired-bg)] text-[var(--color-expired)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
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
                      ? 'Processing...'
                      : hasActivePlan || offer.price <= 0
                        ? 'Unlock with Pass (₹0)'
                        : `Get Coupon · ₹${offer.price}`}
              </span>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
