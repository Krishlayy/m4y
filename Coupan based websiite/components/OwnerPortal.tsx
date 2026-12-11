'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  Download,
  Gift,
  Home,
  ImageUp,
  IndianRupee,
  KeyRound,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  Navigation,
  PauseCircle,
  Pencil,
  Percent,
  PlayCircle,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
  Search,
  ShieldAlert,
  Smartphone,
  Star,
  Store,
  Ticket,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  AuthShopSummary,
  AuthUserSummary,
} from '@/components/OtpLoginCard';
import { OwnerLoginCard } from '@/components/OwnerLoginCard';
import { OwnerSignInShell } from '@/components/OwnerSignInShell';
import { ThemeToggleButton } from '@/components/ThemeProvider';
import {
  buildGoogleMapsDirectionsUrl,
  formatShortDate,
} from '@/lib/coupon-utils';
import type {
  OwnerAdminExtrasData,
  OwnerDashboardData,
  OwnerOfferView,
} from '@/lib/coupon-service';
import type { ShopRow } from '@/lib/db';

interface OwnerPortalProps {
  initialUser: AuthUserSummary | null;
  initialShop: AuthShopSummary | null;
  initialDashboard: OwnerDashboardData | null;
  initialAdminExtras?: OwnerAdminExtrasData | null;
}

type OwnerTab =
  | 'OVERVIEW'
  | 'RESTAURANTS'
  | 'OFFERS'
  | 'STAFF'
  | 'USERS'
  | 'PAYMENTS'
  | 'LEADS'
  | 'REDEMPTIONS'
  | 'AUDIT';

const SHOP_BADGE_GRADIENTS = [
  'from-[#FF8A2B] to-[#EA580C]',
  'from-[#F59E0B] to-[#D97706]',
  'from-[#10B981] to-[#059669]',
  'from-[#EC4899] to-[#BE185D]',
];

export function OwnerPortal({
  initialUser,
  initialShop,
  initialDashboard,
  initialAdminExtras = null,
}: OwnerPortalProps) {
  const [user, setUser] = useState<AuthUserSummary | null>(initialUser);
  const [, setShop] = useState<AuthShopSummary | null>(initialShop);
  const [dashboard, setDashboard] = useState<OwnerDashboardData | null>(
    initialDashboard
  );
  const [adminExtras, setAdminExtras] = useState<OwnerAdminExtrasData | null>(
    initialAdminExtras
  );
  const [selectedShopId, setSelectedShopId] = useState<number | 'ALL'>(
    initialDashboard?.selectedShopId ?? 'ALL'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [livePolling, setLivePolling] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<OwnerTab>('OVERVIEW');
  const [searchQuery, setSearchQuery] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [addTopShopId, setAddTopShopId] = useState('');
  const [savingTopRated, setSavingTopRated] = useState(false);

  // Pricing form state
  const [monthlyPriceInput, setMonthlyPriceInput] = useState(
    String(initialAdminExtras?.pricing.monthlyPlanPrice ?? 199)
  );
  const [yearlyPriceInput, setYearlyPriceInput] = useState(
    String(initialAdminExtras?.pricing.yearlyPlanPrice ?? 999)
  );
  const [couponPriceDefaultInput, setCouponPriceDefaultInput] = useState(
    String(initialAdminExtras?.pricing.defaultCouponPrice ?? 29)
  );
  const [commPercentInput, setCommPercentInput] = useState(
    String(initialAdminExtras?.pricing.referralCommissionPercent ?? 20)
  );
  const [savingPricing, setSavingPricing] = useState(false);

  // Modals
  const [shopModalOpen, setShopModalOpen] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [staffModalOpen, setStaffModalOpen] = useState(false);

  // Edit Restaurant state
  const [editingShop, setEditingShop] = useState<ShopRow | null>(null);
  const [editShopName, setEditShopName] = useState('');
  const [editShopCategory, setEditShopCategory] = useState('');
  const [editShopAddress, setEditShopAddress] = useState('');
  const [editShopMapsUrl, setEditShopMapsUrl] = useState('');
  const [editShopTagline, setEditShopTagline] = useState('');
  const [editShopDescription, setEditShopDescription] = useState('');
  const [editShopImageUrl, setEditShopImageUrl] = useState<string | null>(null);
  const [uploadingEditImage, setUploadingEditImage] = useState(false);
  const [savingShop, setSavingShop] = useState(false);

  // Edit Offer state
  const [editingOffer, setEditingOffer] = useState<OwnerOfferView | null>(null);
  const [editOfferTitle, setEditOfferTitle] = useState('');
  const [editOfferDesc, setEditOfferDesc] = useState('');
  const [editOfferMinBill, setEditOfferMinBill] = useState('0');
  const [editOfferPrice, setEditOfferPrice] = useState('29');
  const [editOfferMaxCoupons, setEditOfferMaxCoupons] = useState('500');
  const [editOfferValidUntil, setEditOfferValidUntil] = useState('2026-12-31');
  const [savingOffer, setSavingOffer] = useState(false);

  // Staff revoke & password reset state
  const [confirmRevokeId, setConfirmRevokeId] = useState<number | null>(null);
  const [revokingId, setRevokingId] = useState<number | null>(null);
  const [resetPwdStaffId, setResetPwdStaffId] = useState<number | null>(null);
  const [resetPwdValue, setResetPwdValue] = useState('');
  const [resettingPwd, setResettingPwd] = useState(false);

  // Create Business form
  const [shopName, setShopName] = useState('');
  const [shopCategory, setShopCategory] = useState('Food & Dining');
  const [shopAddress, setShopAddress] = useState('');
  const [shopMapsUrl, setShopMapsUrl] = useState('');
  const [shopTagline, setShopTagline] = useState('');
  const [shopDescription, setShopDescription] = useState('');
  const [shopImageUrl, setShopImageUrl] = useState<string | null>(null);
  const [uploadingShopImage, setUploadingShopImage] = useState(false);
  const [shopCodeInput, setShopCodeInput] = useState('');
  const [creatingShop, setCreatingShop] = useState(false);

  // Create Offer form
  const [offerShopId, setOfferShopId] = useState<string>(
    initialDashboard?.ownedShops[0]
      ? String(initialDashboard.ownedShops[0].id)
      : ''
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENT' | 'FLAT'>('PERCENT');
  const [discountValue, setDiscountValue] = useState('20');
  const [minBill, setMinBill] = useState('0');
  const [offerPriceInput, setOfferPriceInput] = useState(
    String(initialAdminExtras?.pricing.defaultCouponPrice ?? 29)
  );
  const [codePrefix, setCodePrefix] = useState('SP');
  const [validUntil, setValidUntil] = useState('2026-12-31');
  const [maxCoupons, setMaxCoupons] = useState('500');
  const [creatingOffer, setCreatingOffer] = useState(false);

  // Add Cashier form
  const [staffShopId, setStaffShopId] = useState<string>(
    initialDashboard?.ownedShops[0]
      ? String(initialDashboard.ownedShops[0].id)
      : ''
  );
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [addingStaff, setAddingStaff] = useState(false);

  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadDashboard = async (opts?: {
    targetShopId?: number | 'ALL';
    offersPage?: number;
    redemptionsPage?: number;
    q?: string;
  }) => {
    setRefreshing(true);
    try {
      const nextShopFilter = opts?.targetShopId ?? selectedShopId;
      const params = new URLSearchParams({
        shopId: nextShopFilter === 'ALL' ? 'ALL' : String(nextShopFilter),
        offersPage: String(
          opts?.offersPage ?? dashboard?.offersPagination.page ?? 1
        ),
        redemptionsPage: String(
          opts?.redemptionsPage ?? dashboard?.redemptionsPagination.page ?? 1
        ),
        pageSize: '12',
      });
      const qVal = opts?.q ?? searchQuery;
      if (qVal.trim()) params.set('q', qVal.trim());

      const res = await fetch(`/api/owner/dashboard?${params.toString()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as OwnerDashboardData & {
          adminExtras?: OwnerAdminExtrasData;
        };
        setDashboard(data);
        if (data.adminExtras) {
          setAdminExtras(data.adminExtras);
          setMonthlyPriceInput(String(data.adminExtras.pricing.monthlyPlanPrice));
          setYearlyPriceInput(String(data.adminExtras.pricing.yearlyPlanPrice));
          setCouponPriceDefaultInput(
            String(data.adminExtras.pricing.defaultCouponPrice)
          );
          setCommPercentInput(
            String(data.adminExtras.pricing.referralCommissionPercent)
          );
        }
        if (!offerShopId && data.ownedShops[0]) {
          setOfferShopId(String(data.ownedShops[0].id));
        }
        if (!staffShopId && data.ownedShops[0]) {
          setStaffShopId(String(data.ownedShops[0].id));
        }
      }
    } finally {
      setRefreshing(false);
    }
  };

  const loadDashboardRef = useRef(loadDashboard);
  useEffect(() => {
    loadDashboardRef.current = loadDashboard;
  });

  useEffect(() => {
    if (!user || !livePolling) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadDashboardRef.current();
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [user, livePolling]);

  const handleAuthenticated = async (data: {
    user: AuthUserSummary;
    shop: AuthShopSummary | null;
  }) => {
    setUser(data.user);
    setShop(data.shop);
    setSelectedShopId('ALL');
    await loadDashboard({
      targetShopId: 'ALL',
      offersPage: 1,
      redemptionsPage: 1,
    });
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'OWNER' }),
    });
    setUser(null);
    setShop(null);
    setDashboard(null);
  };

  const handleSelectShopFilter = async (value: string) => {
    const next = value === 'ALL' ? 'ALL' : Number(value);
    setSelectedShopId(next);
    if (next !== 'ALL') {
      setOfferShopId(String(next));
      setStaffShopId(String(next));
    }
    await loadDashboard({
      targetShopId: next,
      offersPage: 1,
      redemptionsPage: 1,
    });
  };

  const uploadShopImageFile = async (
    file: File,
    setBusy: (busy: boolean) => void,
    onDone: (imageUrl: string) => void
  ) => {
    setBusy(true);
    setNotice(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/owner/upload', {
        method: 'POST',
        body: form,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        imageUrl?: string;
      };
      if (!res.ok || !data.ok || !data.imageUrl) {
        setNotice({
          type: 'error',
          text: data.error ?? 'Could not upload business photo.',
        });
        return;
      }
      onDone(data.imageUrl);
    } catch {
      setNotice({
        type: 'error',
        text: 'Network error while uploading business photo.',
      });
    } finally {
      setBusy(false);
    }
  };

  const copyRelativeLink = async (key: string, relativePath: string) => {
    const fullUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${relativePath}`
        : relativePath;
    await navigator.clipboard?.writeText(fullUrl).catch(() => undefined);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 2000);
  };

  const handleCreateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingShop(true);
    setNotice(null);

    try {
      const res = await fetch('/api/owner/shops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: shopName,
          category: shopCategory,
          address: shopAddress,
          mapsUrl: shopMapsUrl.trim() || null,
          tagline: shopTagline,
          description: shopDescription,
          imageUrl: shopImageUrl,
          shopCode: shopCodeInput.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        shop?: { id: number; name: string; slug: string; shop_code: string };
      };

      if (!res.ok || !data.ok || !data.shop) {
        setNotice({
          type: 'error',
          text: data.error ?? 'Could not create business.',
        });
        return;
      }

      setShopName('');
      setShopAddress('');
      setShopMapsUrl('');
      setShopTagline('');
      setShopDescription('');
      setShopImageUrl(null);
      setShopCodeInput('');
      setShopModalOpen(false);
      setSelectedShopId(data.shop.id);
      setActiveTab('RESTAURANTS');
      setOfferShopId(String(data.shop.id));
      setStaffShopId(String(data.shop.id));
      setNotice({
        type: 'success',
        text: `Business "${data.shop.name}" created. Private Customer & Counter links are ready.`,
      });
      await loadDashboard({
        targetShopId: data.shop.id,
        offersPage: 1,
        redemptionsPage: 1,
      });
    } catch {
      setNotice({
        type: 'error',
        text: 'Network error while creating business.',
      });
    } finally {
      setCreatingShop(false);
    }
  };

  const openOfferModalForShop = (targetId?: number) => {
    const fallbackId =
      targetId ??
      (selectedShopId !== 'ALL'
        ? selectedShopId
        : dashboard?.ownedShops[0]?.id);
    if (fallbackId) {
      setOfferShopId(String(fallbackId));
    }
    setOfferModalOpen(true);
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingOffer(true);
    setNotice(null);

    try {
      const res = await fetch('/api/owner/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId: Number(offerShopId),
          title,
          description,
          discountType,
          discountValue: Number(discountValue),
          minBill: Number(minBill || '0'),
          price: Number(offerPriceInput || '29'),
          codePrefix,
          validUntil,
          maxCoupons: Number(maxCoupons),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setNotice({
          type: 'error',
          text: data.error ?? 'Failed to publish offer.',
        });
        return;
      }

      const targetShop = dashboard?.ownedShops.find(
        (s) => s.id === Number(offerShopId)
      );
      setTitle('');
      setDescription('');
      setOfferModalOpen(false);
      setNotice({
        type: 'success',
        text: `Offer published exclusively for ${targetShop?.name ?? 'selected business'}.`,
      });
      await loadDashboard({ offersPage: 1 });
    } catch {
      setNotice({
        type: 'error',
        text: 'Network error while creating offer.',
      });
    } finally {
      setCreatingOffer(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingStaff(true);
    setNotice(null);

    try {
      const res = await fetch('/api/owner/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId: Number(staffShopId),
          name: staffName,
          phone: staffPhone,
          password: staffPassword.trim() ? staffPassword : undefined,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({
          type: 'error',
          text: data.error ?? 'Could not add cashier.',
        });
        return;
      }

      const targetShop = dashboard?.ownedShops.find(
        (s) => s.id === Number(staffShopId)
      );
      setStaffName('');
      setStaffPhone('');
      setStaffPassword('');
      setStaffModalOpen(false);
      setNotice({
        type: 'success',
        text: `Cashier authorized for ${targetShop?.name ?? 'outlet'} (Code: ${targetShop?.shop_code ?? ''}).`,
      });
      await loadDashboard();
    } catch {
      setNotice({
        type: 'error',
        text: 'Network error while adding cashier.',
      });
    } finally {
      setAddingStaff(false);
    }
  };

  const handleToggleStatus = async (
    offerId: number,
    nextStatus: 'ACTIVE' | 'PAUSED'
  ) => {
    const res = await fetch('/api/owner/offers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ offerId, status: nextStatus }),
    });
    if (res.ok) {
      await loadDashboard();
    }
  };

  const openEditShop = (outlet: ShopRow) => {
    setEditingShop(outlet);
    setEditShopName(outlet.name);
    setEditShopCategory(outlet.category);
    setEditShopAddress(outlet.address);
    setEditShopMapsUrl(outlet.maps_url ?? '');
    setEditShopTagline(outlet.tagline);
    setEditShopDescription(outlet.description ?? '');
    setEditShopImageUrl(outlet.image_url ?? null);
  };

  const handleSaveEditShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShop) return;
    setSavingShop(true);
    setNotice(null);
    try {
      const res = await fetch('/api/owner/shops', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId: editingShop.id,
          name: editShopName,
          category: editShopCategory,
          address: editShopAddress,
          mapsUrl: editShopMapsUrl.trim() || null,
          tagline: editShopTagline,
          description: editShopDescription,
          imageUrl: editShopImageUrl,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({ type: 'error', text: data.error ?? 'Could not update business.' });
        return;
      }
      setEditingShop(null);
      setNotice({ type: 'success', text: 'Business details updated.' });
      await loadDashboard();
    } finally {
      setSavingShop(false);
    }
  };

  const openEditOffer = (offer: OwnerOfferView) => {
    setEditingOffer(offer);
    setEditOfferTitle(offer.title);
    setEditOfferDesc(offer.description);
    setEditOfferMinBill(String(offer.min_bill));
    setEditOfferPrice(String(offer.price ?? 29));
    setEditOfferMaxCoupons(String(offer.max_coupons));
    setEditOfferValidUntil(offer.valid_until.slice(0, 10));
  };

  const handleSaveEditOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOffer) return;
    setSavingOffer(true);
    setNotice(null);
    try {
      const res = await fetch('/api/owner/offers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offerId: editingOffer.id,
          title: editOfferTitle,
          description: editOfferDesc,
          minBill: Number(editOfferMinBill || '0'),
          price: Number(editOfferPrice || '29'),
          maxCoupons: Number(editOfferMaxCoupons),
          validUntil: editOfferValidUntil,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({ type: 'error', text: data.error ?? 'Could not update offer.' });
        return;
      }
      setEditingOffer(null);
      setNotice({ type: 'success', text: 'Offer updated.' });
      await loadDashboard();
    } finally {
      setSavingOffer(false);
    }
  };

  const handleRevokeStaff = async (staffId: number) => {
    setRevokingId(staffId);
    setNotice(null);
    try {
      const res = await fetch(`/api/owner/staff?staffId=${staffId}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({ type: 'error', text: data.error ?? 'Could not revoke cashier.' });
        return;
      }
      setConfirmRevokeId(null);
      setNotice({ type: 'success', text: 'Cashier counter access revoked.' });
      await loadDashboard();
    } finally {
      setRevokingId(null);
    }
  };

  const handleResetStaffPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetPwdStaffId === null) return;
    setResettingPwd(true);
    setNotice(null);
    try {
      const res = await fetch('/api/owner/staff', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId: resetPwdStaffId,
          password: resetPwdValue,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({
          type: 'error',
          text: data.error ?? 'Could not update cashier password.',
        });
        return;
      }
      setResetPwdStaffId(null);
      setResetPwdValue('');
      setNotice({
        type: 'success',
        text: 'Cashier counter password updated.',
      });
    } finally {
      setResettingPwd(false);
    }
  };

  const saveTopRatedOrder = async (nextIds: number[]) => {
    setSavingTopRated(true);
    setNotice(null);
    try {
      const res = await fetch('/api/owner/top-rated', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedShopIds: nextIds }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({
          type: 'error',
          text: data.error ?? 'Could not update Top Rated Shops.',
        });
        return;
      }
      setNotice({
        type: 'success',
        text: 'Top Rated Shops carousel order updated!',
      });
      await loadDashboard();
    } finally {
      setSavingTopRated(false);
    }
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPricing(true);
    setNotice(null);
    try {
      const res = await fetch('/api/owner/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthlyPlanPrice: Number(monthlyPriceInput),
          yearlyPlanPrice: Number(yearlyPriceInput),
          defaultCouponPrice: Number(couponPriceDefaultInput),
          referralCommissionPercent: Number(commPercentInput),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({
          type: 'error',
          text: data.error ?? 'Could not update pricing.',
        });
        return;
      }
      setNotice({
        type: 'success',
        text: 'Plan prices & referral commission updated.',
      });
      await loadDashboard();
    } finally {
      setSavingPricing(false);
    }
  };

  const handleToggleContactStatus = async (
    id: number,
    nextStatus: 'NEW' | 'RESOLVED'
  ) => {
    const res = await fetch('/api/owner/contact-status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: nextStatus }),
    });
    if (res.ok) {
      await loadDashboard();
    }
  };

  if (!user || !dashboard) {
    return (
      <OwnerSignInShell>
        <OwnerLoginCard onAuthenticated={handleAuthenticated} />
      </OwnerSignInShell>
    );
  }

  const { metrics, ownedShops } = dashboard;
  const activeShopObj =
    selectedShopId !== 'ALL'
      ? ownedShops.find((s) => s.id === selectedShopId) ?? dashboard.shop
      : null;

  const scannerShop = activeShopObj ?? ownedShops[0] ?? dashboard.shop;
  const scannerPath = scannerShop ? `/pos/${scannerShop.slug}` : '/login';

  const yearlyUsersCount = (adminExtras?.users ?? []).filter(
    (u) => u.activePlan === 'YEARLY'
  ).length;
  const monthlyUsersCount = (adminExtras?.users ?? []).filter(
    (u) => u.activePlan === 'MONTHLY'
  ).length;
  const activePassesCount = yearlyUsersCount + monthlyUsersCount;

  const redeemedProgressPct = Math.min(
    100,
    Math.round((metrics.totalRedeemed / Math.max(1, metrics.totalIssued)) * 100)
  );

  const todayLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const navItems: Array<{
    key: OwnerTab;
    label: string;
    icon: typeof LayoutGrid;
    badge?: number;
  }> = [
    { key: 'OVERVIEW', label: 'Overview', icon: LayoutGrid },
    {
      key: 'RESTAURANTS',
      label: 'Restaurants',
      icon: Store,
      badge: ownedShops.length,
    },
    { key: 'OFFERS', label: 'Offers', icon: Ticket, badge: metrics.totalOffers },
    {
      key: 'STAFF',
      label: 'Cashier logins',
      icon: Smartphone,
      badge: dashboard.staff.length,
    },
    {
      key: 'USERS',
      label: 'Customers',
      icon: Users,
      badge: adminExtras?.users.length,
    },
    { key: 'PAYMENTS', label: 'Payouts & Plans', icon: IndianRupee },
    {
      key: 'LEADS',
      label: 'WhatsApp leads',
      icon: MessageCircle,
      badge:
        (adminExtras?.dailySubscribers.length ?? 0) +
        (adminExtras?.contactMessages.length ?? 0),
    },
    {
      key: 'REDEMPTIONS',
      label: 'Redemptions',
      icon: Receipt,
      badge: metrics.totalRedeemed,
    },
    { key: 'AUDIT', label: 'Counter Log', icon: ShieldAlert },
  ];

  const inputCls =
    'w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none';

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <div className="mx-auto flex max-w-[1440px]">
        {/* LEFT SIDEBAR (Desktop, Page 4) */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[var(--color-border)] bg-[var(--color-surface)] p-4 lg:flex">
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="brand-gradient flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-xs">
                  <Percent className="h-4 w-4 stroke-[2.6]" />
                </span>
                <span className="text-base font-extrabold tracking-tight text-[var(--color-text)]">
                  sliceperk
                </span>
              </Link>
              <Link
                href="/"
                title="Back to public site"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-brand)] hover:text-[var(--color-text)]"
              >
                <Home className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <nav aria-label="Owner console navigation" className="space-y-1">
              {navItems.map((item) => {
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveTab(item.key)}
                    className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-xs font-bold transition ${
                      active
                        ? 'bg-[var(--color-surface-muted)] text-[var(--color-text)] shadow-xs'
                        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]/60 hover:text-[var(--color-text)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <item.icon
                        className={`h-4 w-4 ${
                          active
                            ? 'text-[var(--color-brand)]'
                            : 'text-[var(--color-text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && (
                      <span className="rounded-full bg-[var(--color-bg)] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[var(--color-text-muted)]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Sidebar Cashier Scanner Card (Page 4) */}
          <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5">
            <div>
              <p className="text-xs font-bold text-[var(--color-text)]">
                Scanner link for cashiers
              </p>
              <p className="font-mono-code mt-1 truncate text-[11px] text-[var(--color-text-muted)]">
                {scannerPath}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void copyRelativeLink('sidebar-pos', scannerPath)}
              className="brand-gradient inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
            >
              {copiedKey === 'sidebar-pos' ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied link</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy link</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}
        <div className="min-w-0 flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Executive Header (Page 4) */}
          <header className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-center">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                  {todayLabel}
                  {activeShopObj ? ` · ${activeShopObj.name}` : ''}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
                    Evening, {user.name.split(' ')[0]}
                  </h1>

                  {ownedShops.length > 1 && (
                    <select
                      aria-label="Filter dashboard by business"
                      value={
                        selectedShopId === 'ALL' ? 'ALL' : String(selectedShopId)
                      }
                      onChange={(e) => void handleSelectShopFilter(e.target.value)}
                      className="cursor-pointer rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--color-text)] focus:border-[var(--color-brand)] focus:outline-none"
                    >
                      <option value="ALL">
                        All Restaurants ({ownedShops.length})
                      </option>
                      {ownedShops.map((s) => (
                        <option key={s.id} value={String(s.id)}>
                          {s.name} ({s.shop_code})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label="Toggle admin menu"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] lg:hidden"
              >
                {mobileNavOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ThemeToggleButton size="sm" />
              <button
                type="button"
                onClick={() => setShopModalOpen(true)}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-bold text-[var(--color-text)] transition hover:border-[var(--color-brand)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restaurant</span>
              </button>
              <button
                type="button"
                onClick={() => openOfferModalForShop()}
                className="brand-gradient inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-bold text-white shadow-[var(--shadow-glow)] transition hover:brightness-105"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New offer</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target =
                    selectedShopId !== 'ALL'
                      ? selectedShopId
                      : ownedShops[0]?.id;
                  if (target) setStaffShopId(String(target));
                  setStaffModalOpen(true);
                }}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)]"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Add Cashier</span>
              </button>
              <a
                href={`/api/owner/export?shopId=${selectedShopId === 'ALL' ? 'ALL' : String(selectedShopId)}`}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">CSV</span>
              </a>
              <button
                type="button"
                onClick={() => setLivePolling((prev) => !prev)}
                aria-pressed={livePolling}
                title="Auto-refresh counter redemptions every 15s"
                className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-extrabold transition ${
                  livePolling
                    ? 'border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    livePolling ? 'animate-pulse bg-[var(--color-savings)]' : 'bg-[var(--color-text-muted)]'
                  }`}
                />
                <span>{livePolling ? 'LIVE 15s' : 'PAUSED'}</span>
              </button>
              <button
                type="button"
                onClick={() => void loadDashboard()}
                disabled={refreshing}
                aria-label="Refresh dashboard"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-brand)]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-expired)] hover:text-[var(--color-expired)]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </header>

          {/* Mobile Horizontal Nav Bar */}
          <div
            className={`${
              mobileNavOpen ? 'grid grid-cols-2 gap-2' : 'no-scrollbar flex gap-1.5 overflow-x-auto pb-1'
            } lg:hidden`}
          >
            {navItems.map((item) => {
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.key);
                    setMobileNavOpen(false);
                  }}
                  className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition ${
                    active
                      ? 'brand-gradient border-transparent text-white'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]'
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {notice && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xs ${
                notice.type === 'success'
                  ? 'border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                  : 'border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] text-[var(--color-expired)]'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{notice.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notice"
                className="cursor-pointer p-1 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* OVERVIEW TAB (Page 4 Command Center) */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              {/* Top 3 Bento Metric Cards */}
              <div className="grid gap-4 lg:grid-cols-12">
                {/* Wide Revenue Card with Ember Glow + Sparkline */}
                <div className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6 lg:col-span-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-10 h-44 w-44 rounded-full bg-gradient-to-br from-[#FF8A2B]/30 to-[#FF3D68]/20 blur-2xl"
                  />
                  <div className="relative flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
                      Revenue this month
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-savings-bg)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--color-savings)] tabular-nums">
                      ▲ {metrics.redemptionRatePercent}%
                    </span>
                  </div>
                  <div className="relative mt-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-3xl font-extrabold tracking-tight text-[var(--color-text)] tabular-nums sm:text-4xl">
                        ₹{metrics.totalFinalRevenue.toLocaleString('en-IN')}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)] tabular-nums">
                        ₹{metrics.totalDiscountGiven.toLocaleString('en-IN')} customer savings · {metrics.blockedAttemptsCount} blocked scans
                      </p>
                    </div>
                    <svg
                      aria-hidden="true"
                      className="h-10 w-24 shrink-0"
                      viewBox="0 0 96 40"
                      fill="none"
                    >
                      <defs>
                        <linearGradient id="sparkGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#FF8A2B" />
                          <stop offset="100%" stopColor="#FF3D68" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M2 34 L18 28 L34 31 L52 19 L68 22 L94 6"
                        stroke="url(#sparkGrad)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>

                {/* Coupons Redeemed Card */}
                <div className="flex flex-col justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6 lg:col-span-3">
                  <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
                    Coupons redeemed
                  </p>
                  <div className="mt-4">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        data-testid="owner-total-redeemed"
                        className="text-3xl font-extrabold text-[var(--color-text)] tabular-nums"
                      >
                        {metrics.totalRedeemed}
                      </span>
                      <span className="text-xs font-semibold text-[var(--color-text-muted)] tabular-nums">
                        / {metrics.totalIssued} sold
                      </span>
                    </div>
                    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                      <div
                        className="brand-gradient h-full rounded-full transition-all"
                        style={{ width: `${redeemedProgressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Active Passes Card */}
                <div className="flex flex-col justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6 lg:col-span-3">
                  <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
                    Active passes
                  </p>
                  <div className="mt-4">
                    <p className="text-3xl font-extrabold text-[var(--color-text)] tabular-nums">
                      {activePassesCount}
                    </p>
                    <p className="mt-2 text-xs text-[var(--color-text-muted)] tabular-nums">
                      {yearlyUsersCount} yearly · {monthlyUsersCount} monthly
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom 2-Column Bento: Restaurants Table + Live at the Counters */}
              <div className="grid gap-5 lg:grid-cols-12">
                {/* Restaurants Table Card */}
                <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6 lg:col-span-7">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-[var(--color-text)]">
                      Restaurants
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('RESTAURANTS')}
                      className="cursor-pointer text-xs font-bold text-[var(--color-brand)] hover:underline"
                    >
                      Manage all
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[460px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-[var(--color-border)] text-[11px] font-semibold text-[var(--color-text-muted)]">
                          <th className="pb-2.5 pr-3">Restaurant</th>
                          <th className="pb-2.5 pr-3">Live offer</th>
                          <th className="pb-2.5 pr-3 text-right">Sold</th>
                          <th className="pb-2.5 pr-3 text-right">Redeemed</th>
                          <th className="pb-2.5 text-right">Bill value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--color-border)]">
                        {ownedShops.slice(0, 6).map((outlet, idx) => {
                          const shopOffer = dashboard.offers.find(
                            (o) => o.shop_id === outlet.id && o.status === 'ACTIVE'
                          );
                          const grad =
                            SHOP_BADGE_GRADIENTS[
                              idx % SHOP_BADGE_GRADIENTS.length
                            ];
                          return (
                            <tr
                              key={outlet.id}
                              onClick={() => {
                                void handleSelectShopFilter(String(outlet.id));
                                setActiveTab('RESTAURANTS');
                              }}
                              className="cursor-pointer transition hover:bg-[var(--color-surface-muted)]/50"
                            >
                              <td className="py-3 pr-3">
                                <div className="flex items-center gap-3">
                                  {outlet.image_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={outlet.image_url}
                                      alt={outlet.name}
                                      className="h-8 w-8 shrink-0 rounded-lg object-cover"
                                    />
                                  ) : (
                                    <span
                                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${grad} text-[11px] font-extrabold text-white`}
                                    >
                                      {outlet.name.slice(0, 2).toUpperCase()}
                                    </span>
                                  )}
                                  <span className="truncate font-bold text-[var(--color-text)]">
                                    {outlet.name}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 pr-3 text-[var(--color-text-secondary)]">
                                {shopOffer
                                  ? shopOffer.discount_type === 'PERCENT'
                                    ? `${shopOffer.discount_value}% off`
                                    : `₹${shopOffer.discount_value} off`
                                  : 'No offer yet'}
                              </td>
                              <td className="py-3 pr-3 text-right tabular-nums text-[var(--color-text-secondary)]">
                                {outlet.total_issued || '—'}
                              </td>
                              <td className="py-3 pr-3 text-right tabular-nums text-[var(--color-text-secondary)]">
                                {outlet.total_redeemed || '—'}
                              </td>
                              <td className="py-3 text-right font-bold tabular-nums text-[var(--color-text)]">
                                {outlet.total_final_revenue > 0
                                  ? `₹${outlet.total_final_revenue.toLocaleString('en-IN')}`
                                  : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Live at the counters Card */}
                <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6 lg:col-span-5">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-[var(--color-text)]">
                      Live at the counters
                    </h2>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--color-savings)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-savings)]" />
                      LIVE
                    </span>
                  </div>

                  {dashboard.recentRedemptions.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[var(--color-border)] p-6 text-center text-xs text-[var(--color-text-muted)]">
                      Counter redemptions will appear here in real time.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dashboard.recentRedemptions.slice(0, 6).map((item) => {
                        const initials = item.shopName
                          .split(' ')
                          .map((w) => w[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase();
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-xl px-2 py-1.5 transition hover:bg-[var(--color-surface-muted)]/50"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface-muted)] text-[11px] font-extrabold text-[var(--color-text-secondary)]">
                                {initials}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[var(--color-text)]">
                                  {item.shopName}
                                </p>
                                <p className="truncate text-[11px] text-[var(--color-text-muted)] tabular-nums">
                                  {formatShortDate(item.redeemedAt)} · bill ₹
                                  {item.originalBill}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 text-xs font-extrabold text-[var(--color-savings)] tabular-nums">
                              −₹{item.discountAmount}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* RESTAURANTS TAB */}
          {activeTab === 'RESTAURANTS' && (
            <div className="space-y-6">
              {/* Top Rated Shops Carousel Manager */}
              <section className="rounded-[24px] border border-[var(--color-brand-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
                <div className="flex flex-col justify-between gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--color-brand)]">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Top Rated Shops Showcase (Home Page)</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                      Edit who appears in the featured bento &amp; carousel,
                      reorder, or add from your existing restaurants.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Select shop to add to top rated"
                      value={addTopShopId}
                      onChange={(e) => setAddTopShopId(e.target.value)}
                      className="h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 text-xs font-semibold text-[var(--color-text)] focus:border-[var(--color-brand)] focus:outline-none"
                    >
                      <option value="">Select existing shop...</option>
                      {(adminExtras?.allShopsList ?? [])
                        .filter(
                          (s) =>
                            !(adminExtras?.topRatedShops ?? []).some(
                              (t) => t.id === s.id
                            )
                        )
                        .map((s) => (
                          <option key={s.id} value={String(s.id)}>
                            {s.name} ({s.category})
                          </option>
                        ))}
                    </select>
                    <button
                      type="button"
                      disabled={!addTopShopId || savingTopRated}
                      onClick={() => {
                        const id = Number(addTopShopId);
                        if (!id) return;
                        const currentIds = (
                          adminExtras?.topRatedShops ?? []
                        ).map((s) => s.id);
                        setAddTopShopId('');
                        void saveTopRatedOrder([...currentIds, id]);
                      }}
                      className="brand-gradient inline-flex h-10 cursor-pointer items-center gap-1 rounded-full px-4 text-xs font-bold text-white disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add to Top</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {(adminExtras?.topRatedShops ?? []).length === 0 ? (
                    <p className="text-xs text-[var(--color-text-muted)]">
                      No Top Rated shops selected yet.
                    </p>
                  ) : (
                    (adminExtras?.topRatedShops ?? []).map(
                      (shopItem, idx, arr) => (
                        <div
                          key={shopItem.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-3">
                            <span className="brand-gradient flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white">
                              #{idx + 1}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[var(--color-text)]">
                                {shopItem.name}
                              </p>
                              <p className="text-xs text-[var(--color-text-muted)]">
                                {shopItem.category} · {shopItem.totalOffers}{' '}
                                offers
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={idx === 0 || savingTopRated}
                              aria-label={`Move ${shopItem.name} up`}
                              onClick={() => {
                                const ids = arr.map((s) => s.id);
                                [ids[idx - 1], ids[idx]] = [
                                  ids[idx],
                                  ids[idx - 1],
                                ];
                                void saveTopRatedOrder(ids);
                              }}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] disabled:opacity-40"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={
                                idx === arr.length - 1 || savingTopRated
                              }
                              aria-label={`Move ${shopItem.name} down`}
                              onClick={() => {
                                const ids = arr.map((s) => s.id);
                                [ids[idx], ids[idx + 1]] = [
                                  ids[idx + 1],
                                  ids[idx],
                                ];
                                void saveTopRatedOrder(ids);
                              }}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] disabled:opacity-40"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={savingTopRated}
                              aria-label={`Remove ${shopItem.name} from top rated`}
                              onClick={() => {
                                const ids = arr
                                  .filter((s) => s.id !== shopItem.id)
                                  .map((s) => s.id);
                                void saveTopRatedOrder(ids);
                              }}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] px-2.5 text-xs font-semibold text-[var(--color-expired)] disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      )
                    )
                  )}
                </div>
              </section>

              <section className="grid gap-4 md:grid-cols-2">
                {ownedShops.map((outlet) => (
                  <article
                    key={outlet.id}
                    className="flex flex-col justify-between overflow-hidden rounded-[24px] border border-[var(--color-border)] border-t-4 border-t-[var(--color-brand)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          {outlet.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={outlet.image_url}
                              alt={outlet.name}
                              className="h-12 w-12 shrink-0 rounded-xl border border-[var(--color-border)] object-cover"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-subtle)] text-[var(--color-brand)]"
                            >
                              <Store className="h-5 w-5" />
                            </div>
                          )}
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-brand)]">
                              {outlet.category}
                            </p>
                            <h2 className="mt-0.5 text-base font-extrabold text-[var(--color-text)]">
                              {outlet.name}
                            </h2>
                            <p className="text-xs text-[var(--color-text-muted)]">
                              {outlet.address}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-code shrink-0 rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-brand)]">
                          {outlet.shop_code}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildGoogleMapsDirectionsUrl({
                            name: outlet.name,
                            address: outlet.address,
                            mapsUrl: outlet.maps_url,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-3 py-1 text-[11px] font-bold text-[var(--color-brand)] transition hover:bg-[var(--color-brand)] hover:text-white"
                        >
                          <Navigation className="h-3 w-3" aria-hidden="true" />
                          <span>Get Directions (Google Maps)</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>

                      {(outlet.description || outlet.tagline) && (
                        <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                          {outlet.description || outlet.tagline}
                        </p>
                      )}

                      <div className="grid gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 truncate">
                            <span className="font-bold text-[var(--color-savings)]">
                              POS:{' '}
                            </span>
                            <a
                              href={`/pos/${outlet.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="font-mono-code underline underline-offset-2"
                            >
                              /pos/{outlet.slug}
                            </a>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void copyRelativeLink(
                                `pos-${outlet.id}`,
                                `/pos/${outlet.slug}`
                              )
                            }
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--color-savings-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--color-savings)]"
                          >
                            {copiedKey === `pos-${outlet.id}` ? (
                              <>
                                <Check className="h-3 w-3" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy POS
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 truncate">
                            <span className="font-bold text-[var(--color-brand)]">
                              Page:{' '}
                            </span>
                            <a
                              href={`/offers/${outlet.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="font-mono-code underline underline-offset-2"
                            >
                              /offers/{outlet.slug}
                            </a>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void copyRelativeLink(
                                `offers-${outlet.id}`,
                                `/offers/${outlet.slug}`
                              )
                            }
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--color-brand-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--color-brand)]"
                          >
                            {copiedKey === `offers-${outlet.id}` ? (
                              <>
                                <Check className="h-3 w-3" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy Page
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                      <div className="flex gap-4 text-xs tabular-nums text-[var(--color-text-secondary)]">
                        <span>
                          <strong className="text-[var(--color-text)]">
                            {outlet.total_offers}
                          </strong>{' '}
                          {outlet.total_offers === 1 ? 'offer' : 'offers'}
                        </span>
                        <span>
                          <strong className="text-[var(--color-savings)]">
                            {outlet.total_redeemed}
                          </strong>{' '}
                          used
                        </span>
                        <span>
                          <strong className="text-[var(--color-brand)]">
                            ₹{outlet.total_final_revenue}
                          </strong>{' '}
                          sales
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openOfferModalForShop(outlet.id)}
                          className="brand-gradient inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-bold text-white"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          Offer
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setStaffShopId(String(outlet.id));
                            setStaffModalOpen(true);
                          }}
                          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-brand)]"
                        >
                          <UserPlus className="h-3 w-3" aria-hidden="true" />
                          Cashier
                        </button>
                        <a
                          href={`/pos/${outlet.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] px-3 text-xs font-bold text-[var(--color-savings)]"
                        >
                          <QrCode className="h-3 w-3" aria-hidden="true" />
                          POS
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEditShop(outlet)}
                          aria-label={`Edit ${outlet.name}`}
                          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-brand)]"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          Edit
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            </div>
          )}

          {/* OFFERS TAB */}
          {activeTab === 'OFFERS' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-[var(--color-text)]">
                  Coupon Offers ({metrics.totalOffers})
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void loadDashboard({
                      offersPage: 1,
                      redemptionsPage: 1,
                      q: searchQuery,
                    });
                  }}
                  className="relative w-full sm:w-64"
                >
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter offers or codes..."
                    className="h-10 w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] pl-10 pr-4 text-xs text-[var(--color-text)] focus:border-[var(--color-brand)] focus:outline-none"
                  />
                </form>
              </div>

              <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
                {dashboard.offers.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">
                    No offers created yet. Click &ldquo;New offer&rdquo; to
                    publish one.
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--color-border)]">
                    {dashboard.offers.map((offer) => {
                      const pct = Math.min(
                        100,
                        Math.round(
                          (offer.issued_count / offer.max_coupons) * 100
                        )
                      );
                      return (
                        <div
                          key={offer.id}
                          className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-extrabold text-[var(--color-text)]">
                                {offer.title}
                              </h3>
                              <span className="rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-brand)]">
                                {offer.shop_name}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  offer.status === 'ACTIVE'
                                    ? 'bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                                    : 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
                                }`}
                              >
                                {offer.status}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--color-text-secondary)]">
                              {offer.discount_type === 'PERCENT'
                                ? `${offer.discount_value}% off`
                                : `₹${offer.discount_value} flat off`}
                              {' · '}Pass Price{' '}
                              <strong className="text-[var(--color-text)]">
                                ₹{offer.price ?? 29}
                              </strong>
                              {' · '}Prefix{' '}
                              <span className="font-mono-code font-bold text-[var(--color-text)]">
                                {offer.code_prefix}
                              </span>
                              {' · '}Till {formatShortDate(offer.valid_until)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-5">
                            <div className="w-36 space-y-1">
                              <div className="flex justify-between text-[11px] tabular-nums text-[var(--color-text-muted)]">
                                <span>
                                  {offer.issued_count}/{offer.max_coupons} issued
                                </span>
                                <span className="font-bold text-[var(--color-savings)]">
                                  {offer.redeemed_count} used
                                </span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                                <div
                                  className="brand-gradient h-full rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditOffer(offer)}
                                aria-label={`Edit ${offer.title}`}
                                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-brand)]"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleToggleStatus(
                                    offer.id,
                                    offer.status === 'ACTIVE'
                                      ? 'PAUSED'
                                      : 'ACTIVE'
                                  )
                                }
                                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)]"
                              >
                                {offer.status === 'ACTIVE' ? (
                                  <>
                                    <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                    Pause
                                  </>
                                ) : (
                                  <>
                                    <PlayCircle
                                      className="h-3.5 w-3.5 text-[var(--color-savings)]"
                                      aria-hidden="true"
                                    />
                                    Activate
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {dashboard.offersPagination.totalPages > 1 && (
                  <div className="flex items-center justify-between border-t border-[var(--color-border)] px-5 py-3 text-xs text-[var(--color-text-secondary)]">
                    <span>
                      Page {dashboard.offersPagination.page} of{' '}
                      {dashboard.offersPagination.totalPages}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={dashboard.offersPagination.page <= 1}
                        onClick={() =>
                          void loadDashboard({
                            offersPage: dashboard.offersPagination.page - 1,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1 disabled:opacity-40"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" /> Prev
                      </button>
                      <button
                        type="button"
                        disabled={
                          dashboard.offersPagination.page >=
                          dashboard.offersPagination.totalPages
                        }
                        onClick={() =>
                          void loadDashboard({
                            offersPage: dashboard.offersPagination.page + 1,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1 disabled:opacity-40"
                      >
                        Next <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* CUSTOMERS / USERS TAB */}
          {activeTab === 'USERS' && (
            <section className="space-y-4 rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-[var(--color-text)]">
                    <Users className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                    <span>Registered Customers &amp; Users</span>
                  </h2>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    View customer plans, referral codes, coupons redeemed, total
                    savings, and referral commissions.
                  </p>
                </div>
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, phone, referral..."
                  className="h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-4 text-xs text-[var(--color-text)] focus:border-[var(--color-brand)] focus:outline-none sm:w-64"
                />
              </div>

              <div className="space-y-2.5">
                {(adminExtras?.users ?? [])
                  .filter((u) => {
                    const q = userSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      u.name.toLowerCase().includes(q) ||
                      (u.phone ?? '').toLowerCase().includes(q) ||
                      (u.email ?? '').toLowerCase().includes(q) ||
                      (u.referralCode ?? '').toLowerCase().includes(q)
                    );
                  })
                  .map((u) => (
                    <div
                      key={u.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-[var(--color-text)]">
                            {u.name}
                          </span>
                          <span className="rounded-full bg-[var(--color-surface-muted)] px-2 py-0.5 text-[10px] font-bold text-[var(--color-text-secondary)]">
                            {u.role}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              u.activePlan === 'YEARLY'
                                ? 'bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                                : u.activePlan === 'MONTHLY'
                                  ? 'bg-[var(--color-brand-subtle)] text-[var(--color-brand)]'
                                  : 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
                            }`}
                          >
                            {u.activePlan === 'NONE'
                              ? 'Pay-per-coupon'
                              : `${u.activePlan} Plan`}
                          </span>
                        </div>
                        <p className="font-mono-code text-xs text-[var(--color-text-muted)]">
                          {u.phone ?? 'No phone'}{' '}
                          {u.email ? `· ${u.email}` : ''} · Ref:{' '}
                          <strong className="text-[var(--color-text)]">
                            {u.referralCode ?? '—'}
                          </strong>
                          {u.referredByName
                            ? ` (Referred by ${u.referredByName})`
                            : ''}
                        </p>
                      </div>

                      <div className="grid grid-cols-4 gap-2.5 text-center text-xs tabular-nums">
                        <div className="rounded-xl bg-[var(--color-surface)] px-2.5 py-1.5">
                          <p className="font-extrabold text-[var(--color-text)]">
                            {u.couponsOwned}
                          </p>
                          <p className="text-[10px] text-[var(--color-text-muted)]">
                            Owned
                          </p>
                        </div>
                        <div className="rounded-xl bg-[var(--color-surface)] px-2.5 py-1.5">
                          <p className="font-extrabold text-[var(--color-savings)]">
                            {u.couponsRedeemed}
                          </p>
                          <p className="text-[10px] text-[var(--color-text-muted)]">
                            Used
                          </p>
                        </div>
                        <div className="rounded-xl bg-[var(--color-surface)] px-2.5 py-1.5">
                          <p className="font-extrabold text-[var(--color-brand)]">
                            ₹{u.totalSaved}
                          </p>
                          <p className="text-[10px] text-[var(--color-text-muted)]">
                            Saved
                          </p>
                        </div>
                        <div className="rounded-xl bg-[var(--color-surface)] px-2.5 py-1.5">
                          <p className="font-extrabold text-[var(--color-savings)]">
                            ₹{u.commissionBalance}
                          </p>
                          <p className="text-[10px] text-[var(--color-text-muted)]">
                            Earned
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* PAYOUTS & PLANS TAB */}
          {activeTab === 'PAYMENTS' && (
            <div className="space-y-6">
              <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="flex items-center gap-2 text-base font-extrabold text-[var(--color-text)]">
                      <CreditCard className="h-4 w-4 text-[var(--color-brand)]" />
                      <span>Cashfree Payment Gateway Status</span>
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                      Mode:{' '}
                      <strong className="text-[var(--color-text)]">
                        {adminExtras?.cashfreeStatus.modeLabel ??
                          'Built-in Sandbox Simulator (TEST_MODE)'}
                      </strong>{' '}
                      · Webhook:{' '}
                      <code className="font-mono-code rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-[11px]">
                        /api/payments/cashfree/webhook
                      </code>{' '}
                      ({adminExtras?.cashfreeStatus.webhookConfigured ? 'Signed' : 'Optional secret unset'})
                    </p>
                  </div>
                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                      adminExtras?.cashfreeStatus.configured
                        ? 'bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {adminExtras?.cashfreeStatus.configured
                      ? adminExtras.cashfreeStatus.env === 'production'
                        ? 'Live PG Connected'
                        : 'Cashfree Sandbox Connected'
                      : 'Built-in Simulator Active'}
                  </span>
                </div>
                {!adminExtras?.cashfreeStatus.configured && (
                  <p className="mt-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-xs text-[var(--color-text-secondary)]">
                    Running full end-to-end checkout flow with the built-in Sandbox Simulator. To launch Cashfree&apos;s official v3 PG modal, set{' '}
                    <code className="font-mono-code">CASHFREE_APP_ID</code>,{' '}
                    <code className="font-mono-code">CASHFREE_SECRET_KEY</code>, and{' '}
                    <code className="font-mono-code">CASHFREE_ENV=sandbox</code> in{' '}
                    <code className="font-mono-code">.env.local</code> and restart the server.
                  </p>
                )}
              </section>

              <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
                <h2 className="text-base font-extrabold text-[var(--color-text)]">
                  Coupon &amp; Membership Plan Pricing
                </h2>
                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  Configure Cashfree checkout prices for Single Coupons, Monthly
                  Plan, 1-Year Plan, and Referral Commission %.
                </p>
                <form
                  onSubmit={handleSavePricing}
                  className="mt-4 grid gap-3 sm:grid-cols-5"
                >
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]">
                      Default Coupon (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      required
                      value={couponPriceDefaultInput}
                      onChange={(e) => setCouponPriceDefaultInput(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]">
                      Monthly Plan (₹)
                    </label>
                    <input
                      type="number"
                      min={1}
                      step="1"
                      required
                      value={monthlyPriceInput}
                      onChange={(e) => setMonthlyPriceInput(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]">
                      1-Year Plan (₹)
                    </label>
                    <input
                      type="number"
                      min={1}
                      step="1"
                      required
                      value={yearlyPriceInput}
                      onChange={(e) => setYearlyPriceInput(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]">
                      Referral Comm. (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={80}
                      step="1"
                      required
                      value={commPercentInput}
                      onChange={(e) => setCommPercentInput(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={savingPricing}
                      className="brand-gradient h-11 w-full cursor-pointer rounded-full px-4 text-xs font-bold text-white disabled:opacity-50"
                    >
                      {savingPricing ? 'Saving...' : 'Save Pricing'}
                    </button>
                  </div>
                </form>
              </section>

              <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-[var(--color-text)]">
                    <CreditCard className="h-4 w-4 text-[var(--color-brand)]" />
                    <span>Cashfree Orders ({adminExtras?.orders.length ?? 0})</span>
                  </h2>
                  <div className="mt-3 space-y-2">
                    {(adminExtras?.orders ?? []).length === 0 ? (
                      <p className="text-xs text-[var(--color-text-muted)]">
                        No payment orders yet.
                      </p>
                    ) : (
                      (adminExtras?.orders ?? []).map((o) => (
                        <div
                          key={o.id}
                          className="flex items-center justify-between rounded-xl bg-[var(--color-bg)] px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[var(--color-text)]">
                              {o.userName} · {o.orderType}
                            </p>
                            <p className="font-mono-code text-[11px] text-[var(--color-text-muted)]">
                              {o.orderId} · {o.gatewayMode}
                            </p>
                          </div>
                          <div className="text-right tabular-nums">
                            <p className="font-extrabold text-[var(--color-text)]">
                              ₹{o.amount}
                            </p>
                            <p
                              className={`text-[10px] font-bold ${
                                o.status === 'PAID'
                                  ? 'text-[var(--color-savings)]'
                                  : o.status === 'FAILED'
                                    ? 'text-[var(--color-expired)]'
                                    : 'text-amber-500'
                              }`}
                            >
                              {o.status}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-[var(--color-text)]">
                    <Gift className="h-4 w-4 text-[var(--color-savings)]" />
                    <span>
                      Referral Commissions ({adminExtras?.commissions.length ?? 0})
                    </span>
                  </h2>
                  <div className="mt-3 space-y-2">
                    {(adminExtras?.commissions ?? []).length === 0 ? (
                      <p className="text-xs text-[var(--color-text-muted)]">
                        No 1-year referral commissions yet.
                      </p>
                    ) : (
                      (adminExtras?.commissions ?? []).map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between rounded-xl bg-[var(--color-savings-bg)] px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[var(--color-text)]">
                              {c.referrerName} ← {c.referredName}
                            </p>
                            <p className="text-[11px] text-[var(--color-text-secondary)]">
                              1-Year Plan ₹{c.planAmount} ({c.commissionPercent}%)
                            </p>
                          </div>
                          <span className="font-extrabold text-[var(--color-savings)] tabular-nums">
                            +₹{c.commissionAmount}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* WHATSAPP LEADS & CONTACT INQUIRIES TAB */}
          {activeTab === 'LEADS' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-[var(--color-text)]">
                  <Bell className="h-4 w-4 text-[var(--color-brand)]" />
                  <span>
                    WhatsApp / Daily Deal Phone List (
                    {adminExtras?.dailySubscribers.length ?? 0})
                  </span>
                </h2>
                <div className="mt-3 space-y-1.5">
                  {(adminExtras?.dailySubscribers ?? []).length === 0 ? (
                    <p className="text-xs text-[var(--color-text-muted)]">
                      No phone subscribers yet.
                    </p>
                  ) : (
                    (adminExtras?.dailySubscribers ?? []).map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between rounded-xl bg-[var(--color-bg)] px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-mono-code font-bold text-[var(--color-text)]">
                          {s.phone}
                        </span>
                        <span className="text-[var(--color-text-muted)]">
                          {formatShortDate(s.createdAt)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-[var(--color-text)]">
                  <MessageSquare className="h-4 w-4 text-[var(--color-brand)]" />
                  <span>
                    Contact Inquiries ({adminExtras?.contactMessages.length ?? 0})
                  </span>
                </h2>
                <div className="mt-3 space-y-2">
                  {(adminExtras?.contactMessages ?? []).length === 0 ? (
                    <p className="text-xs text-[var(--color-text-muted)]">
                      No contact messages yet.
                    </p>
                  ) : (
                    (adminExtras?.contactMessages ?? []).map((m) => (
                      <div
                        key={m.id}
                        className="space-y-1.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-[var(--color-text)]">
                            {m.name} · {m.topic}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleToggleContactStatus(
                                m.id,
                                m.status === 'NEW' ? 'RESOLVED' : 'NEW'
                              )
                            }
                            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              m.status === 'RESOLVED'
                                ? 'bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                                : 'bg-[var(--color-brand-subtle)] text-[var(--color-brand)]'
                            }`}
                          >
                            {m.status}
                          </button>
                        </div>
                        <p className="text-[var(--color-text-secondary)]">
                          {m.message}
                        </p>
                        <p className="font-mono-code text-[11px] text-[var(--color-text-muted)]">
                          {m.phone ?? ''} {m.email ? `· ${m.email}` : ''}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          )}

          {/* REDEMPTIONS TAB */}
          {activeTab === 'REDEMPTIONS' && (
            <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
              {dashboard.recentRedemptions.length === 0 ? (
                <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">
                  No coupons redeemed yet.
                </div>
              ) : (
                <div className="divide-y divide-[var(--color-border)]">
                  {dashboard.recentRedemptions.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-code font-bold text-[var(--color-text)]">
                            {item.code}
                          </span>
                          <span className="rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-brand)]">
                            {item.shopName}
                          </span>
                          <span className="text-xs text-[var(--color-text-muted)]">
                            {item.customerName} ({item.customerPhoneMasked})
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                          {item.offerTitle} · Scanned by {item.cashierName}
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-extrabold text-[var(--color-text)]">
                          ₹{item.originalBill} → ₹{item.finalBill}
                        </p>
                        <p className="text-xs font-bold text-[var(--color-savings)]">
                          -₹{item.discountAmount}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {dashboard.redemptionsPagination.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-[var(--color-border)] px-5 py-3 text-xs text-[var(--color-text-secondary)]">
                  <span>
                    Page {dashboard.redemptionsPagination.page} of{' '}
                    {dashboard.redemptionsPagination.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={dashboard.redemptionsPagination.page <= 1}
                      onClick={() =>
                        void loadDashboard({
                          redemptionsPage:
                            dashboard.redemptionsPagination.page - 1,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Prev
                    </button>
                    <button
                      type="button"
                      disabled={
                        dashboard.redemptionsPagination.page >=
                        dashboard.redemptionsPagination.totalPages
                      }
                      onClick={() =>
                        void loadDashboard({
                          redemptionsPage:
                            dashboard.redemptionsPagination.page + 1,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1 disabled:opacity-40"
                    >
                      Next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* AUDIT LOG TAB */}
          {activeTab === 'AUDIT' && (
            <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
              {dashboard.recentAttempts.length === 0 ? (
                <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">
                  No counter scan events recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-[var(--color-border)]">
                  {dashboard.recentAttempts.map((attempt) => {
                    const isOk = attempt.outcome === 'REDEEMED';
                    return (
                      <div
                        key={attempt.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono-code font-bold text-[var(--color-text)]">
                              {attempt.codeEntered || '(empty)'}
                            </span>
                            <span className="font-semibold text-[var(--color-brand)]">
                              · {attempt.shopName}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[var(--color-text-secondary)]">
                            {attempt.reason}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isOk
                              ? 'bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                              : 'bg-[var(--color-expired-bg)] text-[var(--color-expired)]'
                          }`}
                        >
                          {attempt.outcome.replace(/_/g, ' ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* CASHIER LOGINS / STAFF TAB */}
          {activeTab === 'STAFF' && (
            <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
              <div className="divide-y divide-[var(--color-border)]">
                {dashboard.staff.map((member) => (
                  <div
                    key={member.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-sm"
                  >
                    <div>
                      <p className="font-bold text-[var(--color-text)]">
                        {member.name}
                      </p>
                      <p className="font-mono-code text-xs text-[var(--color-text-muted)]">
                        {member.phone} · {member.shopName} ({member.shopCode})
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-3 py-0.5 text-xs font-bold text-[var(--color-brand)]">
                        {member.role}
                      </span>
                      {member.role === 'CASHIER' && (
                        <button
                          type="button"
                          onClick={() => {
                            setResetPwdStaffId(member.id);
                            setResetPwdValue('');
                          }}
                          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-brand)]"
                        >
                          <KeyRound
                            className="h-3 w-3 text-[var(--color-brand)]"
                            aria-hidden="true"
                          />
                          Set Password
                        </button>
                      )}
                      {member.role === 'CASHIER' &&
                        (confirmRevokeId === member.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={revokingId === member.id}
                              onClick={() => void handleRevokeStaff(member.id)}
                              className="min-h-[34px] cursor-pointer rounded-full bg-[var(--color-expired)] px-3 text-xs font-bold text-white disabled:opacity-50"
                            >
                              {revokingId === member.id
                                ? 'Revoking...'
                                : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRevokeId(null)}
                              className="min-h-[34px] cursor-pointer rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text-secondary)]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRevokeId(member.id)}
                            aria-label={`Revoke ${member.name}`}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] px-3 text-xs font-bold text-[var(--color-expired)]"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            Revoke
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* NEW BUSINESS MODAL */}
      {shopModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create new business"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--color-text)]">
                Add Restaurant / Business
              </h2>
              <button
                type="button"
                onClick={() => setShopModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateShop} className="space-y-4">
              <div>
                <label
                  htmlFor="shop-name"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Business / Restaurant Name
                </label>
                <input
                  id="shop-name"
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="The Spice Courtyard"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="shop-category"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Category
                  </label>
                  <input
                    id="shop-category"
                    type="text"
                    required
                    value={shopCategory}
                    onChange={(e) => setShopCategory(e.target.value)}
                    placeholder="Food & Dining, Salon & Beauty, Property Dealers..."
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="shop-code"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Outlet Code (optional)
                  </label>
                  <input
                    id="shop-code"
                    type="text"
                    value={shopCodeInput}
                    onChange={(e) =>
                      setShopCodeInput(e.target.value.toUpperCase())
                    }
                    placeholder="SPICE-01"
                    className={`${inputCls} font-mono-code`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="shop-address"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Location / Address
                </label>
                <input
                  id="shop-address"
                  type="text"
                  required
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  placeholder="Sector 6, Main Market, Bahadurgarh"
                  className={inputCls}
                />
              </div>

              <div>
                <label
                  htmlFor="shop-maps-url"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Google Maps Link (optional — auto-generated if empty)
                </label>
                <input
                  id="shop-maps-url"
                  type="url"
                  value={shopMapsUrl}
                  onChange={(e) => setShopMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/..."
                  className={inputCls}
                />
              </div>

              <div>
                <label
                  htmlFor="shop-tagline"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Short Tagline (optional)
                </label>
                <input
                  id="shop-tagline"
                  type="text"
                  value={shopTagline}
                  onChange={(e) => setShopTagline(e.target.value)}
                  placeholder="North Indian dining & wood-fired specials"
                  className={inputCls}
                />
              </div>

              <div>
                <label
                  htmlFor="shop-description"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Shop Description
                </label>
                <textarea
                  id="shop-description"
                  rows={2}
                  value={shopDescription}
                  onChange={(e) => setShopDescription(e.target.value)}
                  placeholder="Shown on this business's dedicated verification & customer offer pages."
                  className={inputCls}
                />
              </div>

              <div>
                <label
                  htmlFor="shop-image-upload"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Business Photo / Logo (optional)
                </label>
                <div className="flex items-center gap-3">
                  {shopImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={shopImageUrl}
                      alt="Uploaded business preview"
                      className="h-12 w-12 rounded-xl border border-[var(--color-border)] object-cover"
                    />
                  )}
                  <label
                    htmlFor="shop-image-upload"
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-4 text-xs font-bold text-[var(--color-brand)]"
                  >
                    <ImageUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {uploadingShopImage
                      ? 'Uploading...'
                      : shopImageUrl
                        ? 'Replace Image'
                        : 'Upload Image'}
                  </label>
                  <input
                    id="shop-image-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={uploadingShopImage}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void uploadShopImageFile(
                          f,
                          setUploadingShopImage,
                          setShopImageUrl
                        );
                      }
                    }}
                    className="hidden"
                  />
                  {shopImageUrl && (
                    <button
                      type="button"
                      onClick={() => setShopImageUrl(null)}
                      className="cursor-pointer text-xs text-[var(--color-text-muted)] hover:text-[var(--color-expired)]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingShop || uploadingShopImage}
                className="brand-gradient inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full px-4 text-sm font-bold text-white disabled:opacity-50"
              >
                {creatingShop ? 'Creating Business...' : 'Create Business'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE OFFER MODAL */}
      {offerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create new offer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--color-text)]">
                New Coupon Offer
              </h2>
              <button
                type="button"
                onClick={() => setOfferModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateOffer} className="space-y-4">
              <div>
                <label
                  htmlFor="offer-shop-select"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Valid Only At Business
                </label>
                <select
                  id="offer-shop-select"
                  required
                  value={offerShopId}
                  onChange={(e) => setOfferShopId(e.target.value)}
                  className={inputCls}
                >
                  {ownedShops.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.name} ({s.shop_code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-title"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Offer Title
                </label>
                <input
                  id="offer-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="₹200 Off Dinner Bills ₹1,200+"
                  className={inputCls}
                />
              </div>

              <div>
                <label
                  htmlFor="offer-desc"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Terms &amp; Description
                </label>
                <textarea
                  id="offer-desc"
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Redeemable only at this restaurant counter."
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-type"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Type
                  </label>
                  <select
                    id="offer-type"
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(
                        e.target.value === 'FLAT' ? 'FLAT' : 'PERCENT'
                      )
                    }
                    className={inputCls}
                  >
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="offer-value"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Value
                  </label>
                  <input
                    id="offer-value"
                    type="number"
                    min={1}
                    max={discountType === 'PERCENT' ? 95 : 10000}
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-max"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Max Coupons
                  </label>
                  <input
                    id="offer-max"
                    type="number"
                    min={1}
                    max={100000}
                    required
                    value={maxCoupons}
                    onChange={(e) => setMaxCoupons(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="offer-until"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Valid Until
                  </label>
                  <input
                    id="offer-until"
                    type="date"
                    required
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="offer-price"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Coupon Price (₹)
                  </label>
                  <input
                    id="offer-price"
                    type="number"
                    min={0}
                    max={10000}
                    value={offerPriceInput}
                    onChange={(e) => setOfferPriceInput(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="offer-min-bill"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Min Bill (₹)
                  </label>
                  <input
                    id="offer-min-bill"
                    type="number"
                    min={0}
                    value={minBill}
                    onChange={(e) => setMinBill(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="offer-prefix"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Code Prefix
                  </label>
                  <input
                    id="offer-prefix"
                    type="text"
                    maxLength={4}
                    required
                    value={codePrefix}
                    onChange={(e) => setCodePrefix(e.target.value.toUpperCase())}
                    className={`${inputCls} font-mono-code`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingOffer}
                className="brand-gradient inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full px-4 text-sm font-bold text-white disabled:opacity-50"
              >
                {creatingOffer ? 'Publishing...' : 'Publish Offer'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD CASHIER MODAL */}
      {staffModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add cashier staff"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--color-text)]">
                Add Counter Cashier
              </h2>
              <button
                type="button"
                onClick={() => setStaffModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="space-y-4">
              <div>
                <label
                  htmlFor="staff-shop-select"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Assigned Business
                </label>
                <select
                  id="staff-shop-select"
                  required
                  value={staffShopId}
                  onChange={(e) => setStaffShopId(e.target.value)}
                  className={inputCls}
                >
                  {ownedShops.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.name} ({s.shop_code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="staff-name"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Cashier Name
                </label>
                <input
                  id="staff-name"
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Vikram"
                  className={inputCls}
                />
              </div>

              <div>
                <label
                  htmlFor="staff-phone"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Email or Mobile Number
                </label>
                <input
                  id="staff-phone"
                  type="text"
                  required
                  value={staffPhone}
                  onChange={(e) => setStaffPhone(e.target.value)}
                  placeholder="cashier@shop.com or +91 98765 00001"
                  className={inputCls}
                />
              </div>

              <div>
                <label
                  htmlFor="staff-password"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Counter Password (min 8 characters)
                </label>
                <input
                  id="staff-password"
                  type="password"
                  required
                  minLength={8}
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  placeholder="Create a counter password"
                  className={inputCls}
                />
              </div>

              <button
                type="submit"
                disabled={addingStaff}
                className="brand-gradient inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full px-4 text-sm font-bold text-white disabled:opacity-50"
              >
                {addingStaff ? 'Adding...' : 'Authorize Cashier'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT BUSINESS MODAL */}
      {editingShop && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit business"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--color-text)]">
                Edit {editingShop.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingShop(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveEditShop} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-shop-name"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Business / Shop Name
                </label>
                <input
                  id="edit-shop-name"
                  type="text"
                  required
                  value={editShopName}
                  onChange={(e) => setEditShopName(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-category"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Category
                </label>
                <input
                  id="edit-shop-category"
                  type="text"
                  required
                  value={editShopCategory}
                  onChange={(e) => setEditShopCategory(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-address"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Address
                </label>
                <input
                  id="edit-shop-address"
                  type="text"
                  required
                  value={editShopAddress}
                  onChange={(e) => setEditShopAddress(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-maps-url"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Google Maps Link
                </label>
                <input
                  id="edit-shop-maps-url"
                  type="url"
                  value={editShopMapsUrl}
                  onChange={(e) => setEditShopMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/..."
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-tagline"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Tagline
                </label>
                <input
                  id="edit-shop-tagline"
                  type="text"
                  value={editShopTagline}
                  onChange={(e) => setEditShopTagline(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-description"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Shop Description
                </label>
                <textarea
                  id="edit-shop-description"
                  rows={2}
                  value={editShopDescription}
                  onChange={(e) => setEditShopDescription(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-image"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Business Photo / Logo
                </label>
                <div className="flex items-center gap-3">
                  {editShopImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={editShopImageUrl}
                      alt="Shop photo"
                      className="h-12 w-12 rounded-xl border border-[var(--color-border)] object-cover"
                    />
                  )}
                  <label
                    htmlFor="edit-shop-image"
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-4 text-xs font-bold text-[var(--color-brand)]"
                  >
                    <ImageUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {uploadingEditImage
                      ? 'Uploading...'
                      : editShopImageUrl
                        ? 'Replace Image'
                        : 'Upload Image'}
                  </label>
                  <input
                    id="edit-shop-image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={uploadingEditImage}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void uploadShopImageFile(
                          f,
                          setUploadingEditImage,
                          setEditShopImageUrl
                        );
                      }
                    }}
                    className="hidden"
                  />
                  {editShopImageUrl && (
                    <button
                      type="button"
                      onClick={() => setEditShopImageUrl(null)}
                      className="cursor-pointer text-xs text-[var(--color-text-muted)] hover:text-[var(--color-expired)]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <button
                type="submit"
                disabled={savingShop || uploadingEditImage}
                className="brand-gradient inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full px-4 text-sm font-bold text-white disabled:opacity-50"
              >
                {savingShop ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* RESET CASHIER PASSWORD MODAL */}
      {resetPwdStaffId !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Set cashier password"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[var(--color-text)]">
                Set Counter Password
              </h2>
              <button
                type="button"
                onClick={() => setResetPwdStaffId(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleResetStaffPassword} className="space-y-4">
              <div>
                <label
                  htmlFor="reset-staff-pwd"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  New Password (min 8 characters)
                </label>
                <input
                  id="reset-staff-pwd"
                  type="password"
                  required
                  minLength={8}
                  value={resetPwdValue}
                  onChange={(e) => setResetPwdValue(e.target.value)}
                  placeholder="Enter new password"
                  className={inputCls}
                />
              </div>
              <button
                type="submit"
                disabled={resettingPwd}
                className="brand-gradient inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-full px-4 text-sm font-bold text-white disabled:opacity-50"
              >
                {resettingPwd ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT OFFER MODAL */}
      {editingOffer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit offer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--color-text)]">
                Edit Offer ({editingOffer.shop_name})
              </h2>
              <button
                type="button"
                onClick={() => setEditingOffer(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveEditOffer} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-offer-title"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Offer Title
                </label>
                <input
                  id="edit-offer-title"
                  type="text"
                  required
                  value={editOfferTitle}
                  onChange={(e) => setEditOfferTitle(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-offer-desc"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Description
                </label>
                <textarea
                  id="edit-offer-desc"
                  rows={2}
                  required
                  value={editOfferDesc}
                  onChange={(e) => setEditOfferDesc(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label
                    htmlFor="edit-offer-price"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Price (₹)
                  </label>
                  <input
                    id="edit-offer-price"
                    type="number"
                    min={0}
                    max={10000}
                    value={editOfferPrice}
                    onChange={(e) => setEditOfferPrice(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-offer-min"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Min Bill (₹)
                  </label>
                  <input
                    id="edit-offer-min"
                    type="number"
                    min={0}
                    value={editOfferMinBill}
                    onChange={(e) => setEditOfferMinBill(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-offer-max"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Max Coupons
                  </label>
                  <input
                    id="edit-offer-max"
                    type="number"
                    min={Math.max(1, editingOffer.issued_count)}
                    max={100000}
                    required
                    value={editOfferMaxCoupons}
                    onChange={(e) => setEditOfferMaxCoupons(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-offer-until"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Valid Until
                  </label>
                  <input
                    id="edit-offer-until"
                    type="date"
                    required
                    value={editOfferValidUntil}
                    onChange={(e) => setEditOfferValidUntil(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingOffer}
                className="brand-gradient inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full px-4 text-sm font-bold text-white disabled:opacity-50"
              >
                {savingOffer ? 'Saving...' : 'Save Offer'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
