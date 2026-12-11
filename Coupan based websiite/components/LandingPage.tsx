'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Crown,
  Dumbbell,
  Gift,
  IceCream,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Pizza,
  Play,
  QrCode,
  Scissors,
  Send,
  Sparkles,
  Star,
  Stethoscope,
  Store,
  Ticket,
  Utensils,
  X,
} from 'lucide-react';
import type { AuthUserSummary } from '@/components/OtpLoginCard';
import type { CheckoutSelection } from '@/components/CashfreeCheckoutModal';
import { CustomerPortal } from '@/components/CustomerPortal';
import { Button, Toast } from '@/components/ui/Primitives';
import { CountUp, useScrollReveal } from '@/components/ui/motion';
import { SearchBar } from '@/components/ui/SearchBar';
import { StoreCard } from '@/components/ui/StoreCard';
import type {
  CustomerCouponView,
  PaginatedOffersResult,
  PlatformPricing,
  ShopDirectoryItem,
} from '@/lib/coupon-service';

interface LandingPageProps {
  initialUser: AuthUserSummary | null;
  initialOffersPage: PaginatedOffersResult;
  initialCategories: string[];
  initialShops: ShopDirectoryItem[];
  initialTopRatedShops: ShopDirectoryItem[];
  initialPricing: PlatformPricing;
  initialCoupons: CustomerCouponView[];
  initialReferralStats?: {
    yearlyConversionsCount: number;
    commissionBalance: number;
    totalMoneySaved: number;
  } | null;
  googleEnabled?: boolean;
  initialAuthError?: string | null;
  initialRefCode?: string | null;
}

const KNOWN_AREAS = [
  'Sector 6',
  'Sector 7',
  'Sector 9A',
  'Sector 13',
  'Sector 37',
  'Model Town',
  'Delhi-Rohtak Road',
  'Main Market',
];

const MARQUEE_ITEMS = [
  'Food & Dining',
  'Salon & Beauty',
  'Property Dealers',
  'Sweets & Bakery',
  'Cafés',
  'Pizza',
  'Gyms & Fitness',
  'Clinics & Dental',
  'Bahadurgarh',
];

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

const STEPS = [
  {
    step: 'STEP 01',
    icon: Ticket,
    accent: 'from-[#FF8A2B] to-[#FF4B6E]',
    title: 'Pick a deal',
    text: 'One coupon for one visit, or a Monthly / Yearly pass that unlocks every partner spot.',
  },
  {
    step: 'STEP 02',
    icon: QrCode,
    accent: 'from-[#F97316] to-[#EC4899]',
    title: 'Show your QR',
    text: 'When the bill comes, open your pass. The cashier scans it at the counter in a second.',
  },
  {
    step: 'STEP 03',
    icon: Check,
    accent: 'from-[#10B981] to-[#059669]',
    title: 'Pay less, every time',
    text: 'The discount comes off right there, and your savings counter goes up automatically.',
  },
];

const BENTO_GRADIENTS = [
  'from-[#FF9F1C] via-[#EA580C] to-[#431407]',
  'from-[#F59E0B] via-[#B45309] to-[#291708]',
  'from-[#EC4899] via-[#BE185D] to-[#2E0618]',
];

function HeroQrGraphic() {
  // Crisp geometric QR matrix for the hero counter ticket preview
  const cells = [
    1,1,1,0,1,0,1,1,1,
    1,0,1,1,0,1,1,0,1,
    1,1,1,0,1,0,1,1,1,
    0,1,0,1,1,0,0,1,0,
    1,0,1,1,0,1,1,0,1,
    0,1,0,0,1,1,0,1,0,
    1,1,1,0,1,0,1,0,1,
    1,0,1,1,0,1,0,1,0,
    1,1,1,0,1,1,1,0,1,
  ];
  return (
    <div
      aria-hidden="true"
      className="grid h-24 w-24 grid-cols-9 gap-[2px] rounded-xl bg-white p-2 shadow-inner sm:h-28 sm:w-28"
    >
      {cells.map((on, idx) => (
        <span
          key={idx}
          className={`rounded-[1.5px] ${on ? 'bg-[#16121E]' : 'bg-transparent'}`}
        />
      ))}
    </div>
  );
}

export function LandingPage({
  initialUser,
  initialOffersPage,
  initialCategories,
  initialShops,
  initialTopRatedShops,
  initialPricing,
  initialCoupons,
  initialReferralStats = null,
  googleEnabled = false,
  initialAuthError = null,
  initialRefCode = null,
}: LandingPageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const [heroSearch, setHeroSearch] = useState('');
  const [heroCategory, setHeroCategory] = useState('ALL');
  const [selectedArea, setSelectedArea] = useState('ALL');
  const [bentoFilter, setBentoFilter] = useState<string>('ALL');
  const [pendingCheckoutPlan, setPendingCheckoutPlan] =
    useState<CheckoutSelection | null>(null);

  // WhatsApp / Daily Deals Phone Capture state
  const [alertPhone, setAlertPhone] = useState('');
  const [subscribedPhone, setSubscribedPhone] = useState(false);
  const [subscribingPhone, setSubscribingPhone] = useState(false);
  const [phoneAlertError, setPhoneAlertError] = useState<string | null>(null);

  // Talk to us quick contact state
  const [talkName, setTalkName] = useState('');
  const [talkPhone, setTalkPhone] = useState('');
  const [talkMessage, setTalkMessage] = useState('');
  const [sendingTalk, setSendingTalk] = useState(false);
  const [talkSent, setTalkSent] = useState(false);
  const [talkError, setTalkError] = useState<string | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useScrollReveal(rootRef);

  useEffect(() => {
    if (initialRefCode) {
      try {
        window.localStorage.setItem(
          'sliceperk_ref',
          initialRefCode.trim().toUpperCase()
        );
      } catch {
        // Ignore storage error
      }
    }
  }, [initialRefCode]);

  const topRatedShops = useMemo(() => {
    if (initialTopRatedShops.length > 0) {
      return initialTopRatedShops;
    }
    const withDeals = initialShops.filter((s) => s.totalOffers > 0);
    return (withDeals.length > 0 ? withDeals : initialShops).slice(0, 6);
  }, [initialTopRatedShops, initialShops]);

  const featuredOffer = initialOffersPage.offers[0] ?? null;
  const featuredShop = topRatedShops[0] ?? initialShops[0] ?? null;

  const availableAreas = useMemo(() => {
    const found = KNOWN_AREAS.filter((area) =>
      initialShops.some((s) =>
        s.address.toLowerCase().includes(area.toLowerCase())
      )
    );
    return found;
  }, [initialShops]);

  const heroBillCalc = useMemo(() => {
    if (!featuredOffer) {
      return { bill: 1480, paid: 1280 };
    }
    const baseBill = Math.max(featuredOffer.minBill || 1000, 1200);
    const discount =
      featuredOffer.discountType === 'PERCENT'
        ? Math.round((baseBill * featuredOffer.discountValue) / 100)
        : featuredOffer.discountValue;
    return {
      bill: baseBill,
      paid: Math.max(0, baseBill - discount),
    };
  }, [featuredOffer]);

  // Partner spots filtered by category pill & Bahadurgarh sector/area
  const filteredStores = useMemo(() => {
    let pool = initialShops;
    if (selectedArea !== 'ALL') {
      const byArea = pool.filter((s) =>
        s.address.toLowerCase().includes(selectedArea.toLowerCase())
      );
      if (byArea.length > 0) pool = byArea;
    }
    if (bentoFilter !== 'ALL') {
      const filtered = pool.filter(
        (s) => s.category.toLowerCase() === bentoFilter.toLowerCase()
      );
      if (filtered.length > 0) pool = filtered;
    }
    return pool;
  }, [bentoFilter, selectedArea, initialShops]);

  const bentoShops = useMemo(() => {
    if (bentoFilter === 'ALL' && selectedArea === 'ALL') {
      return (topRatedShops.length > 0 ? topRatedShops : initialShops).slice(0, 3);
    }
    return filteredStores.slice(0, 3);
  }, [bentoFilter, selectedArea, topRatedShops, initialShops, filteredStores]);

  const bentoOfferForShop = (slug: string) =>
    initialOffersPage.offers.find((o) => o.shopSlug === slug) ?? null;

  const totalShops = initialShops.length;
  const totalOffers = initialOffersPage.total;

  const yearlySavingsEstimate = Math.max(
    0,
    initialPricing.monthlyPlanPrice * 12 - initialPricing.yearlyPlanPrice
  );
  const commissionPerReferral = Math.round(
    (initialPricing.yearlyPlanPrice * initialPricing.referralCommissionPercent) /
      100
  );

  useEffect(() => {
    const el = heroRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('[data-hero-badge]', { y: 12, opacity: 0, duration: 0.4 })
        .from(
          '[data-hero-line]',
          { y: 20, opacity: 0, duration: 0.5, stagger: 0.06 },
          '-=0.2'
        )
        .from(
          '[data-hero-fade]',
          { y: 14, opacity: 0, duration: 0.45, stagger: 0.07 },
          '-=0.25'
        );
    }, el);
    return () => ctx.revert();
  }, []);

  const pickCategory = (cat: string) => {
    setHeroCategory((prev) => (prev === cat ? 'ALL' : cat));
    document
      .getElementById('deals')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollCarousel = (dir: 'left' | 'right') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' });
  };

  const handleDailyPhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const phone = alertPhone.trim();
    if (!phone || subscribingPhone) return;
    setSubscribingPhone(true);
    setPhoneAlertError(null);
    try {
      const res = await fetch('/api/daily-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        alreadySubscribed?: boolean;
      };
      if (!res.ok) {
        setPhoneAlertError(
          data.error ?? 'Enter a valid 10-digit mobile number.'
        );
        return;
      }
      setSubscribedPhone(true);
      setAlertPhone('');
      setToastMsg(
        data.alreadySubscribed
          ? 'Your number is already on our early-access daily deals list!'
          : 'You are in! New deals will land on your phone first.'
      );
    } catch {
      setPhoneAlertError('Network error. Please try again.');
    } finally {
      setSubscribingPhone(false);
    }
  };

  const handleTalkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingTalk) return;
    setSendingTalk(true);
    setTalkError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: talkName,
          phone: talkPhone,
          topic: 'Quick Landing Inquiry',
          message: talkMessage,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setTalkError(data.error ?? 'Could not send message.');
        return;
      }
      setTalkSent(true);
      setTalkName('');
      setTalkPhone('');
      setTalkMessage('');
      setToastMsg('Message sent! Our team will reach out shortly.');
    } catch {
      setTalkError('Network error sending message.');
    } finally {
      setSendingTalk(false);
    }
  };

  const triggerPlanPurchase = (plan: 'MONTHLY_PLAN' | 'YEARLY_PLAN') => {
    setPendingCheckoutPlan(plan);
    document
      .getElementById('deals')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of initialShops) {
      counts.set(s.category, (counts.get(s.category) ?? 0) + 1);
    }
    return counts;
  }, [initialShops]);

  const heroCategoryTiles = useMemo(
    () => [
      { label: 'All Categories', cat: 'ALL', icon: Sparkles, count: initialShops.length },
      ...initialCategories.map((cat) => ({
        label: cat,
        cat,
        icon: getCategoryIcon(cat),
        count: categoryCounts.get(cat) ?? 0,
      })),
    ],
    [initialCategories, initialShops.length, categoryCounts]
  );

  return (
    <div ref={rootRef} className="overflow-x-clip">
      {/* 1. HERO SECTION (Page 1 Layout + Search + Day/Night Ready) */}
      <section
        ref={heroRef}
        className="relative isolate overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-bg)]"
      >
        {/* Warm Ambient Orbs */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="animate-blob absolute -left-24 top-10 h-72 w-72 rounded-full bg-rose-400/20 blur-3xl dark:bg-rose-500/15" />
          <div
            className="animate-blob absolute right-0 top-0 h-80 w-80 rounded-full bg-orange-400/25 blur-3xl dark:bg-orange-500/20"
            style={{ animationDelay: '-6s' }}
          />
        </div>

        <div className="mx-auto grid max-w-[var(--container-max)] items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
          {/* Left Column */}
          <div className="min-w-0 space-y-5 lg:col-span-6">
            <div data-hero-badge className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1 pr-3 text-xs font-semibold text-[var(--color-text)] shadow-[var(--shadow-sm)]">
                <span className="brand-gradient rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  BAHADURGARH
                </span>
                <span>
                  {totalOffers > 0
                    ? `${totalOffers} live coupons across ${totalShops} local businesses`
                    : 'Local business deals & counter QR passes'}
                </span>
              </span>
            </div>

            <h1 className="text-[2.5rem] font-extrabold leading-[1.04] tracking-tight text-[var(--color-text)] sm:text-5xl lg:text-[58px]">
              <span data-hero-line className="block">
                Bahadurgarh.
              </span>
              <span data-hero-line className="block">
                Scan.
              </span>
              <span data-hero-line className="brand-gradient-text block">
                Save big.
              </span>
            </h1>

            <p
              data-hero-fade
              className="max-w-lg text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base"
            >
              Discover verified partner deals from{' '}
              <strong className="text-[var(--color-text)]">
                ₹{initialPricing.defaultCouponPrice}
              </strong>{' '}
              across Food, Salons, Property Dealers, Gyms &amp; Clinics in
              Bahadurgarh — show your QR at the counter and save instantly.
            </p>

            {/* Instant Search Bar */}
            <div data-hero-fade className="max-w-lg">
              <SearchBar
                size="lg"
                value={heroSearch}
                onChange={(v) => {
                  setHeroSearch(v);
                }}
                shops={initialShops}
                offers={initialOffersPage.offers}
                placeholder="Search food, salons, property dealers, gyms in Bahadurgarh..."
              />
            </div>

            {/* All Categories Shelf in Hero (Mobile + Desktop) */}
            <div data-hero-fade className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                <span>Browse by category ({initialCategories.length})</span>
                <a
                  href="#stores"
                  className="text-[var(--color-brand)] hover:underline"
                >
                  Explore map &amp; spots →
                </a>
              </div>
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                {heroCategoryTiles.map((tile) => {
                  const active =
                    (tile.cat === 'ALL' && heroCategory === 'ALL') ||
                    (tile.cat !== 'ALL' && heroCategory === tile.cat);
                  return (
                    <button
                      key={tile.label}
                      type="button"
                      onClick={() => {
                        setBentoFilter(tile.cat);
                        pickCategory(tile.cat);
                      }}
                      className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 rounded-2xl border px-3 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'brand-gradient border-transparent text-white shadow-[var(--shadow-sm)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-brand)]'
                      }`}
                    >
                      <tile.icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          active ? 'text-white' : 'text-[var(--color-brand)]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{tile.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
                        }`}
                      >
                        {tile.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTAs */}
            <div
              data-hero-fade
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <a
                href="#deals"
                className="brand-gradient btn-shine inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 text-sm font-bold text-white shadow-[var(--shadow-glow)] transition hover:brightness-105"
              >
                <span>Explore tonight&apos;s deals</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#how"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-bold text-[var(--color-text)] shadow-[var(--shadow-sm)] transition hover:border-[var(--color-brand)]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-[var(--color-brand)]">
                  <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                </span>
                <span>How it works</span>
              </a>
            </div>

            {/* Trust Checkmarks */}
            <div
              data-hero-fade
              className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-semibold text-[var(--color-text-secondary)]"
            >
              {['Pay with UPI', 'Cancel any time', 'Works at the counter'].map(
                (item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check
                      className="h-3.5 w-3.5 text-[var(--color-savings)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </span>
                )
              )}
            </div>
          </div>

          {/* Right Column: Layered Hero Counter Card (Page 1) */}
          <div className="relative mx-auto w-full max-w-[440px] py-4 sm:py-6 lg:col-span-6 lg:ml-auto">
            <div className="relative mx-auto w-[86%] sm:w-[82%]">
              {/* Main Orange-to-Crimson Featured Card */}
              <Link
                href={featuredShop ? `/offers/${featuredShop.slug}` : '#deals'}
                className="group relative block aspect-[4/4.6] overflow-hidden rounded-[28px] bg-gradient-to-br from-[#FF8A2B] via-[#C2410C] to-[#3B0A14] p-6 pb-12 text-white shadow-[var(--shadow-md)] transition duration-300 hover:-translate-y-1 sm:pb-10"
              >
                {featuredShop?.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={featuredShop.imageUrl}
                    alt={featuredShop.name}
                    className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />

                <div className="relative flex h-full flex-col justify-end pr-6 sm:pr-12">
                  <p className="text-xs font-semibold text-white/80">
                    {featuredShop?.name ?? 'Bikanervala'} ·{' '}
                    {featuredShop?.address ?? 'HL City, Sector 37, Bahadurgarh'}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">
                    {featuredOffer
                      ? featuredOffer.discountType === 'PERCENT'
                        ? `${featuredOffer.discountValue}% off tonight`
                        : `₹${featuredOffer.discountValue} off tonight`
                      : '₹200 off tonight'}
                  </p>
                  <p className="mt-2 inline-flex w-fit items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur-xs">
                    {featuredOffer && featuredOffer.minBill > 0
                      ? `Bills ₹${featuredOffer.minBill}+`
                      : 'No minimum bill'}
                  </p>
                </div>
              </Link>

              {/* Floating Top-Left QR Ticket Card */}
              <div className="animate-float absolute -left-4 -top-4 z-10 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-md)] sm:-left-10 sm:top-5 sm:p-3.5">
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Show at counter
                </p>
                <HeroQrGraphic />
                <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-bold">
                  <span className="font-mono-code text-[var(--color-text)]">
                    SP-7Q4K-21
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--color-savings)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-savings)]" />
                    Live
                  </span>
                </div>
              </div>

              {/* Floating Bottom-Right Savings Pill */}
              <div className="absolute -bottom-4 -right-3 z-10 flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 shadow-[var(--shadow-md)] sm:-bottom-4 sm:-right-7 sm:px-4 sm:py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-savings)] text-white">
                  <Check className="h-4 w-4 stroke-[2.8]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-[var(--color-text-muted)]">
                    Bill ₹{heroBillCalc.bill.toLocaleString('en-IN')} → you paid
                  </p>
                  <p className="text-base font-extrabold text-[var(--color-text)] tabular-nums sm:text-lg">
                    ₹{heroBillCalc.paid.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MARQUEE TICKER STRIP (Page 1) */}
      <div
        aria-hidden="true"
        className="marquee-pause overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-surface)] py-3.5"
      >
        <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap text-sm font-bold text-[var(--color-text-secondary)]">
          {[...MARQUEE_ITEMS, ...initialCategories, ...MARQUEE_ITEMS, ...initialCategories].map(
            (item, idx) => (
              <span key={`${item}-${idx}`} className="inline-flex items-center gap-8">
                <span>{item}</span>
                <Sparkles className="h-3.5 w-3.5 text-[var(--color-brand)]" />
              </span>
            )
          )}
        </div>
      </div>

      {/* 3. TONIGHT NEAR YOU — BENTO GRID + TOP RATED CAROUSEL (Page 1 + Pages 5/6) */}
      <section
        id="stores"
        className="scroll-mt-20 border-b border-[var(--color-border)] bg-[var(--color-bg)] py-10 sm:py-16"
      >
        <div className="mx-auto max-w-[var(--container-max)] space-y-8 px-4 sm:px-6">
          {/* Header + Neighborhood Area + Category Filter Pills */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--color-brand)]">
                  Tonight near you
                </p>
                {availableAreas.length > 0 && (
                  <div className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-text-secondary)]">
                    <MapPin className="h-3 w-3 text-[var(--color-brand)]" aria-hidden="true" />
                    <select
                      aria-label="Filter by neighborhood area"
                      value={selectedArea}
                      onChange={(e) => setSelectedArea(e.target.value)}
                      className="cursor-pointer bg-transparent text-[11px] font-bold text-[var(--color-text)] focus:outline-none"
                    >
                      <option value="ALL">All areas</option>
                      {availableAreas.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl">
                Bahadurgarh Partner Spots
              </h2>
            </div>

            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              <button
                type="button"
                onClick={() => setBentoFilter('ALL')}
                className={`min-h-[38px] shrink-0 cursor-pointer rounded-full border px-4 text-xs font-bold transition ${
                  bentoFilter === 'ALL'
                    ? 'border-[var(--color-text)] bg-[var(--color-text)] text-[var(--color-bg)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-brand)]'
                }`}
              >
                All ({initialShops.length})
              </button>
              {initialCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBentoFilter(cat)}
                  className={`min-h-[38px] shrink-0 cursor-pointer rounded-full border px-4 text-xs font-bold transition ${
                    bentoFilter === cat
                      ? 'border-[var(--color-text)] bg-[var(--color-text)] text-[var(--color-bg)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-brand)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Card Bento Grid (1 Large Left + 2 Stacked Right) */}
          {bentoShops.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Primary Editor's Pick Large Card */}
              {bentoShops[0] && (() => {
                const primary = bentoShops[0];
                const offer = bentoOfferForShop(primary.slug);
                return (
                  <Link
                    href={`/offers/${primary.slug}`}
                    className={`group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-br ${BENTO_GRADIENTS[0]} p-5 text-white shadow-[var(--shadow-md)] transition duration-200 hover:-translate-y-0.5 sm:min-h-[360px] sm:p-6 lg:col-span-7`}
                  >
                    {primary.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={primary.imageUrl}
                        alt={primary.name}
                        className="absolute inset-0 h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/15" />

                    <div className="relative flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-3 py-1 text-xs font-extrabold text-stone-950">
                        <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>Editor&apos;s pick</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-xs font-bold backdrop-blur-xs tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {(primary.rating ?? 4.9).toFixed(1)}
                      </span>
                    </div>

                    <div className="relative space-y-3">
                      <div>
                        <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                          {primary.name}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-white/80 sm:text-sm">
                          <span>{primary.category}</span>
                          <span>·</span>
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{primary.address}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="inline-flex flex-col rounded-2xl bg-white px-4 py-2 text-[#16121E] shadow-sm">
                          <span className="text-lg font-extrabold leading-tight tabular-nums sm:text-xl">
                            {offer
                              ? offer.discountType === 'PERCENT'
                                ? `${offer.discountValue}% off`
                                : `₹${offer.discountValue} off`
                              : `${primary.totalOffers} live deals`}
                          </span>
                          <span className="text-[11px] font-semibold text-stone-500">
                            {offer
                              ? `${offer.minBill > 0 ? `on ₹${offer.minBill}+ · ` : ''}Pass ₹${offer.price}`
                              : 'Tap to view counter passes'}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs">
                          <Navigation className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                          <span>{primary.mapsUrl ? 'Maps Ready' : 'Bahadurgarh'}</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })()}

              {/* Right Column: 2 Stacked Featured Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                {bentoShops.slice(1, 3).map((shop, idx) => {
                  const offer = bentoOfferForShop(shop.slug);
                  const isSecond = idx === 1;
                  return (
                    <Link
                      key={shop.id}
                      href={`/offers/${shop.slug}`}
                      className={`group relative flex min-h-[172px] flex-col justify-end overflow-hidden rounded-[24px] bg-gradient-to-br ${
                        BENTO_GRADIENTS[(idx + 1) % BENTO_GRADIENTS.length]
                      } p-5 text-white shadow-[var(--shadow-md)] transition duration-200 hover:-translate-y-0.5`}
                    >
                      {shop.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={shop.imageUrl}
                          alt={shop.name}
                          className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                      <div className="relative flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                            {shop.category}
                          </p>
                          <h3 className="truncate text-lg font-extrabold leading-snug sm:text-xl">
                            {shop.name}
                          </h3>
                          <p className="truncate text-xs text-white/80">
                            {shop.address}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-2xl px-3.5 py-2 text-center text-sm font-extrabold shadow-sm tabular-nums ${
                            isSecond
                              ? 'bg-white text-[#16121E]'
                              : 'brand-gradient text-white'
                          }`}
                        >
                          {offer
                            ? offer.discountType === 'PERCENT'
                              ? `${offer.discountValue}% off`
                              : `₹${offer.discountValue} off`
                            : `${shop.totalOffers} deals`}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mobile 2-Column "Near you" Quick Cards (Pages 5 & 6) */}
          {topRatedShops.length > 2 && (
            <div className="space-y-3 sm:hidden">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[var(--color-text)]">
                  Near you
                </h3>
                <a
                  href="#deals"
                  className="text-xs font-bold text-[var(--color-brand)]"
                >
                  See all
                </a>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {topRatedShops.slice(0, 4).map((shop, idx) => {
                  const offer = bentoOfferForShop(shop.slug);
                  return (
                    <Link
                      key={shop.id}
                      href={`/offers/${shop.slug}`}
                      className="group space-y-2"
                    >
                      <div
                        className={`relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-gradient-to-br ${
                          BENTO_GRADIENTS[idx % BENTO_GRADIENTS.length]
                        }`}
                      >
                        {shop.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={shop.imageUrl}
                            alt={shop.name}
                            loading="lazy"
                            className="h-full w-full object-cover opacity-90"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span
                          className={`absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-xs tabular-nums ${
                            idx % 2 === 0
                              ? 'brand-gradient text-white'
                              : 'bg-white text-[#16121E]'
                          }`}
                        >
                          {offer
                            ? offer.discountType === 'PERCENT'
                              ? `${offer.discountValue}% off`
                              : `₹${offer.discountValue} off`
                            : `${shop.totalOffers} deals`}
                        </span>
                      </div>
                      <div className="min-w-0 px-0.5">
                        <p className="truncate text-xs font-extrabold text-[var(--color-text)]">
                          {shop.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--color-text-muted)]">
                          {shop.address}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Full Partner Spots Directory Carousel */}
          {filteredStores.length > 0 && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  <span>
                    {bentoFilter === 'ALL'
                      ? `All Bahadurgarh Partner Businesses (${filteredStores.length})`
                      : `${bentoFilter} in Bahadurgarh (${filteredStores.length})`}
                  </span>
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollCarousel('left')}
                    aria-label="Scroll partner spots left"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-xs transition hover:border-[var(--color-brand)]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel('right')}
                    aria-label="Scroll partner spots right"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-xs transition hover:border-[var(--color-brand)]"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                ref={carouselRef}
                className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
              >
                {filteredStores.map((shop, idx) => (
                  <div
                    key={shop.id}
                    className="w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-[320px] lg:w-[calc((100%-2rem)/3)] lg:max-w-none"
                  >
                    <StoreCard shop={shop} rankIndex={shop.isTopRated ? idx : undefined} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. THREE TAPS TO A SMALLER BILL (Page 2) */}
      <section
        id="how"
        className="scroll-mt-20 border-b border-[var(--color-border)] bg-[var(--color-surface)] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-[var(--container-max)] space-y-10 px-4 sm:px-6">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl">
              Three taps to a{' '}
              <span className="brand-gradient-text">smaller bill</span>
            </h2>
          </div>

          <ol
            data-reveal-group
            className="grid gap-4 md:grid-cols-3 md:gap-5"
          >
            {STEPS.map((item) => (
              <li
                key={item.step}
                className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6 shadow-[var(--shadow-sm)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
              >
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} text-white shadow-sm`}
                >
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                  {item.step}
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-[var(--color-text)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {item.text}
                </p>
              </li>
            ))}
          </ol>

          {/* Live Platform Stats Strip */}
          <dl className="grid grid-cols-3 gap-3 rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-muted)]/60 p-5 text-center sm:p-6">
            {[
              { label: 'Live coupons', value: totalOffers },
              { label: 'Partner spots', value: totalShops },
              {
                label: 'Referral reward',
                value: initialPricing.referralCommissionPercent,
                suffix: '%',
              },
            ].map((s) => (
              <div key={s.label}>
                <dd className="text-2xl font-extrabold text-[var(--color-brand)] sm:text-3xl">
                  <CountUp value={s.value} className="tabular-nums" />
                  {s.suffix ?? ''}
                </dd>
                <dt className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  {s.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 5. CHOOSE HOW HUNGRY YOU ARE — PRICING PLANS (Page 2) */}
      <section
        id="plans"
        className="scroll-mt-20 border-b border-[var(--color-border)] bg-[var(--color-bg)] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-[var(--container-max)] space-y-8 px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl">
              Choose how hungry you are
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
              The yearly pass costs less than two dinners out, and pays you back
              through {initialPricing.referralCommissionPercent}% referrals.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {/* Single Coupon Card */}
            <div className="flex flex-col justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
              <div>
                <p className="text-xs font-bold text-[var(--color-text-muted)]">
                  Single coupon
                </p>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold tracking-tight text-[var(--color-text)] tabular-nums sm:text-4xl">
                    ₹{initialPricing.defaultCouponPrice}
                  </span>
                  <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                    and up
                  </span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  One restaurant, one visit. Try before you commit with instant
                  UPI checkout.
                </p>
              </div>
              <a
                href="#deals"
                className="mt-7 inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[var(--color-surface-muted)] px-5 text-sm font-bold text-[var(--color-text)] transition hover:bg-[var(--color-border)]"
              >
                Pick a coupon
              </a>
            </div>

            {/* Monthly Pass Card */}
            <div className="flex flex-col justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
              <div>
                <p className="text-xs font-bold text-[var(--color-text-muted)]">
                  Monthly pass
                </p>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold tracking-tight text-[var(--color-text)] tabular-nums sm:text-4xl">
                    ₹{initialPricing.monthlyPlanPrice}
                  </span>
                  <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                    /month
                  </span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  Every partner&apos;s pass offers unlocked at ₹0 for 30 days.
                </p>
              </div>
              <Button
                type="button"
                variant="dark"
                fullWidth
                className="mt-7 min-h-[46px]"
                onClick={() => triggerPlanPurchase('MONTHLY_PLAN')}
              >
                Get monthly
              </Button>
            </div>

            {/* Yearly Pass Dark Highlight Card (Matching Page 2) */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#2D253E] bg-[#120F18] p-6 text-white shadow-[var(--shadow-md)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gradient-to-br from-[#FF8A2B]/35 to-[#FF3D68]/25 blur-3xl"
              />
              <div className="relative">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-stone-300">
                    Yearly pass
                  </p>
                  {yearlySavingsEstimate > 0 && (
                    <span className="brand-gradient rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                      SAVE ₹{yearlySavingsEstimate}
                    </span>
                  )}
                </div>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl">
                    ₹{initialPricing.yearlyPlanPrice}
                  </span>
                  <span className="text-xs font-semibold text-stone-400">
                    /year
                  </span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-stone-300">
                  12 months of pass offers, plus your own code that earns{' '}
                  <strong className="text-white">
                    {initialPricing.referralCommissionPercent}%
                  </strong>{' '}
                  on every yearly pass it sells.
                </p>
              </div>
              <Button
                type="button"
                variant="primary"
                fullWidth
                className="relative mt-7 min-h-[46px]"
                onClick={() => triggerPlanPurchase('YEARLY_PLAN')}
              >
                <Crown className="h-4 w-4" aria-hidden="true" />
                <span>Get yearly</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. LIVE DEALS MARKETPLACE */}
      <section
        id="deals"
        className="scroll-mt-20 border-b border-[var(--color-border)] bg-[var(--color-surface)] py-12 sm:py-16"
      >
        <div className="mx-auto mb-6 max-w-[var(--container-max)] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--color-brand)]">
                Live Coupons
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
                Buy a single pass or unlock free with your plan
              </h2>
            </div>
            <Link
              href="/account"
              className="text-xs font-bold text-[var(--color-brand)] hover:underline"
            >
              View my savings &amp; passes →
            </Link>
          </div>

          {heroCategory !== 'ALL' && (
            <div className="mt-4 flex items-center gap-2 text-sm" role="status">
              <span className="text-[var(--color-text-secondary)]">
                Filtered by
              </span>
              <button
                type="button"
                onClick={() => setHeroCategory('ALL')}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-brand)] bg-[var(--color-brand-subtle)] px-3 text-xs font-bold text-[var(--color-brand)] transition hover:bg-[var(--color-brand)] hover:text-white"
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
          initialPricing={initialPricing}
          initialCoupons={initialCoupons}
          googleEnabled={googleEnabled}
          initialAuthError={initialAuthError}
          hideHero
          nextPath="/"
          externalSearchQuery={heroSearch}
          onExternalSearchChange={setHeroSearch}
          externalCategory={heroCategory}
          onExternalCategoryChange={setHeroCategory}
          externalArea={selectedArea}
          externalCheckoutPlan={pendingCheckoutPlan}
          onExternalCheckoutHandled={() => setPendingCheckoutPlan(null)}
        />
      </section>

      {/* 7. DARK REFER & EARN BANNER (Page 3) */}
      <section
        id="refer"
        className="scroll-mt-20 bg-[var(--color-bg)] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-[var(--container-max)] space-y-8 px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[28px] border border-[#2D253E] bg-[#120F18] p-6 text-white shadow-[var(--shadow-md)] sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-[#FF8A2B]/30 to-[#FF3D68]/25 blur-3xl"
            />
            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-400">
                  Refer &amp; Earn
                </p>
                <h2 className="text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl">
                  Five friends, <br className="hidden sm:block" />
                  and your pass{' '}
                  <span className="brand-gradient-text">is free.</span>
                </h2>
                <p className="max-w-md text-sm leading-relaxed text-stone-300">
                  Every yearly pass bought with your code pays you{' '}
                  {initialPricing.referralCommissionPercent}%: ₹
                  {commissionPerReferral} each. Five of them covers your own ₹
                  {initialPricing.yearlyPlanPrice} pass.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href={initialUser ? '/account' : '/login'}
                    className="brand-gradient inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-bold text-white shadow-[var(--shadow-glow)] transition hover:brightness-105"
                  >
                    <Gift className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {initialUser ? 'Open my referral card' : 'Get my referral code'}
                    </span>
                  </Link>
                </div>
              </div>

              {/* Tilted Membership Card Preview */}
              <div className="lg:col-span-5">
                <div className="mx-auto max-w-[340px] rounded-[22px] border border-white/10 bg-gradient-to-br from-[#231D30] via-[#171321] to-[#120F18] p-5 shadow-2xl sm:rotate-2 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold tracking-tight text-white">
                      sliceperk
                    </span>
                    <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                      Yearly
                    </span>
                  </div>
                  <div className="mt-7">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-400">
                      Your code
                    </p>
                    <p className="font-mono-code mt-1 text-2xl font-extrabold tracking-[0.12em] text-white">
                      {initialUser?.referralCode || 'RAHUL20'}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                    <span className="text-stone-400">
                      {initialReferralStats
                        ? `${initialReferralStats.yearlyConversionsCount} ${
                            initialReferralStats.yearlyConversionsCount === 1
                              ? 'friend'
                              : 'friends'
                          } joined`
                        : '4 friends joined'}
                    </span>
                    <span className="font-extrabold text-amber-400 tabular-nums">
                      ₹
                      {initialReferralStats
                        ? initialReferralStats.commissionBalance
                        : commissionPerReferral * 4}{' '}
                      earned
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 8. TWO-COLUMN BOTTOM CARDS: WHATSAPP DEALS + TALK TO US (Page 3) */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Left: New deals, on WhatsApp */}
            <div
              id="daily-alerts"
              className="scroll-mt-20 flex flex-col justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] sm:p-7"
            >
              <div className="space-y-4">
                <h2 className="text-2xl font-extrabold tracking-tight text-[var(--color-text)]">
                  New deals, on WhatsApp
                </h2>

                {/* Chat Bubble Preview */}
                <div className="space-y-2.5">
                  <div className="max-w-sm rounded-2xl rounded-tl-sm bg-[var(--color-surface-muted)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    <strong className="text-[var(--color-text)]">
                      sliceperk:
                    </strong>{' '}
                    {featuredShop?.name ?? 'Tandoor Street'} just added{' '}
                    {featuredOffer
                      ? featuredOffer.discountType === 'PERCENT'
                        ? `${featuredOffer.discountValue}% off`
                        : `₹${featuredOffer.discountValue} off`
                      : '₹300 off'}{' '}
                    for counter passes. Tap to grab it.
                  </div>
                  <div className="flex justify-end">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs">
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Grabbed it!</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                {subscribedPhone ? (
                  <div
                    role="status"
                    className="flex items-center gap-3 rounded-2xl border border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] p-4 text-xs font-bold text-[var(--color-savings)]"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>
                      Subscribed! You&apos;ll receive amazing daily deal alerts
                      before everyone else.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleDailyPhoneSubmit} className="space-y-2">
                    <label
                      htmlFor="whatsapp-phone"
                      className="block text-xs font-semibold text-[var(--color-text-muted)]"
                    >
                      WhatsApp / Mobile number
                    </label>
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <div className="relative flex-1">
                        <Phone
                          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                          aria-hidden="true"
                        />
                        <input
                          id="whatsapp-phone"
                          type="tel"
                          required
                          inputMode="tel"
                          value={alertPhone}
                          onChange={(e) => setAlertPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="h-12 w-full rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] pl-10 pr-4 text-sm font-medium text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-savings)] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={subscribingPhone}
                        className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#10B981] px-6 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#059669] disabled:opacity-50"
                      >
                        {subscribingPhone ? 'Joining...' : 'Send me deals'}
                      </button>
                    </div>
                    {phoneAlertError && (
                      <p role="alert" className="text-xs font-semibold text-[var(--color-expired)]">
                        {phoneAlertError}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>

            {/* Right: Talk to us */}
            <div className="flex flex-col justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] sm:p-7">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[var(--color-text)]">
                  Talk to us
                </h2>

                {talkSent ? (
                  <div className="mt-6 space-y-3 rounded-2xl border border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] p-6 text-center">
                    <CheckCircle2 className="mx-auto h-8 w-8 text-[var(--color-savings)]" />
                    <p className="text-sm font-extrabold text-[var(--color-text)]">
                      Message received!
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      Our onboarding &amp; support team will contact you soon.
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      className="min-h-[38px] text-xs"
                      onClick={() => setTalkSent(false)}
                    >
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleTalkSubmit} className="mt-4 space-y-3">
                    {talkError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] px-3 py-2 text-xs font-semibold text-[var(--color-expired)]"
                      >
                        {talkError}
                      </p>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="talk-name"
                          className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]"
                        >
                          Name
                        </label>
                        <input
                          id="talk-name"
                          type="text"
                          required
                          value={talkName}
                          onChange={(e) => setTalkName(e.target.value)}
                          placeholder="Your name"
                          className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="talk-phone"
                          className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]"
                        >
                          Phone
                        </label>
                        <input
                          id="talk-phone"
                          type="tel"
                          inputMode="tel"
                          value={talkPhone}
                          onChange={(e) => setTalkPhone(e.target.value)}
                          placeholder="+91"
                          className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="talk-message"
                        className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]"
                      >
                        Message
                      </label>
                      <textarea
                        id="talk-message"
                        required
                        rows={3}
                        value={talkMessage}
                        onChange={(e) => setTalkMessage(e.target.value)}
                        placeholder="A question, or want your restaurant on SlicePerk?"
                        className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <Link
                        href="/contact"
                        className="text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-brand)]"
                      >
                        support@sliceperk.local · Full contact page →
                      </Link>
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={sendingTalk}
                        className="min-h-[42px] px-5 text-xs"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{sendingTalk ? 'Sending...' : 'Send message'}</span>
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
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
