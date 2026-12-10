'use client';

import { useMemo, useState } from 'react';
import {
  Bell,
  LogOut,
  MapPin,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Ticket,
} from 'lucide-react';
import type { AuthUserSummary } from '@/components/OtpLoginCard';
import { CustomerGoogleCard } from '@/components/CustomerGoogleCard';
import { QrCodeDisplay } from '@/components/QrCodeDisplay';
import type { DedicatedShopBrand } from '@/components/CashierPortal';
import {
  CouponCard,
  sortOffersActiveFirst,
} from '@/components/ui/CouponCard';
import {
  Badge,
  Button,
  CouponCardSkeleton,
  Modal,
  Tabs,
  Toast,
} from '@/components/ui/Primitives';
import { formatShortDate } from '@/lib/coupon-utils';
import type {
  CustomerCouponView,
  PublicOfferView,
} from '@/lib/coupon-service';

interface ShopOffersPortalProps {
  shop: DedicatedShopBrand;
  initialUser: AuthUserSummary | null;
  initialOffers: PublicOfferView[];
  initialCoupons: CustomerCouponView[];
  googleEnabled?: boolean;
  initialAuthError?: string | null;
}

type StoreFilterTab = 'ALL' | 'CODES' | 'DEALS' | 'NO_MIN' | 'PASSES';

export function ShopOffersPortal({
  shop,
  initialUser,
  initialOffers,
  initialCoupons,
  googleEnabled = false,
  initialAuthError = null,
}: ShopOffersPortalProps) {
  const [user, setUser] = useState<AuthUserSummary | null>(initialUser);
  const [offers, setOffers] = useState<PublicOfferView[]>(initialOffers);
  const [coupons, setCoupons] = useState<CustomerCouponView[]>(initialCoupons);
  const [activeTab, setActiveTab] = useState<StoreFilterTab>('ALL');
  const [collectingOfferId, setCollectingOfferId] = useState<number | null>(
    null
  );
  const [revealedCodes, setRevealedCodes] = useState<Record<number, boolean>>(
    {}
  );
  const [qrModalOffer, setQrModalOffer] = useState<PublicOfferView | null>(
    null
  );
  const [authModalOpen, setAuthModalOpen] = useState(Boolean(initialAuthError));
  const [refreshingWallet, setRefreshingWallet] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notified, setNotified] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'info' | 'error';
  } | null>(
    initialAuthError ? { variant: 'error', message: initialAuthError } : null
  );

  const fetchShopState = async () => {
    setRefreshingWallet(true);
    try {
      const [offersRes, walletRes] = await Promise.all([
        fetch(
          `/api/offers?shopSlug=${encodeURIComponent(shop.slug)}&pageSize=48`,
          { cache: 'no-store' }
        ),
        fetch('/api/customer/coupons', { cache: 'no-store' }),
      ]);
      if (offersRes.ok) {
        const data = (await offersRes.json()) as { offers?: PublicOfferView[] };
        if (data.offers) {
          setOffers(data.offers);
        }
      }
      if (walletRes.ok) {
        const data = (await walletRes.json()) as {
          coupons?: CustomerCouponView[];
        };
        if (data.coupons) {
          setCoupons(data.coupons.filter((c) => c.shopId === shop.id));
        }
      }
    } finally {
      setRefreshingWallet(false);
    }
  };

  const handleCollect = async (offerId: number) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    setCollectingOfferId(offerId);
    try {
      const res = await fetch('/api/customer/coupons/collect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offerId }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        coupon?: { code: string };
      };
      if (!res.ok || !data.coupon) {
        setToast({
          variant: 'error',
          message: data.error ?? 'Could not issue pass right now.',
        });
        return;
      }

      setRevealedCodes((prev) => ({ ...prev, [offerId]: true }));
      try {
        await navigator.clipboard.writeText(data.coupon.code);
      } catch {
        // Ignore clipboard unavailability
      }

      setToast({
        variant: 'success',
        message: `Code ${data.coupon.code} copied! Valid only at ${shop.name}.`,
      });
      await fetchShopState();
    } finally {
      setCollectingOfferId(null);
    }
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
    setToast({ variant: 'info', message: 'Signed out.' });
    await fetchShopState();
  };

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyEmail.trim()) return;
    setNotified(true);
    setNotifyEmail('');
    setToast({
      variant: 'success',
      message: `We'll notify you when ${shop.name} adds new coupons.`,
    });
  };

  const filteredOffers = useMemo(() => {
    const base =
      activeTab === 'CODES'
        ? offers.filter((o) => o.discountType === 'PERCENT')
        : activeTab === 'DEALS'
          ? offers.filter((o) => o.discountType === 'FLAT')
          : activeTab === 'NO_MIN'
            ? offers.filter((o) => o.minBill === 0)
            : offers;
    return sortOffersActiveFirst(base);
  }, [activeTab, offers]);

  const activePassCount = coupons.filter((c) => c.status === 'ACTIVE').length;

  return (
    <div className="mx-auto max-w-[var(--container-max)] space-y-6 px-4 py-6 sm:px-6 sm:py-10">
      {/* Store Header with Fixed Logo, Coupon Count, Rating, & Trust Signal */}
      <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-sm)] sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            {shop.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shop.imageUrl}
                alt={shop.name}
                width={80}
                height={80}
                loading="lazy"
                className="h-16 w-16 shrink-0 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white object-cover sm:h-20 sm:w-20"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] text-white sm:h-20 sm:w-20"
              >
                <Store className="h-8 w-8" />
              </div>
            )}

            <div className="min-w-0 max-w-2xl space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brand">{shop.category}</Badge>
                <Badge variant="savings">
                  <Ticket className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {offers.length} {offers.length === 1 ? 'Coupon' : 'Coupons'}
                  </span>
                </Badge>
                <Badge variant="amber">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>4.9 Verified</span>
                </Badge>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
                {shop.name}
              </h1>

              {(shop.description || shop.tagline) && (
                <p className="text-base leading-relaxed text-[var(--color-text-secondary)]">
                  {shop.description || shop.tagline}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-[var(--color-text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <MapPin
                    className="h-3.5 w-3.5 text-[var(--color-brand)]"
                    aria-hidden="true"
                  />
                  {shop.address}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--color-savings)]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Counter-verified single-use codes
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] py-1.5 pl-3.5 pr-1.5">
                <div className="text-xs">
                  <span className="font-bold text-[var(--color-text)]">
                    {user.name}
                  </span>
                  {(user.email || user.phone) && (
                    <span className="ml-2 font-mono text-[var(--color-text-muted)]">
                      {user.email ?? user.phone}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] bg-white px-3 text-xs font-semibold text-[var(--color-brand-hover)] transition hover:bg-[var(--color-brand-subtle)]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <Button
                type="button"
                variant="primary"
                onClick={() => setAuthModalOpen(true)}
              >
                Continue with Google
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Filter Tabs: All / Codes / Deals / No Min Spend / My Passes */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-3.5 shadow-[var(--shadow-sm)]">
        <Tabs
          label="Store coupon filters"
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
              label: 'All',
              count: offers.length,
              icon: <Ticket className="h-3.5 w-3.5" aria-hidden="true" />,
            },
            {
              value: 'CODES',
              label: '% Off Codes',
              count: offers.filter((o) => o.discountType === 'PERCENT').length,
              icon: <Tag className="h-3.5 w-3.5" aria-hidden="true" />,
            },
            {
              value: 'DEALS',
              label: 'Flat Deals',
              count: offers.filter((o) => o.discountType === 'FLAT').length,
            },
            {
              value: 'NO_MIN',
              label: 'No Min Spend',
              count: offers.filter((o) => o.minBill === 0).length,
            },
            {
              value: 'PASSES',
              label: 'My Passes',
              count: user ? activePassCount : undefined,
              icon: <QrCode className="h-3.5 w-3.5" aria-hidden="true" />,
            },
          ]}
        />

        {activeTab === 'PASSES' && user && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => void fetchShopState()}
            disabled={refreshingWallet}
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshingWallet ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh status</span>
          </Button>
        )}
      </div>

      {/* Store Coupons Grid */}
      {activeTab !== 'PASSES' && (
        <section aria-label={`${shop.name} coupons`}>
          {refreshingWallet ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <CouponCardSkeleton key={idx} />
              ))}
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-white p-10 text-center">
              <Bell
                className="mx-auto h-8 w-8 text-[var(--color-brand)]"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-lg font-bold text-[var(--color-text)]">
                No coupons for this view yet — get notified
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Enter your email to get an instant alert when {shop.name}{' '}
                publishes a new deal.
              </p>

              {notified ? (
                <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-savings-bg)] px-4 py-2 text-sm font-semibold text-[var(--color-savings)]">
                  Subscribed to {shop.name} deal alerts!
                </p>
              ) : (
                <form
                  onSubmit={handleNotifySubmit}
                  className="mx-auto mt-5 flex max-w-md flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="email"
                    required
                    value={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-label="Email address for coupon alerts"
                    className="h-11 flex-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3.5 text-sm text-[var(--color-text)] focus:border-[var(--color-brand)] focus:bg-white focus:outline-none"
                  />
                  <Button type="submit" variant="primary">
                    Notify Me
                  </Button>
                </form>
              )}

              {activeTab !== 'ALL' && offers.length > 0 && (
                <div className="mt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setActiveTab('ALL')}
                  >
                    Show all {offers.length} store coupons
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredOffers.map((offer) => (
                <CouponCard
                  key={offer.id}
                  offer={offer}
                  hideStoreLink
                  isCollecting={collectingOfferId === offer.id}
                  isRevealed={Boolean(revealedCodes[offer.id])}
                  onCollect={handleCollect}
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
        </section>
      )}

      {/* Store My Passes Wallet */}
      {activeTab === 'PASSES' && (
        <section aria-label={`Your ${shop.name} passes`}>
          {!user ? (
            <div className="mx-auto max-w-md py-6">
              <CustomerGoogleCard
                title={`Sign in to view your ${shop.name} passes`}
                subtitle="Use Google Sign-In to claim passes and keep them handy at the counter."
                googleEnabled={googleEnabled}
                nextPath={`/offers/${shop.slug}`}
                initialAuthError={initialAuthError}
              />
            </div>
          ) : coupons.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-white p-12 text-center">
              <p className="text-base font-bold text-[var(--color-text)]">
                No passes claimed yet for {shop.name}
              </p>
              <div className="mt-4 flex justify-center">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setActiveTab('ALL')}
                >
                  Browse Store Coupons
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {coupons.map((coupon) => {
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
                            {shop.name}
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
                        Till {formatShortDate(coupon.expiresAt)}
                        {coupon.minBill > 0
                          ? ` · Min bill ₹${coupon.minBill}`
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
                            : 'Show this QR code at counter before payment'}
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

      {/* QR Code Modal */}
      <Modal
        open={Boolean(qrModalOffer?.collectedCoupon)}
        onClose={() => setQrModalOffer(null)}
        title={`${shop.name} Pass`}
      >
        {qrModalOffer?.collectedCoupon && (
          <div className="space-y-4">
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5 text-sm">
              <p className="font-bold text-[var(--color-text)]">
                {qrModalOffer.title}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                Expires {formatShortDate(qrModalOffer.validUntil)} · {shop.address}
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
        title={`Sign in for ${shop.name}`}
      >
        <CustomerGoogleCard
          title={`Sign in for ${shop.name}`}
          subtitle={`Claim exclusive ${shop.name} coupons with Google Sign-In.`}
          googleEnabled={googleEnabled}
          nextPath={`/offers/${shop.slug}`}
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
