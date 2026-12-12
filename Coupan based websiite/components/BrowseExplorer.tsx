'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Coffee,
  Dumbbell,
  IceCream,
  Loader2,
  MapPin,
  Pizza,
  Scissors,
  SearchX,
  Sparkles,
  Stethoscope,
  Store,
  Ticket,
  Utensils,
  X,
} from 'lucide-react';
import { StoreCard } from '@/components/ui/StoreCard';
import type {
  PaginatedOffersResult,
  PublicOfferView,
  ShopDirectoryItem,
} from '@/lib/coupon-service';

export type BrowseMode = 'coupons' | 'restaurants';

const PREVIEW_LIMIT = 6;

function getCategoryIcon(cat: string) {
  const c = cat.toLowerCase();
  if (c.includes('salon') || c.includes('beauty') || c.includes('spa')) return Scissors;
  if (c.includes('property') || c.includes('real estate') || c.includes('dealer')) return Building2;
  if (c.includes('gym') || c.includes('fitness')) return Dumbbell;
  if (c.includes('clinic') || c.includes('dental') || c.includes('health')) return Stethoscope;
  if (c.includes('cafe') || c.includes('café') || c.includes('coffee')) return Coffee;
  if (c.includes('sweet') || c.includes('dessert') || c.includes('bakery')) return IceCream;
  if (c.includes('pizza')) return Pizza;
  if (c.includes('food') || c.includes('dining') || c.includes('dinner') || c.includes('restro')) return Utensils;
  return Store;
}

function formatDiscount(offer: PublicOfferView) {
  return offer.discountType === 'PERCENT'
    ? `${offer.discountValue}% off`
    : `₹${offer.discountValue} off`;
}

interface BrowseExplorerProps {
  shops: ShopDirectoryItem[];
  categories: string[];
  mode: BrowseMode;
  onModeChange: (mode: BrowseMode) => void;
  category: string;
  onCategoryChange: (category: string) => void;
  onViewAllCoupons: () => void;
}

export function BrowseExplorer({
  shops,
  categories,
  mode,
  onModeChange,
  category,
  onCategoryChange,
  onViewAllCoupons,
}: BrowseExplorerProps) {
  // Result is tagged with the category it was fetched for, so "loading" is
  // simply "the latest result is for a different category".
  const [result, setResult] = useState<{
    category: string;
    offers: PublicOfferView[];
    total: number;
    failed: boolean;
  } | null>(null);
  const loading = result?.category !== category;
  const failed = !loading && result?.failed === true;
  const offers = result?.offers ?? [];
  const offersTotal = result?.total ?? 0;

  const stats = useMemo(() => {
    const map = new Map<string, { spots: number; coupons: number }>();
    for (const s of shops) {
      const cur = map.get(s.category) ?? { spots: 0, coupons: 0 };
      cur.spots += 1;
      cur.coupons += s.totalOffers;
      map.set(s.category, cur);
    }
    return map;
  }, [shops]);

  const totalCoupons = useMemo(
    () => shops.reduce((sum, s) => sum + s.totalOffers, 0),
    [shops]
  );

  const tiles = useMemo(
    () => [
      {
        cat: 'ALL',
        label: 'Everything',
        icon: Sparkles,
        spots: shops.length,
        coupons: totalCoupons,
      },
      ...categories.map((cat) => ({
        cat,
        label: cat,
        icon: getCategoryIcon(cat),
        spots: stats.get(cat)?.spots ?? 0,
        coupons: stats.get(cat)?.coupons ?? 0,
      })),
    ],
    [categories, shops.length, totalCoupons, stats]
  );

  const matchingShops = useMemo(
    () =>
      category === 'ALL'
        ? shops
        : shops.filter((s) => s.category.toLowerCase() === category.toLowerCase()),
    [shops, category]
  );

  // Coupons are fetched server-side so the category filter covers every offer,
  // not just the handful preloaded on the page.
  useEffect(() => {
    if (mode !== 'coupons') return;
    const controller = new AbortController();
    const sp = new URLSearchParams({ page: '1', pageSize: String(PREVIEW_LIMIT) });
    if (category !== 'ALL') sp.set('category', category);

    fetch(`/api/offers?${sp.toString()}`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error('offers request failed');
        return res.json() as Promise<PaginatedOffersResult>;
      })
      .then((data) =>
        setResult({ category, offers: data.offers, total: data.total, failed: false })
      )
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setResult({ category, offers: [], total: 0, failed: true });
      });
    return () => controller.abort();
  }, [mode, category]);

  // On phones the results sit below the fold of the tile grid, so bring them into view.
  const selectCategory = (next: string) => {
    onCategoryChange(next);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      requestAnimationFrame(() =>
        document
          .getElementById('browse-panel')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      );
    }
  };

  const categoryLabel = category === 'ALL' ? 'every category' : category;

  return (
    <section
      id="browse"
      className="scroll-mt-20 border-b border-[var(--color-border)] bg-[var(--color-bg)] py-10 sm:py-16"
    >
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--color-brand)]">
            Find your spot
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl">
            What are you in the mood for?
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)] sm:text-base">
            Pick how you want to browse, then tap a category. Same categories, two ways in.
          </p>
        </div>

        {/* Mode switch */}
        <div
          role="tablist"
          aria-label="Browse by"
          className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-[var(--shadow-sm)]"
        >
          {(
            [
              { id: 'coupons', label: 'Coupons', icon: Ticket },
              { id: 'restaurants', label: 'Restaurants', icon: Store },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`browse-tab-${tab.id}`}
                aria-selected={active}
                aria-controls="browse-panel"
                onClick={() => onModeChange(tab.id)}
                className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-sm font-bold transition ${
                  active
                    ? 'brand-gradient text-white shadow-[var(--shadow-sm)]'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                }`}
              >
                <tab.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="hidden sm:inline">Browse </span>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Shared category tiles */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {tiles.map((tile) => {
            const active = category === tile.cat;
            const count = mode === 'coupons' ? tile.coupons : tile.spots;
            const unit =
              mode === 'coupons'
                ? count === 1
                  ? 'coupon'
                  : 'coupons'
                : count === 1
                  ? 'spot'
                  : 'spots';
            return (
              <button
                key={tile.cat}
                type="button"
                aria-pressed={active}
                onClick={() => selectCategory(active && tile.cat !== 'ALL' ? 'ALL' : tile.cat)}
                className={`group flex min-h-[96px] cursor-pointer sm:min-h-[112px] ${tile.cat === 'ALL' ? 'col-span-2 sm:col-span-1' : ''}  flex-col items-start justify-between rounded-[var(--radius-lg)] border p-4 text-left transition duration-200 hover:-translate-y-0.5 ${
                  active
                    ? 'brand-gradient border-transparent text-white shadow-[var(--shadow-md)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-[var(--shadow-sm)] hover:border-[var(--color-brand)] hover:shadow-[var(--shadow-md)]'
                }`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[var(--color-brand-subtle)] text-[var(--color-brand)]'
                  }`}
                >
                  <tile.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold leading-tight sm:text-base">
                    {tile.label}
                  </span>
                  <span
                    className={`mt-0.5 block text-xs font-semibold tabular-nums ${
                      active ? 'text-white/85' : 'text-[var(--color-text-muted)]'
                    }`}
                  >
                    {count} {unit}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Results */}
        <div
          id="browse-panel"
          role="tabpanel"
          aria-labelledby={`browse-tab-${mode}`}
          aria-live="polite"
          className="mt-10 scroll-mt-20"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-extrabold text-[var(--color-text)] sm:text-xl">
                {mode === 'coupons' ? 'Coupons in ' : 'Restaurants & spots in '}
                <span className="text-[var(--color-brand)]">{categoryLabel}</span>
              </h3>
              {category !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => onCategoryChange('ALL')}
                  aria-label={`Clear ${category} filter`}
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs font-bold text-[var(--color-text-secondary)] transition hover:border-[var(--color-brand)]"
                >
                  <span>Clear</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
            {mode === 'restaurants' ? (
              <Link
                href={
                  category === 'ALL'
                    ? '/explore'
                    : `/explore?category=${encodeURIComponent(category)}`
                }
                className="inline-flex items-center gap-1 text-sm font-bold text-[var(--color-brand)] hover:underline"
              >
                <span>See all on Explore</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={onViewAllCoupons}
                className="inline-flex cursor-pointer items-center gap-1 text-sm font-bold text-[var(--color-brand)] hover:underline"
              >
                <span>
                  {offersTotal > PREVIEW_LIMIT
                    ? `View all ${offersTotal} coupons & buy`
                    : 'Open coupon marketplace'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {mode === 'restaurants' ? (
            matchingShops.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {matchingShops.slice(0, PREVIEW_LIMIT).map((shop) => (
                  <StoreCard key={shop.id} shop={shop} />
                ))}
              </div>
            ) : (
              <EmptyState text={`No partner spots in ${categoryLabel} yet.`} />
            )
          ) : loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm font-semibold text-[var(--color-text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Finding coupons…</span>
            </div>
          ) : failed ? (
            <EmptyState text="Could not load coupons. Please try again." />
          ) : offers.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {offers.map((offer) => (
                <CouponTile key={offer.id} offer={offer} />
              ))}
            </div>
          ) : (
            <EmptyState text={`No live coupons in ${categoryLabel} right now.`} />
          )}
        </div>
      </div>
    </section>
  );
}

function CouponTile({ offer }: { offer: PublicOfferView }) {
  return (
    <Link
      href={`/offers/${offer.shopSlug}`}
      className="group flex h-full flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-brand)] hover:shadow-[var(--shadow-md)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
            {offer.shopCategory}
          </p>
          <h4 className="mt-0.5 truncate text-base font-extrabold text-[var(--color-text)]">
            {offer.shopName}
          </h4>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[var(--color-text-secondary)]">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{offer.shopAddress}</span>
          </p>
        </div>
        <span className="brand-gradient shrink-0 rounded-xl px-3 py-1.5 text-sm font-extrabold text-white">
          {formatDiscount(offer)}
        </span>
      </div>
      <div>
        <p className="line-clamp-2 text-sm font-semibold text-[var(--color-text)]">
          {offer.title}
        </p>
        <div className="mt-3 flex items-center justify-between text-xs font-bold">
          <span className="rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1 text-[var(--color-text-secondary)]">
            {offer.minBill > 0 ? `Bills ₹${offer.minBill}+` : 'No minimum bill'}
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--color-brand)]">
            <span>{offer.price > 0 ? `Get for ₹${offer.price}` : 'Get free'}</span>
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center">
      <SearchX className="h-8 w-8 text-[var(--color-text-muted)]" aria-hidden="true" />
      <p className="text-sm font-semibold text-[var(--color-text-secondary)]">{text}</p>
    </div>
  );
}
