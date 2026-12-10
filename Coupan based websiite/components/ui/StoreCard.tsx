import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, MapPin, Store } from 'lucide-react';
import { Badge } from '@/components/ui/Primitives';
import type { ShopDirectoryItem } from '@/lib/coupon-service';

interface StoreCardProps {
  shop: ShopDirectoryItem;
}

export function StoreCard({ shop }: StoreCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-sm)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {shop.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shop.imageUrl}
                alt={shop.name}
                width={48}
                height={48}
                loading="lazy"
                className="h-12 w-12 shrink-0 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]"
              >
                <Store className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-xs font-semibold uppercase tracking-wider text-[var(--color-brand-hover)]">
                  {shop.category}
                </p>
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-savings)]"
                  aria-label="Verified store"
                />
              </div>
              <h3 className="truncate text-base font-bold text-[var(--color-text)]">
                {shop.name}
              </h3>
            </div>
          </div>

          <Badge variant="savings" className="shrink-0">
            {shop.totalOffers} {shop.totalOffers === 1 ? 'deal' : 'deals'}
          </Badge>
        </div>

        <p className="line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-[var(--color-text-secondary)]">
          {shop.description ||
            shop.tagline ||
            'Verified neighborhood outlet passes redeemable at the billing counter.'}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
          <MapPin
            className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]"
            aria-hidden="true"
          />
          <span className="truncate">{shop.address}</span>
        </span>

        <Link
          href={`/offers/${shop.slug}`}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-[var(--radius-sm)] px-2 text-xs font-bold text-[var(--color-brand)] transition duration-150 hover:text-[var(--color-brand-hover)]"
        >
          <span>View Store</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
