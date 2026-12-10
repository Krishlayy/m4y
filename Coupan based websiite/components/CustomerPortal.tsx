'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  LogOut,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Store,
  Tag,
  Ticket,
} from 'lucide-react';
import type { AuthUserSummary } from '@/components/OtpLoginCard';
import { CustomerGoogleCard } from '@/components/CustomerGoogleCard';
import { QrCodeDisplay } from '@/components/QrCodeDisplay';
import {
  CouponCard,
  sortOffersActiveFirst,
} from '@/components/ui/CouponCard';
import {
  Badge,
  Button,
  CouponCardSkeleton,
  Modal,
  Pagination,
  Tabs,
  Toast,
} from '@/components/ui/Primitives';
import { SearchBar } from '@/components/ui/SearchBar';
import { formatShortDate } from '@/lib/coupon-utils';
import type {
  CustomerCouponView,
  PaginatedOffersResult,
  PublicOfferView,
  ShopDirectoryItem,
} from '@/lib/coupon-service';

interface CustomerPortalProps {
  initialUser: AuthUserSummary | null;
  initialOffersPage: PaginatedOffersResult;
  initialCategories: string[];
  initialShops: ShopDirectoryItem[];
  initialCoupons: CustomerCouponView[];
  googleEnabled?: boolean;
  initialAuthError?: string | null;
  hideHero?: boolean;
  nextPath?: string;
  externalSearchQuery?: string;
  onExternalSearchChange?: (q: string) => void;
  externalCategory?: string;
  onExternalCategoryChange?: (cat: string) => void;
}

type OfferSubTab = 'ALL' | 'CODES' | 'DEALS' | 'PASSES';

export function CustomerPortal({
  initialUser,
  initialOffersPage,
  initialCategories,
  initialShops,
  initialCoupons,
  googleEnabled = false,
  initialAuthError = null,
  hideHero = false,
  nextPath = '/explore',
  externalSearchQuery,
  onExternalSearchChange,
  externalCategory,
  onExternalCategoryChange,
}: CustomerPortalProps) {
  const [user, setUser] = useState<AuthUserSummary | null>(initialUser);
  const [offers, setOffers] = useState<PublicOfferView[]>(
    initialOffersPage.offers
  );
  const [totalOffers, setTotalOffers] = useState(initialOffersPage.total);
  const [totalShops, setTotalShops] = useState(
    initialOffersPage.totalActiveShops
  );
  const [page, setPage] = useState(initialOffersPage.page);
  const [totalPages, setTotalPages] = useState(initialOffersPage.totalPages);

  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const [internalCategory, setInternalCategory] = useState('ALL');
  const [selectedShopSlug, setSelectedShopSlug] = useState('ALL');
  const [loadingOffers, setLoadingOffers] = useState(false);

  const searchQuery = externalSearchQuery ?? internalSearchQuery;
  const setSearchQuery = (val: string) => {
    setInternalSearchQuery(val);
    onExternalSearchChange?.(val);
  };

  const selectedCategory = externalCategory ?? internalCategory;
  const setSelectedCategory = (val: string) => {
    setInternalCategory(val);
    onExternalCategoryChange?.(val);
  };

  const [coupons, setCoupons] = useState<CustomerCouponView[]>(initialCoupons);
  const [activeTab, setActiveTab] = useState<OfferSubTab>('ALL');
  const [collectingOfferId, setCollectingOfferId] = useState<number | null>(
    null
  );
  const [revealedCodes, setRevealedCodes] = useState<Record<number, boolean>>(
    {}
  );
  const [qrModalOffer, setQrModalOffer] = useState<PublicOfferView | null>(
    null
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'SHOP' | 'CATEGORY' | null>(
    null
  );
  const [refreshingWallet, setRefreshingWallet] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'info' | 'error';
  } | null>(
    initialAuthError ? { variant: 'error', message: initialAuthError } : null
  );

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toolbarRef = useRef<HTMLElement | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!openDropdown) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        toolbarRef.current &&
        !toolbarRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openDropdown]);

  const fetchOffers = async (opts?: {
    q?: string;
    category?: string;
    shopSlug?: string;
    targetPage?: number;
  }) => {
    setLoadingOffers(true);
    try {
      const q = opts?.q ?? searchQuery;
      const category = opts?.category ?? selectedCategory;
      const shopSlug = opts?.shopSlug ?? selectedShopSlug;
      const targetPage = opts?.targetPage ?? 1;

      const sp = new URLSearchParams({
        page: String(targetPage),
        pageSize: '12',
      });
      if (q.trim()) sp.set('q', q.trim());
      if (category !== 'ALL') sp.set('category', category);
      if (shopSlug !== 'ALL') sp.set('shopSlug', shopSlug);

      const res = await fetch(`/api/offers?${sp.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as PaginatedOffersResult;
      setOffers(data.offers);
      setTotalOffers(data.total);
      setTotalShops(data.totalActiveShops);
      setPage(data.page);
      setTotalPages(data.totalPages);
    } finally {
      setLoadingOffers(false);
    }
  };

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    searchTimerRef.current = setTimeout(() => {
      void fetchOffers({
        q: searchQuery,
        category: selectedCategory,
        shopSlug: selectedShopSlug,
        targetPage: 1,
      });
    }, 180);

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, selectedCategory, selectedShopSlug]);

  const fetchWallet = async () => {
    setRefreshingWallet(true);
    try {
      const res = await fetch('/api/customer/coupons', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { coupons?: CustomerCouponView[] };
      if (data.coupons) {
        setCoupons(data.coupons);
      }
    } finally {
      setRefreshingWallet(false);
    }
  };

  const executeCollect = async (offerId: number) => {
    setCollectingOfferId(offerId);
    try {
      const res = await fetch('/api/customer/coupons/collect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offerId }),
      });

      const data = (await res.json()) as {
        error?: string;
        alreadyCollected?: boolean;
        coupon?: { code: string; qrPayload: string; expiresAt: string };
      };

      if (!res.ok || !data.coupon) {
        setToast({
          variant: 'error',
          message: data.error ?? 'Unable to issue coupon right now.',
        });
        return;
      }

      setRevealedCodes((prev) => ({ ...prev, [offerId]: true }));
      try {
        await navigator.clipboard.writeText(data.coupon.code);
      } catch {
        // Ignore clipboard errors in non-HTTPS test environments
      }

      setToast({
        variant: 'success',
        message: `Code ${data.coupon.code} unlocked & copied! Show QR at counter.`,
      });

      await Promise.all([fetchWallet(), fetchOffers({ targetPage: page })]);
    } catch {
      setToast({
        variant: 'error',
        message: 'Network error while issuing coupon.',
      });
    } finally {
      setCollectingOfferId(null);
    }
  };

  const handleCollectClick = async (offerId: number) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    await executeCollect(offerId);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'CUSTOMER' }),
    });
    setUser(null);
    setCoupons([]);
    setRevealedCodes({});
    setActiveTab('ALL');
    setToast({ variant: 'info', message: 'Signed out safely.' });
    await fetchOffers();
  };

  const filteredOffers = useMemo(() => {
    const base =
      activeTab === 'CODES'
        ? offers.filter((o) => o.minBill === 0)
        : activeTab === 'DEALS'
          ? offers.filter((o) => o.minBill > 0)
          : offers;
    return sortOffersActiveFirst(base);
  }, [activeTab, offers]);

  const activePassCount = coupons.filter((c) => c.status === 'ACTIVE').length;
  const codeCount = offers.filter((o) => o.minBill === 0).length;
  const dealCount = offers.filter((o) => o.minBill > 0).length;

  return (
    <div
      className={
        hideHero
          ? 'mx-auto max-w-[var(--container-max)] space-y-6 px-4 sm:px-6'
          : 'mx-auto max-w-[var(--container-max)] space-y-6 px-4 py-6 sm:px-6 sm:py-8'
      }
    >
      {/* Structured /explore Header when used standalone */}
      {!hideHero && (
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-sm)] sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <Badge variant="savings">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {totalShops} Verified{' '}
                  {totalShops === 1 ? 'Store' : 'Stores'} · Instant Counter
                  Passes
                </span>
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
                Find a verified coupon, copy in one click.
              </h1>
              <p className="text-base leading-relaxed text-[var(--color-text-secondary)]">
                Browse active discount codes and minimum-spend deals across
                local businesses. Tap <strong>Show Code</strong> to reveal,
                copy, and present your pass QR at the counter.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:w-72">
              {user ? (
                <div className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--color-text)]">
                      {user.name}
                    </p>
                    {(user.email || user.phone) && (
                      <p className="truncate font-mono text-xs text-[var(--color-text-muted)]">
                        {user.email ?? user.phone}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Sign out"
                    className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] px-2.5 text-xs font-semibold text-[var(--color-brand-hover)] transition hover:bg-[var(--color-brand-subtle)]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  onClick={() => setAuthModalOpen(true)}
                >
                  Sign in with Google
                </Button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Sticky Mobile & Desktop Command + Filter Toolbar */}
      <section
        ref={toolbarRef}
        aria-label="Coupon filters and navigation"
        className={`space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-sm)] ${
          !hideHero ? 'sticky top-16 z-30' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            label="Coupon filter views"
            value={activeTab}
            onChange={(nextTab) => {
              if (nextTab === 'PASSES' && !user) {
                setAuthModalOpen(true);
                return;
              }
              setActiveTab(nextTab);
            }}
            items={[
              {
                value: 'ALL',
                label: 'All Coupons',
                count: totalOffers,
                icon: <Ticket className="h-3.5 w-3.5" aria-hidden="true" />,
              },
              {
                value: 'CODES',
                label: 'Codes',
                count: codeCount,
                icon: <Tag className="h-3.5 w-3.5" aria-hidden="true" />,
              },
              {
                value: 'DEALS',
                label: 'Deals',
                count: dealCount,
              },
              {
                value: 'PASSES',
                label: 'My Passes',
                count: user
                  ? activePassCount > 0
                    ? activePassCount
                    : coupons.length
                  : undefined,
                icon: <QrCode className="h-3.5 w-3.5" aria-hidden="true" />,
              },
            ]}
          />

          {activeTab === 'PASSES' && user ? (
            <Button
              type="button"
              variant="secondary"
              onClick={fetchWallet}
              disabled={refreshingWallet}
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshingWallet ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh Wallet</span>
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold tabular-nums text-[var(--color-text-muted)]">
                Showing {filteredOffers.length} of {totalOffers}{' '}
                {totalOffers === 1 ? 'coupon' : 'coupons'}
              </span>
              {hideHero &&
                (user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-brand-subtle)] px-3 text-xs font-semibold text-[var(--color-brand-hover)] transition hover:border-[var(--color-brand-border)]"
                  >
                    <span className="max-w-[140px] truncate">{user.name}</span>
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setAuthModalOpen(true)}
                  >
                    Sign in with Google
                  </Button>
                ))}
            </div>
          )}
        </div>

        {activeTab !== 'PASSES' && (
          <div className="grid grid-cols-1 gap-3 border-t border-[var(--color-border)] pt-3.5 md:grid-cols-3">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              shops={initialShops}
              offers={offers}
              onSelectShopSlug={(slug) => setSelectedShopSlug(slug)}
              placeholder="Search stores or deals..."
            />

            {/* Store Filter Dropdown */}
            <div className="relative h-11">
              <button
                type="button"
                aria-label="Filter by shop"
                aria-expanded={openDropdown === 'SHOP'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'SHOP' ? null : 'SHOP'))
                }
                className="flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3.5 text-sm font-medium text-[var(--color-text)] shadow-[var(--shadow-sm)] transition hover:border-[var(--color-border-strong)]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Store
                    className="h-4 w-4 shrink-0 text-[var(--color-brand)]"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {selectedShopSlug === 'ALL'
                      ? 'All Stores'
                      : initialShops.find((s) => s.slug === selectedShopSlug)
                          ?.name ?? 'All Stores'}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-transform ${
                    openDropdown === 'SHOP' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {openDropdown === 'SHOP' && (
                <div
                  role="listbox"
                  aria-label="Stores list"
                  className="absolute left-0 right-0 top-12 z-30 max-h-64 overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-1.5 shadow-[var(--shadow-md)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedShopSlug('ALL');
                      setOpenDropdown(null);
                    }}
                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-3 text-left text-sm font-medium ${
                      selectedShopSlug === 'ALL'
                        ? 'bg-[var(--color-brand-subtle)] font-semibold text-[var(--color-brand-hover)]'
                        : 'text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]'
                    }`}
                  >
                    <span>All Stores</span>
                    {selectedShopSlug === 'ALL' && (
                      <Check
                        className="h-4 w-4 text-[var(--color-brand)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  {initialShops.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSelectedShopSlug(s.slug);
                        setOpenDropdown(null);
                      }}
                      className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-3 text-left text-sm font-medium ${
                        selectedShopSlug === s.slug
                          ? 'bg-[var(--color-brand-subtle)] font-semibold text-[var(--color-brand-hover)]'
                          : 'text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]'
                      }`}
                    >
                      <span className="truncate">{s.name}</span>
                      {selectedShopSlug === s.slug && (
                        <Check
                          className="h-4 w-4 shrink-0 text-[var(--color-brand)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Category Filter Dropdown */}
            <div className="relative h-11">
              <button
                type="button"
                aria-label="Filter by category"
                aria-expanded={openDropdown === 'CATEGORY'}
                onClick={() =>
                  setOpenDropdown((prev) =>
                    prev === 'CATEGORY' ? null : 'CATEGORY'
                  )
                }
                className="flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3.5 text-sm font-medium text-[var(--color-text)] shadow-[var(--shadow-sm)] transition hover:border-[var(--color-border-strong)]"
              >
                <span className="truncate">
                  {selectedCategory === 'ALL'
                    ? 'All Categories'
                    : selectedCategory}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-transform ${
                    openDropdown === 'CATEGORY' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {openDropdown === 'CATEGORY' && (
                <div
                  role="listbox"
                  aria-label="Categories list"
                  className="absolute left-0 right-0 top-12 z-30 max-h-64 overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-1.5 shadow-[var(--shadow-md)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('ALL');
                      setOpenDropdown(null);
                    }}
                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-3 text-left text-sm font-medium ${
                      selectedCategory === 'ALL'
                        ? 'bg-[var(--color-brand-subtle)] font-semibold text-[var(--color-brand-hover)]'
                        : 'text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]'
                    }`}
                  >
                    <span>All Categories</span>
                    {selectedCategory === 'ALL' && (
                      <Check
                        className="h-4 w-4 text-[var(--color-brand)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  {initialCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setOpenDropdown(null);
                      }}
                      className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-3 text-left text-sm font-medium ${
                        selectedCategory === cat
                          ? 'bg-[var(--color-brand-subtle)] font-semibold text-[var(--color-brand-hover)]'
                          : 'text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]'
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      {selectedCategory === cat && (
                        <Check
                          className="h-4 w-4 shrink-0 text-[var(--color-brand)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* COUPONS GRID / SKELETON LOADER */}
      {activeTab !== 'PASSES' && (
        <section aria-label="Available coupons" className="space-y-6">
          {loadingOffers ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <CouponCardSkeleton key={idx} />
              ))}
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-white p-12 text-center">
              <p className="text-base font-bold text-[var(--color-text)]">
                No matching coupons found
              </p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Try clearing your search or switching back to all stores.
              </p>
              <div className="mt-5 flex justify-center">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('ALL');
                    setSelectedShopSlug('ALL');
                    setActiveTab('ALL');
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          ) : (
            <div className="stagger-in grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredOffers.map((offer) => (
                <CouponCard
                  key={offer.id}
                  offer={offer}
                  isCollecting={collectingOfferId === offer.id}
                  isRevealed={Boolean(revealedCodes[offer.id])}
                  onCollect={handleCollectClick}
                  onRevealCode={(id) =>
                    setRevealedCodes((prev) => ({ ...prev, [id]: true }))
                  }
                  onViewQr={(targetOffer) => setQrModalOffer(targetOffer)}
                  onCopied={(code) =>
                    setToast({
                      variant: 'success',
                      message: `Copied ${code} to clipboard!`,
                    })
                  }
                />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={totalOffers}
            label="coupons"
            onPageChange={(nextPage) => void fetchOffers({ targetPage: nextPage })}
          />
        </section>
      )}

      {/* MY PASSES WALLET */}
      {activeTab === 'PASSES' && user && (
        <section aria-label="My collected passes">
          {coupons.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-white p-12 text-center">
              <QrCode
                className="mx-auto h-8 w-8 text-[var(--color-brand)]"
                aria-hidden="true"
              />
              <p className="mt-3 text-base font-bold text-[var(--color-text)]">
                No passes claimed yet
              </p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Tap Show Code or Get Deal on any coupon to generate your
                single-use QR pass.
              </p>
              <div className="mt-5 flex justify-center">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setActiveTab('ALL')}
                >
                  Browse Coupons
                </Button>
              </div>
            </div>
          ) : (
            <div className="stagger-in grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[...coupons]
                .sort((a, b) => {
                  const aInactive = a.status !== 'ACTIVE' ? 1 : 0;
                  const bInactive = b.status !== 'ACTIVE' ? 1 : 0;
                  return aInactive - bInactive;
                })
                .map((coupon) => {
                  const isUsed = coupon.status === 'USED';
                  const isExpired = coupon.status === 'EXPIRED';

                  return (
                    <article
                      key={coupon.id}
                      className={`flex flex-col overflow-hidden rounded-[var(--radius-lg)] border bg-white shadow-[var(--shadow-sm)] ${
                        isUsed || isExpired
                          ? 'border-[var(--color-border)] opacity-75 grayscale-[25%]'
                          : 'border-[var(--color-brand-border)]'
                      }`}
                    >
                      <div
                        className={`p-5 ${
                          isUsed
                            ? 'bg-[var(--color-surface-muted)]'
                            : isExpired
                              ? 'bg-[var(--color-expired-bg)]'
                              : 'bg-[var(--color-brand-subtle)]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold uppercase tracking-wider text-[var(--color-brand-hover)]">
                              {coupon.shopName}
                            </p>
                            <h2 className="mt-1 truncate text-base font-bold text-[var(--color-text)]">
                              {coupon.offerTitle}
                            </h2>
                          </div>
                          <Badge
                            variant={
                              isUsed
                                ? 'neutral'
                                : isExpired
                                  ? 'expired'
                                  : 'savings'
                            }
                          >
                            {coupon.status}
                          </Badge>
                        </div>
                        <p className="mt-1.5 truncate text-xs text-[var(--color-text-muted)]">
                          Valid at {coupon.shopName} · Till{' '}
                          {formatShortDate(coupon.expiresAt)}
                          {coupon.minBill > 0
                            ? ` · Min ₹${coupon.minBill}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex flex-1 flex-col justify-between border-t border-dashed border-[var(--color-border)] p-5">
                        <QrCodeDisplay
                          code={coupon.code}
                          qrPayload={coupon.qrPayload}
                          size={168}
                          used={isUsed || isExpired}
                          onCopied={(code) =>
                            setToast({
                              variant: 'success',
                              message: `Copied ${code}!`,
                            })
                          }
                        />

                        {isUsed && coupon.originalBill !== null ? (
                          <div className="mt-4 flex items-center justify-between rounded-[var(--radius-md)] bg-[var(--color-brand-subtle)] px-3 py-2 text-xs tabular-nums text-[var(--color-text-secondary)]">
                            <span>Bill ₹{coupon.originalBill}</span>
                            <span className="font-semibold text-[var(--color-savings)]">
                              -₹{coupon.discountAmount}
                            </span>
                            <span className="font-bold text-[var(--color-text)]">
                              Paid ₹{coupon.finalBill}
                            </span>
                          </div>
                        ) : (
                          <div className="mt-4 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] px-3 py-2 text-center text-xs font-medium text-[var(--color-text-muted)]">
                            {isExpired
                              ? 'Offer validity period has ended'
                              : 'Show this QR code at the counter before billing'}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
            </div>
          )}
        </section>
      )}

      {/* QR Code Pass Modal */}
      <Modal
        open={Boolean(qrModalOffer?.collectedCoupon)}
        onClose={() => setQrModalOffer(null)}
        title={qrModalOffer ? `${qrModalOffer.shopName} Pass` : 'Pass QR'}
      >
        {qrModalOffer?.collectedCoupon && (
          <div className="space-y-4">
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5 text-sm">
              <p className="font-bold text-[var(--color-text)]">
                {qrModalOffer.title}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                Expires {formatShortDate(qrModalOffer.validUntil)} ·{' '}
                {qrModalOffer.shopAddress}
              </p>
            </div>
            <QrCodeDisplay
              code={qrModalOffer.collectedCoupon.code}
              qrPayload={qrModalOffer.collectedCoupon.qrPayload}
              size={200}
              used={qrModalOffer.collectedCoupon.status === 'USED'}
              onCopied={(code) =>
                setToast({
                  variant: 'success',
                  message: `Copied ${code}!`,
                })
              }
            />
          </div>
        )}
      </Modal>

      {/* Google Sign-In Modal */}
      <Modal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        title="Sign in to reveal pass"
      >
        <CustomerGoogleCard
          title="Continue with Google"
          subtitle="Sign in once with Google to reveal your code, copy it instantly, and save passes for the counter."
          googleEnabled={googleEnabled}
          nextPath={nextPath}
          initialAuthError={initialAuthError}
        />
      </Modal>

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
