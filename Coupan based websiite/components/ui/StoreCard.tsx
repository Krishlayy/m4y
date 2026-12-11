import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, MapPin, Navigation, Star, Store } from 'lucide-react';
import { Badge } from '@/components/ui/Primitives';
import { buildGoogleMapsDirectionsUrl } from '@/lib/coupon-utils';
import type { ShopDirectoryItem } from '@/lib/coupon-service';

interface StoreCardProps {
  shop: ShopDirectoryItem;
  rankIndex?: number;
}

const CARD_GRADIENTS = [
  'from-[#FF9F1C] via-[#E85D04] to-[#6A1B09]',
  'from-[#F59E0B] via-[#B45309] to-[#451A03]',
  'from-[#EC4899] via-[#BE185D] to-[#4C0519]',
  'from-[#10B981] via-[#047857] to-[#022C22]',
];

export function StoreCard({ shop, rankIndex }: StoreCardProps) {
  const grad = CARD_GRADIENTS[(rankIndex ?? shop.id) % CARD_GRADIENTS.length];
  const mapsDirectionsUrl = buildGoogleMapsDirectionsUrl({
    name: shop.name,
    address: shop.address,
    mapsUrl: shop.mapsUrl,
  });

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]">
      {/* Visual Photo / Gradient Top Banner */}
      <Link href={`/offers/${shop.slug}`} className="block flex-1">
        <div className={`relative h-36 w-full overflow-hidden bg-gradient-to-br ${grad}`}>
          {shop.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shop.imageUrl}
              alt={shop.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/25">
              <Store className="h-14 w-14" aria-hidden="true" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

          <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
            {(rankIndex !== undefined || shop.isTopRated) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-0.5 text-[11px] font-extrabold text-stone-950 shadow-xs">
                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>
                  {rankIndex !== undefined ? `#${rankIndex + 1} Editor's pick` : "Editor's pick"}
                </span>
              </span>
            )}
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs tabular-nums">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span>{(shop.rating ?? 4.8).toFixed(1)}</span>
            </span>
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-white/80">
                {shop.category}
              </p>
              <h3 className="truncate text-lg font-extrabold leading-tight">
                {shop.name}
              </h3>
            </div>
            <Badge variant="savings" className="shrink-0 shadow-xs">
              {shop.totalOffers} {shop.totalOffers === 1 ? 'deal' : 'deals'}
            </Badge>
          </div>
        </div>

        {/* Body & Description */}
        <div className="px-4 pt-4">
          <p className="line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
            {shop.description ||
              shop.tagline ||
              'Verified partner business passes redeemable at the counter.'}
          </p>
        </div>
      </Link>

      {/* Address, Google Maps Directions & View Deals */}
      <div className="p-4 pt-3">
        <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
          <a
            href={mapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${shop.name} in Google Maps`}
            className="inline-flex min-w-0 items-center gap-1.5 text-xs text-[var(--color-text-muted)] transition hover:text-[var(--color-brand)]"
          >
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]"
              aria-hidden="true"
            />
            <span className="truncate underline decoration-dotted underline-offset-2">
              {shop.address}
            </span>
          </a>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Get Google Maps directions to ${shop.name}`}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--color-text)] transition hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
            >
              <Navigation className="h-3 w-3 text-[var(--color-brand)]" aria-hidden="true" />
              <span>Maps</span>
            </a>

            <Link
              href={`/offers/${shop.slug}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-brand)] hover:underline"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-savings)]" aria-hidden="true" />
              <span>Deals</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
