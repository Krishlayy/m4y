'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search, Store, Tag, X } from 'lucide-react';
import type { PublicOfferView, ShopDirectoryItem } from '@/lib/coupon-service';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  shops: ShopDirectoryItem[];
  offers?: PublicOfferView[];
  onSelectShopSlug?: (slug: string) => void;
  placeholder?: string;
  size?: 'md' | 'lg';
}

export function SearchBar({
  value,
  onChange,
  shops,
  offers = [],
  onSelectShopSlug,
  placeholder = 'Search shops, deals, or categories...',
  size = 'md',
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setFocused(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFocused(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const normalized = value.trim().toLowerCase();

  const matchedShops = useMemo(() => {
    if (!normalized) return shops.slice(0, 4);
    return shops
      .filter(
        (s) =>
          s.name.toLowerCase().includes(normalized) ||
          s.category.toLowerCase().includes(normalized) ||
          s.address.toLowerCase().includes(normalized)
      )
      .slice(0, 4);
  }, [normalized, shops]);

  const matchedOffers = useMemo(() => {
    if (!normalized) return [];
    return offers
      .filter(
        (o) =>
          o.title.toLowerCase().includes(normalized) ||
          o.shopName.toLowerCase().includes(normalized) ||
          o.shopCategory.toLowerCase().includes(normalized)
      )
      .slice(0, 4);
  }, [normalized, offers]);

  const showSuggestions =
    focused &&
    (normalized.length > 0 || matchedShops.length > 0) &&
    (matchedShops.length > 0 || matchedOffers.length > 0);

  const heightClass = size === 'lg' ? 'h-12 text-base' : 'h-11 text-sm';

  return (
    <div ref={containerRef} className="relative w-full">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-brand)]"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onFocus={() => setFocused(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setFocused(true);
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`block w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white pl-10 pr-11 font-medium text-[var(--color-text)] shadow-[var(--shadow-sm)] transition duration-150 placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-brand)] focus:outline-none ${heightClass}`}
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            setFocused(false);
          }}
          aria-label="Clear search"
          className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {showSuggestions && (
        <div
          role="region"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-md)]"
        >
          {matchedShops.length > 0 && (
            <div className="p-2">
              <p className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                {normalized ? 'Matching Stores' : 'Popular Stores'}
              </p>
              <div className="space-y-0.5">
                {matchedShops.map((shop) =>
                  onSelectShopSlug ? (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => {
                        onSelectShopSlug(shop.slug);
                        setFocused(false);
                      }}
                      className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-2.5 py-2 text-left transition hover:bg-[var(--color-brand-subtle)]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {shop.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={shop.imageUrl}
                            alt={shop.name}
                            width={28}
                            height={28}
                            loading="lazy"
                            className="h-7 w-7 shrink-0 rounded-[var(--radius-sm)] border border-[var(--color-border)] object-cover"
                          />
                        ) : (
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
                            <Store className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        )}
                        <span className="truncate text-sm font-semibold text-[var(--color-text)]">
                          {shop.name}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-[var(--color-savings)]">
                        {shop.totalOffers}{' '}
                        {shop.totalOffers === 1 ? 'pass' : 'passes'}
                      </span>
                    </button>
                  ) : (
                    <Link
                      key={shop.id}
                      href={`/offers/${shop.slug}`}
                      onClick={() => setFocused(false)}
                      className="flex min-h-[44px] items-center justify-between gap-3 rounded-[var(--radius-sm)] px-2.5 py-2 transition hover:bg-[var(--color-brand-subtle)]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {shop.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={shop.imageUrl}
                            alt={shop.name}
                            width={28}
                            height={28}
                            loading="lazy"
                            className="h-7 w-7 shrink-0 rounded-[var(--radius-sm)] border border-[var(--color-border)] object-cover"
                          />
                        ) : (
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
                            <Store className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        )}
                        <span className="truncate text-sm font-semibold text-[var(--color-text)]">
                          {shop.name}
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--color-brand)]">
                        {shop.totalOffers} deals
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </Link>
                  )
                )}
              </div>
            </div>
          )}

          {matchedOffers.length > 0 && (
            <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-muted)]/60 p-2">
              <p className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Matching Coupons
              </p>
              <div className="space-y-0.5">
                {matchedOffers.map((offer) => (
                  <Link
                    key={offer.id}
                    href={`/offers/${offer.shopSlug}`}
                    onClick={() => setFocused(false)}
                    className="flex min-h-[44px] items-center justify-between gap-3 rounded-[var(--radius-sm)] px-2.5 py-2 transition hover:bg-white"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Tag
                        className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]"
                        aria-hidden="true"
                      />
                      <span className="truncate text-sm font-medium text-[var(--color-text)]">
                        {offer.title}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-[var(--color-brand-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--color-brand-hover)]">
                      {offer.discountType === 'PERCENT'
                        ? `${offer.discountValue}% OFF`
                        : `₹${offer.discountValue} OFF`}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
