'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { gsap } from 'gsap';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  QrCode,
  Search,
  ShieldCheck,
  Tag,
  Ticket,
  X,
} from 'lucide-react';
import type { AuthUserSummary } from '@/components/OtpLoginCard';
import { CustomerPortal } from '@/components/CustomerPortal';
import { Badge, Button, Toast } from '@/components/ui/Primitives';
import { CountUp, useScrollReveal } from '@/components/ui/motion';
import { SearchBar } from '@/components/ui/SearchBar';
import { StoreCard } from '@/components/ui/StoreCard';
import type {
  CustomerCouponView,
  PaginatedOffersResult,
  ShopDirectoryItem,
} from '@/lib/coupon-service';

const Hero3D = dynamic(
  () => import('@/components/Hero3D').then((m) => m.Hero3D),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full animate-pulse rounded-[var(--radius-lg)] bg-[var(--color-brand-subtle)]" />
    ),
  }
);

interface LandingPageProps {
  initialUser: AuthUserSummary | null;
  initialOffersPage: PaginatedOffersResult;
  initialCategories: string[];
  initialShops: ShopDirectoryItem[];
  initialCoupons: CustomerCouponView[];
  googleEnabled?: boolean;
  initialAuthError?: string | null;
}

const STEPS = [
  {
    icon: Search,
    title: 'Find a deal',
    text: 'Search verified neighborhood stores and pick a coupon you like.',
  },
  {
    icon: Ticket,
    title: 'Claim your pass',
    text: 'Sign in once and your single-use pass is saved to your account.',
  },
  {
    icon: QrCode,
    title: 'Scan at the counter',
    text: 'Show the QR code when billing. The cashier verifies it instantly.',
  },
];

const HEADLINE = 'Find a verified local coupon and save at the counter in seconds.';

export function LandingPage({
  initialUser,
  initialOffersPage,
  initialCategories,
  initialShops,
  initialCoupons,
  googleEnabled = false,
  initialAuthError = null,
}: LandingPageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const [heroSearch, setHeroSearch] = useState('');
  const [heroCategory, setHeroCategory] = useState('ALL');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [no3d, setNo3d] = useState(false);
  const handleUnsupported = useCallback(() => setNo3d(true), []);

  useScrollReveal(rootRef);

  // Stores that actually have deals come first; empty stores are not "top" stores.
  const topStores = useMemo(() => {
    const withDeals = initialShops.filter((s) => s.totalOffers > 0);
    const pool = withDeals.length > 0 ? withDeals : initialShops;
    return [...pool].sort((a, b) => b.totalOffers - a.totalOffers).slice(0, 6);
  }, [initialShops]);

  const totalShops = initialShops.length;
  const totalOffers = initialOffersPage.total;

  // Hero entrance
  useEffect(() => {
    const el = heroRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('[data-hero-badge]', { y: 16, opacity: 0, duration: 0.5 })
        .from(
          '[data-hero-word]',
          { yPercent: 110, opacity: 0, duration: 0.7, stagger: 0.045 },
          '-=0.2'
        )
        .from('[data-hero-fade]', { y: 18, opacity: 0, duration: 0.6, stagger: 0.1 }, '-=0.35');
    }, el);
    return () => ctx.revert();
  }, []);

  const pickCategory = (cat: string) => {
    setHeroCategory((prev) => (prev === cat ? 'ALL' : cat));
    document
      .getElementById('deals')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email || subscribing) return;
    setSubscribing(true);
    setNewsletterError(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setNewsletterError(data.error ?? 'Could not subscribe. Please try again.');
        return;
      }
      setSubscribed(true);
      setNewsletterEmail('');
      setToastMsg('Subscribed to weekly verified coupon alerts!');
    } catch {
      setNewsletterError('Network error. Please check your connection and retry.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div ref={rootRef} className="overflow-x-clip">
      {/* Hero */}
      <section
        ref={heroRef}
        className="relative isolate overflow-hidden border-b border-[var(--color-border)] bg-gradient-to-b from-white via-[var(--color-brand-subtle)]/50 to-white"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="animate-blob absolute -left-24 top-10 h-72 w-72 rounded-full bg-orange-300/30 blur-3xl" />
          <div
            className="animate-blob absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl"
            style={{ animationDelay: '-6s' }}
          />
        </div>

        <div className="mx-auto grid max-w-[var(--container-max)] items-center gap-6 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-4 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div data-hero-badge>
              <Badge variant="savings">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {totalOffers} Verified {totalOffers === 1 ? 'Coupon' : 'Coupons'}{' '}
                  Across {totalShops} Local {totalShops === 1 ? 'Store' : 'Stores'}
                </span>
              </Badge>
            </div>

            <h1
              aria-label={HEADLINE}
              className="text-4xl font-extrabold leading-[1.05] tracking-tight text-[var(--color-text)] sm:text-5xl lg:text-6xl"
            >
              {HEADLINE.split(' ').map((word, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="mr-[0.25em] inline-block overflow-hidden pb-1 align-bottom"
                >
                  <span
                    data-hero-word
                    className={`inline-block ${
                      ['verified', 'local', 'coupon'].includes(word)
                        ? 'text-[var(--color-brand)]'
                        : ''
                    }`}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h1>

            <p
              data-hero-fade
              className="max-w-xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg"
            >
              Passes for neighborhood restaurants, cafes, bakeries, salons and
              gyms. Claim a deal, then show your QR code when billing. No app to
              install.
            </p>

            <div data-hero-fade className="max-w-xl">
              <SearchBar
                size="lg"
                value={heroSearch}
                onChange={setHeroSearch}
                shops={initialShops}
                offers={initialOffersPage.offers}
                placeholder="Search pizza, coffee, salons..."
              />
            </div>

            <div data-hero-fade className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--color-text-muted)]">
                Popular:
              </span>
              {initialCategories.slice(0, 5).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={heroCategory === cat}
                  onClick={() => pickCategory(cat)}
                  className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-full border px-3 font-semibold transition duration-150 hover:-translate-y-0.5 ${
                    heroCategory === cat
                      ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                      : 'border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div data-hero-fade className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/explore"
                className="btn-shine inline-flex min-h-[48px] items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-brand)] px-6 text-sm font-bold text-white shadow-[var(--shadow-md)] transition duration-150 hover:-translate-y-0.5 hover:bg-[var(--color-brand-hover)]"
              >
                <span>Browse all deals</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#how"
                className="inline-flex min-h-[48px] items-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white px-6 text-sm font-semibold text-[var(--color-text)] transition duration-150 hover:-translate-y-0.5 hover:border-[var(--color-brand)]"
              >
                How it works
              </a>
            </div>
          </div>

          {/* 3D coupon scene (decorative) */}
          <div className="relative h-[300px] sm:h-[380px] lg:col-span-5 lg:h-[520px]">
            {no3d ? (
              <div
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]"
              >
                <Ticket className="h-20 w-20" />
              </div>
            ) : (
              <Hero3D onUnsupported={handleUnsupported} />
            )}
          </div>
        </div>
      </section>

      {/* Marquee */}
      {initialCategories.length > 0 && (
        <div
          aria-hidden="true"
          className="marquee-pause overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-text)] py-3"
        >
          <div className="animate-marquee flex w-max gap-10 whitespace-nowrap text-sm font-semibold text-white/90">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 gap-10">
                {[...initialCategories, 'Single-use QR passes', 'Verified at the counter'].map(
                  (label) => (
                    <span key={`${dup}-${label}`} className="flex items-center gap-10">
                      <span>{label}</span>
                      <span className="text-[var(--color-brand-border)]">&#9733;</span>
                    </span>
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <section className="border-b border-[var(--color-border)] bg-white py-10">
        <dl
          data-reveal-group
          className="mx-auto grid max-w-[var(--container-max)] grid-cols-3 gap-4 px-4 text-center sm:px-6"
        >
          {[
            { label: 'Live coupons', value: totalOffers },
            { label: 'Local stores', value: totalShops },
            { label: 'Categories', value: initialCategories.length },
          ].map((s) => (
            <div key={s.label}>
              <dd className="text-3xl font-extrabold text-[var(--color-brand)] sm:text-5xl">
                <CountUp value={s.value} className="tabular-nums" />
              </dd>
              <dt className="mt-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] sm:text-sm">
                {s.label}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      {/* How it works */}
      <section
        id="how"
        className="border-b border-[var(--color-border)] bg-[var(--color-bg)] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6">
          <div data-reveal className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-brand-hover)]">
              How it works
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-4xl">
              Three taps from hungry to saving
            </h2>
          </div>
          <ol data-reveal-group className="grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="group relative rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-sm)] transition duration-300 hover:-translate-y-1.5 hover:border-[var(--color-brand-border)] hover:shadow-[var(--shadow-md)]"
              >
                <span className="absolute right-5 top-4 text-5xl font-extrabold text-[var(--color-brand-subtle)] transition group-hover:text-[var(--color-brand-border)]">
                  {i + 1}
                </span>
                <span className="relative flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)] transition duration-300 group-hover:rotate-6 group-hover:bg-[var(--color-brand)] group-hover:text-white">
                  <step.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Top stores */}
      {topStores.length > 0 && (
        <section
          id="stores"
          className="scroll-mt-20 border-b border-[var(--color-border)] bg-white py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6">
            <div
              data-reveal
              className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-brand-hover)]">
                  Top Stores
                </p>
                <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                  Verified neighborhood outlets
                </h2>
              </div>
              <Link
                href="/explore"
                className="inline-flex min-h-[44px] w-fit items-center gap-1.5 text-sm font-bold text-[var(--color-brand)] transition hover:gap-3 hover:text-[var(--color-brand-hover)]"
              >
                <span>Explore all deals</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div data-reveal-group className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {topStores.map((shop) => (
                <StoreCard key={shop.id} shop={shop} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Deals */}
      <section
        id="deals"
        className="scroll-mt-20 border-b border-[var(--color-border)] bg-[var(--color-bg)] py-14 sm:py-20"
      >
        <div className="mx-auto mb-6 max-w-[var(--container-max)] px-4 sm:px-6">
          <div
            data-reveal
            className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-brand-hover)]">
                Trending Coupons
              </p>
              <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                Claim and copy active deals
              </h2>
            </div>
            <p className="text-sm text-[var(--color-text-muted)]">
              Active passes first. Expired deals move to the bottom.
            </p>
          </div>

          {heroCategory !== 'ALL' && (
            <div className="mt-4 flex items-center gap-2 text-sm" role="status">
              <span className="text-[var(--color-text-secondary)]">Filtered by</span>
              <button
                type="button"
                onClick={() => setHeroCategory('ALL')}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-brand)] bg-[var(--color-brand-subtle)] px-3 font-semibold text-[var(--color-brand-hover)] transition hover:bg-[var(--color-brand)] hover:text-white"
                aria-label={`Clear ${heroCategory} filter`}
              >
                <span>{heroCategory}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <CustomerPortal
          initialUser={initialUser}
          initialOffersPage={initialOffersPage}
          initialCategories={initialCategories}
          initialShops={initialShops}
          initialCoupons={initialCoupons}
          googleEnabled={googleEnabled}
          initialAuthError={initialAuthError}
          hideHero
          nextPath="/"
          externalSearchQuery={heroSearch}
          onExternalSearchChange={setHeroSearch}
          externalCategory={heroCategory}
          onExternalCategoryChange={setHeroCategory}
        />
      </section>

      {/* Categories + newsletter */}
      <section id="categories" className="bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-[var(--container-max)] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
          <div data-reveal className="space-y-4 lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-brand-hover)]">
              Browse by Category
            </p>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Jump directly to your favorite spots
            </h2>
            <p className="text-base leading-relaxed text-[var(--color-text-secondary)]">
              Filter deals instantly by store type. Every pass works at the
              counter without app installs or paper printouts.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {['ALL', ...initialCategories].map((cat) => {
                const active = heroCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setHeroCategory(cat);
                      document
                        .getElementById('deals')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] border px-4 text-sm font-semibold shadow-[var(--shadow-sm)] transition duration-150 hover:-translate-y-0.5 ${
                      active
                        ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                        : 'border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
                    }`}
                  >
                    {cat === 'ALL' && (
                      <Tag className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{cat === 'ALL' ? 'All Categories' : cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id="newsletter"
            data-reveal
            className="scroll-mt-24 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] p-6 shadow-[var(--shadow-sm)] sm:p-8 lg:col-span-6"
          >
            <div className="flex items-start gap-3">
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
                <span
                  aria-hidden="true"
                  className="animate-pulse-ring absolute inset-0 rounded-[var(--radius-md)] border-2 border-[var(--color-brand)]"
                />
                <Bell className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-bold">Get weekly verified coupon drops</h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  A short Friday digest when new neighborhood stores or
                  high-value deals go live. Unsubscribe anytime.
                </p>
              </div>
            </div>

            {subscribed ? (
              <div
                role="status"
                className="mt-5 flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-savings)]"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>You&apos;re subscribed to weekly local pass alerts.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="mt-5 space-y-2">
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Email address for weekly coupon alerts"
                    aria-invalid={newsletterError ? true : undefined}
                    className="h-12 flex-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 text-sm text-[var(--color-text)] focus:border-[var(--color-brand)] focus:outline-none"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    className="h-12 px-6"
                    disabled={subscribing}
                  >
                    {subscribing ? 'Subscribing...' : 'Get Alerts'}
                  </Button>
                </div>
                {newsletterError && (
                  <p role="alert" className="text-sm font-medium text-[var(--color-expired)]">
                    {newsletterError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {toastMsg && (
        <Toast
          message={toastMsg}
          variant="success"
          onDismiss={() => setToastMsg(null)}
        />
      )}
    </div>
  );
}
