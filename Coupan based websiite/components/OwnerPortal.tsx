'use client';

import { useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ImageUp,
  IndianRupee,
  KeyRound,
  LogOut,
  PauseCircle,
  Pencil,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Store,
  Ticket,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  AuthShopSummary,
  AuthUserSummary,
} from '@/components/OtpLoginCard';
import { OwnerLoginCard } from '@/components/OwnerLoginCard';
import { OwnerSignInShell } from '@/components/OwnerSignInShell';
import { formatShortDate } from '@/lib/coupon-utils';
import type {
  OwnerDashboardData,
  OwnerOfferView,
} from '@/lib/coupon-service';
import type { ShopRow } from '@/lib/db';

interface OwnerPortalProps {
  initialUser: AuthUserSummary | null;
  initialShop: AuthShopSummary | null;
  initialDashboard: OwnerDashboardData | null;
}

export function OwnerPortal({
  initialUser,
  initialShop,
  initialDashboard,
}: OwnerPortalProps) {
  const [user, setUser] = useState<AuthUserSummary | null>(initialUser);
  const [, setShop] = useState<AuthShopSummary | null>(initialShop);
  const [dashboard, setDashboard] = useState<OwnerDashboardData | null>(
    initialDashboard
  );
  const [selectedShopId, setSelectedShopId] = useState<number | 'ALL'>(
    initialDashboard?.selectedShopId ?? 'ALL'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'RESTAURANTS' | 'OFFERS' | 'REDEMPTIONS' | 'AUDIT' | 'STAFF'
  >('OFFERS');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [shopModalOpen, setShopModalOpen] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [staffModalOpen, setStaffModalOpen] = useState(false);

  // Edit Restaurant state
  const [editingShop, setEditingShop] = useState<ShopRow | null>(null);
  const [editShopName, setEditShopName] = useState('');
  const [editShopCategory, setEditShopCategory] = useState('');
  const [editShopAddress, setEditShopAddress] = useState('');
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
  const [shopCategory, setShopCategory] = useState('Salon & Wellness');
  const [shopAddress, setShopAddress] = useState('');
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
        const data = (await res.json()) as OwnerDashboardData;
        setDashboard(data);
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
        text: `Business "${data.shop.name}" created. Private Customer & Counter links are ready above.`,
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

  return (
    <div className="stagger-in mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6 sm:py-10">
      {/* Executive Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#EFE2D6] pb-6 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
            <span className="font-semibold text-[#9A3412]">{user.name}</span>
            <span>·</span>
            <span className="tabular-nums">
              {ownedShops.length}{' '}
              {ownedShops.length === 1 ? 'Business' : 'Businesses'}
            </span>
            {activeShopObj && (
              <>
                <span>·</span>
                <span className="rounded bg-[#FFF4EB] px-1.5 py-0.5 font-mono font-semibold text-[#9A3412]">
                  {activeShopObj.shop_code}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-[#1C1917] sm:text-3xl">
              {activeShopObj
                ? activeShopObj.name
                : `All Businesses (${ownedShops.length})`}
            </h1>

            {ownedShops.length > 1 && (
              <select
                aria-label="Filter dashboard by business"
                value={selectedShopId === 'ALL' ? 'ALL' : String(selectedShopId)}
                onChange={(e) => handleSelectShopFilter(e.target.value)}
                className="cursor-pointer rounded-full border border-[#EFE2D6] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] shadow-xs focus:border-[#C2410C] focus:outline-none"
              >
                <option value="ALL">
                  All Businesses ({ownedShops.length})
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openOfferModalForShop()}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#C2410C] px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-[#9A3412]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Offer
          </button>
          <button
            type="button"
            onClick={() => setShopModalOpen(true)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF4EB] px-4 text-xs font-semibold text-[#9A3412] transition hover:bg-[#FED7AA]"
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            New Business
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
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EFE2D6] bg-white px-4 text-xs font-semibold text-[#1C1917] shadow-xs transition hover:border-[#C2410C]/40 hover:text-[#9A3412]"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Cashier
          </button>
          <a
            href={`/api/owner/export?shopId=${selectedShopId === 'ALL' ? 'ALL' : String(selectedShopId)}`}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EFE2D6] bg-white px-3.5 text-xs font-medium text-[#57534E] shadow-xs transition hover:border-[#C2410C]/40 hover:text-[#9A3412]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => loadDashboard()}
            disabled={refreshing}
            aria-label="Refresh dashboard"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#EFE2D6] bg-white text-[#57534E] shadow-xs hover:border-[#C2410C]/40 hover:text-[#9A3412]"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EFE2D6] bg-white px-3.5 text-xs font-medium text-[#57534E] shadow-xs hover:border-[#C2410C]/40 hover:text-[#9A3412]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-xs ${
            notice.type === 'success'
              ? 'border-[#15803D]/25 bg-[#F0FDF4] text-[#14532D]'
              : 'border-[#BE123C]/25 bg-[#FFF1F2] text-[#9F1239]'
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

      {/* Top Dedicated Business Links Strip (always visible at top) */}
      <section
        aria-label="Dedicated business links"
        className="rounded-2xl border border-[#FDBA74] bg-gradient-to-r from-[#FFF4EB] via-[#FFFBF5] to-white p-4 shadow-xs sm:p-5"
      >
        {activeShopObj ? (
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3">
              {activeShopObj.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeShopObj.image_url}
                  alt={activeShopObj.name}
                  className="h-10 w-10 shrink-0 rounded-xl border border-[#EFE2D6] object-cover shadow-xs"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FED7AA] bg-white text-[#C2410C]"
                >
                  <Store className="h-4 w-4" />
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-[#1C1917]">
                  {activeShopObj.name} — Dedicated Portals
                </p>
                <p className="text-xs text-[#78716C]">
                  Share these white-labeled links (shows only {activeShopObj.name}).
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1.5 text-xs">
                <span className="font-semibold text-[#15803D]">POS Verifier:</span>
                <a
                  href={`/pos/${activeShopObj.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-semibold text-[#14532D] underline underline-offset-2"
                >
                  /pos/{activeShopObj.slug}
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    copyRelativeLink(
                      `top-pos-${activeShopObj.id}`,
                      `/pos/${activeShopObj.slug}`
                    )
                  }
                  className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#BBF7D0] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
                >
                  {copiedKey === `top-pos-${activeShopObj.id}` ? (
                    <>
                      <Check className="h-3 w-3 text-[#15803D]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-[#FED7AA] bg-[#FFF4EB] px-3 py-1.5 text-xs">
                <span className="font-semibold text-[#9A3412]">Customer Page:</span>
                <a
                  href={`/offers/${activeShopObj.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-semibold text-[#9A3412] underline underline-offset-2"
                >
                  /offers/{activeShopObj.slug}
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    copyRelativeLink(
                      `top-offers-${activeShopObj.id}`,
                      `/offers/${activeShopObj.slug}`
                    )
                  }
                  className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#FED7AA] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#9A3412] hover:bg-[#FFEDD5]"
                >
                  {copiedKey === `top-offers-${activeShopObj.id}` ? (
                    <>
                      <Check className="h-3 w-3 text-[#15803D]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#9A3412]">
                Dedicated Business Links · 3-Step Setup
              </p>
              <p className="text-xs text-[#78716C]">
                1) Add Business &rarr; 2) Add Offer &amp; Cashier &rarr; 3) Click any shop pill to copy its private POS &amp; Customer links:
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ownedShops.map((outlet) => (
                <button
                  key={outlet.id}
                  type="button"
                  onClick={() => void handleSelectShopFilter(String(outlet.id))}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#FED7AA] bg-white px-3 text-xs font-semibold text-[#1C1917] shadow-xs transition hover:border-[#C2410C] hover:bg-[#FFF4EB] hover:text-[#9A3412]"
                >
                  <span>{outlet.name}</span>
                  <span className="font-mono text-[11px] text-[#9A3412]/80">
                    /pos/{outlet.slug}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* O(1) Warm KPI Strip */}
      <section
        aria-label="Key metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-2xl border border-[#EFE2D6] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#78716C]">Coupons Redeemed</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p
            data-testid="owner-total-redeemed"
            className="mt-2 text-3xl font-bold tabular-nums text-[#1C1917]"
          >
            {metrics.totalRedeemed}
          </p>
          <p className="mt-1 text-xs font-medium tabular-nums text-[#15803D]">
            {metrics.redemptionRatePercent}% conversion from collected
          </p>
        </div>

        <div className="rounded-2xl border border-[#EFE2D6] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#78716C]">Collected Online</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#1C1917]">
            {metrics.totalIssued}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#57534E]">
            {metrics.totalRemaining} of {metrics.totalMaxCoupons} remaining
          </p>
        </div>

        <div className="rounded-2xl border border-[#EFE2D6] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#78716C]">Net Counter Sales</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFEDD5] text-[#C2410C]">
              <IndianRupee className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#1C1917]">
            ₹{metrics.totalFinalRevenue}
          </p>
          <p className="mt-1 text-xs font-medium tabular-nums text-[#15803D]">
            ₹{metrics.totalDiscountGiven} customer savings
          </p>
        </div>

        <div className="rounded-2xl border border-[#EFE2D6] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#78716C]">Blocked Attempts</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFE4E6] text-[#BE123C]">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#1C1917]">
            {metrics.blockedAttemptsCount}
          </p>
          <p className="mt-1 text-xs text-[#57534E]">
            Fake, wrong-outlet, or reuse scans stopped
          </p>
        </div>
      </section>

      {/* Tabs & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Owner dashboard sections"
          className="inline-flex w-fit flex-wrap rounded-full border border-[#EFE2D6] bg-white p-1 shadow-xs"
        >
          {(
            [
              ['OFFERS', `Offers (${metrics.totalOffers})`],
              ['RESTAURANTS', `Businesses (${ownedShops.length})`],
              ['REDEMPTIONS', `Redemptions (${metrics.totalRedeemed})`],
              ['AUDIT', 'Counter Log'],
              ['STAFF', `Staff (${dashboard.staff.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => setActiveTab(key)}
              className={`min-h-[36px] cursor-pointer rounded-full px-3.5 text-xs font-semibold transition ${
                activeTab === key
                  ? 'bg-[#C2410C] text-white shadow-xs'
                  : 'text-[#57534E] hover:text-[#9A3412]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {(activeTab === 'OFFERS' || activeTab === 'REDEMPTIONS') && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadDashboard({
                offersPage: 1,
                redemptionsPage: 1,
                q: searchQuery,
              });
            }}
            className="relative sm:w-64"
          >
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A3412]/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title, shop, or code..."
              aria-label="Filter offers or coupon codes"
              className="w-full rounded-full border border-[#EFE2D6] bg-white py-2 pl-10 pr-4 text-xs text-[#1C1917] shadow-xs placeholder:text-[#78716C] focus:border-[#C2410C] focus:outline-none"
            />
          </form>
        )}
      </div>

      {/* RESTAURANTS TAB */}
      {activeTab === 'RESTAURANTS' && (
        <section className="grid gap-4 md:grid-cols-2">
          {ownedShops.map((outlet) => (
            <article
              key={outlet.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EFE2D6] border-t-4 border-t-[#C2410C] bg-white p-5 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {outlet.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={outlet.image_url}
                        alt={outlet.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-[#EFE2D6] object-cover shadow-xs"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#FED7AA] bg-[#FFF4EB] text-[#C2410C]"
                      >
                        <Store className="h-5 w-5" />
                      </div>
                    )}
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9A3412]">
                        {outlet.category}
                      </p>
                      <h2 className="mt-0.5 text-base font-bold text-[#1C1917]">
                        {outlet.name}
                      </h2>
                      <p className="text-xs text-[#78716C]">{outlet.address}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#FED7AA] bg-[#FFF4EB] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#9A3412]">
                    {outlet.shop_code}
                  </span>
                </div>

                {(outlet.description || outlet.tagline) && (
                  <p className="text-xs leading-relaxed text-[#57534E]">
                    {outlet.description || outlet.tagline}
                  </p>
                )}

                <div className="grid gap-2 rounded-xl border border-[#EFE2D6] bg-[#FFFBF5] p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-semibold text-[#15803D]">
                        Verifier Link:{' '}
                      </span>
                      <a
                        href={`/pos/${outlet.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-[#14532D] underline underline-offset-2 hover:text-[#15803D]"
                      >
                        /pos/{outlet.slug}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyRelativeLink(
                          `pos-${outlet.id}`,
                          `/pos/${outlet.slug}`
                        )
                      }
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#BBF7D0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#15803D] hover:bg-[#F0FDF4]"
                    >
                      {copiedKey === `pos-${outlet.id}` ? (
                        <>
                          <Check className="h-3 w-3 text-[#15803D]" />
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
                    <div className="min-w-0">
                      <span className="font-semibold text-[#9A3412]">
                        Customer Link:{' '}
                      </span>
                      <a
                        href={`/offers/${outlet.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-[#9A3412] underline underline-offset-2 hover:text-[#C2410C]"
                      >
                        /offers/{outlet.slug}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyRelativeLink(
                          `offers-${outlet.id}`,
                          `/offers/${outlet.slug}`
                        )
                      }
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#FED7AA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#9A3412] hover:bg-[#FFF4EB]"
                    >
                      {copiedKey === `offers-${outlet.id}` ? (
                        <>
                          <Check className="h-3 w-3 text-[#15803D]" />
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

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F6ECE3] pt-4">
                <div className="flex gap-4 text-xs tabular-nums text-[#57534E]">
                  <span>
                    <strong className="text-[#1C1917]">
                      {outlet.total_offers}
                    </strong>{' '}
                    {outlet.total_offers === 1 ? 'offer' : 'offers'}
                  </span>
                  <span>
                    <strong className="text-[#15803D]">
                      {outlet.total_redeemed}
                    </strong>{' '}
                    used
                  </span>
                  <span>
                    <strong className="text-[#9A3412]">
                      ₹{outlet.total_final_revenue}
                    </strong>{' '}
                    sales
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openOfferModalForShop(outlet.id)}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full bg-[#C2410C] px-3 text-xs font-semibold text-white hover:bg-[#9A3412]"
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
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-[#EFE2D6] bg-white px-3 text-xs font-semibold text-[#1C1917] hover:border-[#C2410C]/40 hover:text-[#9A3412]"
                  >
                    <UserPlus className="h-3 w-3" aria-hidden="true" />
                    Cashier
                  </button>
                  <a
                    href={`/pos/${outlet.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
                  >
                    Verifier
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openEditShop(outlet)}
                    aria-label={`Edit ${outlet.name}`}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-[#EFE2D6] bg-white px-3 text-xs font-medium text-[#57534E] hover:border-[#C2410C]/40 hover:text-[#9A3412]"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setSelectedShopId(outlet.id);
                      setActiveTab('OFFERS');
                      await loadDashboard({
                        targetShopId: outlet.id,
                        offersPage: 1,
                        redemptionsPage: 1,
                      });
                    }}
                    className="inline-flex min-h-[34px] cursor-pointer items-center rounded-full border border-[#EFE2D6] bg-white px-3 text-xs font-medium text-[#57534E] hover:border-[#C2410C]/40 hover:text-[#9A3412]"
                  >
                    Manage
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* OFFERS TAB */}
      {activeTab === 'OFFERS' && (
        <section className="overflow-hidden rounded-2xl border border-[#EFE2D6] bg-white shadow-xs">
          {dashboard.offers.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#78716C]">
              No offers created yet for this business. Click &ldquo;New
              Offer&rdquo; to publish one.
            </div>
          ) : (
            <div className="divide-y divide-[#F6ECE3]">
              {dashboard.offers.map((offer) => {
                const pct = Math.min(
                  100,
                  Math.round((offer.issued_count / offer.max_coupons) * 100)
                );

                return (
                  <div
                    key={offer.id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold text-[#1C1917]">
                          {offer.title}
                        </h2>
                        <span className="rounded-full border border-[#FED7AA] bg-[#FFF4EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A3412]">
                          {offer.shop_name}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            offer.status === 'ACTIVE'
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : 'bg-[#F3F1EC] text-[#57534E]'
                          }`}
                        >
                          {offer.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#57534E]">
                        {offer.discount_type === 'PERCENT'
                          ? `${offer.discount_value}% off`
                          : `₹${offer.discount_value} flat off`}
                        {' · '}Prefix{' '}
                        <span className="font-mono font-semibold text-[#1C1917]">{offer.code_prefix}</span>
                        {' · '}Redeems only at{' '}
                        <span className="font-mono font-semibold text-[#9A3412]">{offer.shop_code}</span>
                        {' · '}Till {formatShortDate(offer.valid_until)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6">
                      <div className="w-36 space-y-1">
                        <div className="flex justify-between text-[11px] tabular-nums text-[#57534E]">
                          <span>
                            {offer.issued_count}/{offer.max_coupons} issued
                          </span>
                          <span className="font-semibold text-[#15803D]">
                            {offer.redeemed_count} used
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#FFF4EB]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#C2410C] to-[#D97706]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditOffer(offer)}
                          aria-label={`Edit ${offer.title}`}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EFE2D6] bg-white px-3 text-xs font-medium text-[#57534E] hover:border-[#C2410C]/40 hover:text-[#9A3412]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleStatus(
                              offer.id,
                              offer.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE'
                            )
                          }
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EFE2D6] bg-white px-3 text-xs font-medium text-[#57534E] hover:border-[#C2410C]/40 hover:text-[#9A3412]"
                        >
                          {offer.status === 'ACTIVE' ? (
                            <>
                              <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Pause
                            </>
                          ) : (
                            <>
                              <PlayCircle className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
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
            <div className="flex items-center justify-between border-t border-[#EFE2D6] px-5 py-3 text-xs text-[#57534E]">
              <span>
                Page {dashboard.offersPagination.page} of{' '}
                {dashboard.offersPagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={dashboard.offersPagination.page <= 1}
                  onClick={() =>
                    loadDashboard({
                      offersPage: dashboard.offersPagination.page - 1,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#EFE2D6] px-3 py-1 disabled:opacity-40"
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
                    loadDashboard({
                      offersPage: dashboard.offersPagination.page + 1,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#EFE2D6] px-3 py-1 disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* REDEMPTIONS TAB */}
      {activeTab === 'REDEMPTIONS' && (
        <section className="overflow-hidden rounded-2xl border border-[#EFE2D6] bg-white shadow-xs">
          {dashboard.recentRedemptions.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#78716C]">
              No coupons redeemed yet.
            </div>
          ) : (
            <div className="divide-y divide-[#F6ECE3]">
              {dashboard.recentRedemptions.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[#1C1917]">
                        {item.code}
                      </span>
                      <span className="rounded-full border border-[#FED7AA] bg-[#FFF4EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A3412]">
                        {item.shopName}
                      </span>
                      <span className="text-xs text-[#78716C]">
                        {item.customerName} ({item.customerPhoneMasked})
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#57534E]">
                      {item.offerTitle} · Scanned by {item.cashierName}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-bold text-[#1C1917]">
                      ₹{item.originalBill} → ₹{item.finalBill}
                    </p>
                    <p className="text-xs font-semibold text-[#15803D]">
                      -₹{item.discountAmount}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {dashboard.redemptionsPagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#EFE2D6] px-5 py-3 text-xs text-[#57534E]">
              <span>
                Page {dashboard.redemptionsPagination.page} of{' '}
                {dashboard.redemptionsPagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={dashboard.redemptionsPagination.page <= 1}
                  onClick={() =>
                    loadDashboard({
                      redemptionsPage: dashboard.redemptionsPagination.page - 1,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#EFE2D6] px-3 py-1 disabled:opacity-40"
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
                    loadDashboard({
                      redemptionsPage: dashboard.redemptionsPagination.page + 1,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#EFE2D6] px-3 py-1 disabled:opacity-40"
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
        <section className="overflow-hidden rounded-2xl border border-[#EFE2D6] bg-white shadow-xs">
          {dashboard.recentAttempts.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#78716C]">
              No counter scan events recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#F6ECE3]">
              {dashboard.recentAttempts.map((attempt) => {
                const isOk = attempt.outcome === 'REDEEMED';
                return (
                  <div
                    key={attempt.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#1C1917]">
                          {attempt.codeEntered || '(empty)'}
                        </span>
                        <span className="text-[#9A3412] font-medium">
                          · {attempt.shopName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#57534E]">{attempt.reason}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isOk
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-[#FFE4E6] text-[#BE123C]'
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

      {/* STAFF TAB */}
      {activeTab === 'STAFF' && (
        <section className="overflow-hidden rounded-2xl border border-[#EFE2D6] bg-white shadow-xs">
          <div className="divide-y divide-[#F6ECE3]">
            {dashboard.staff.map((member) => (
              <div
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#1C1917]">{member.name}</p>
                  <p className="font-mono text-xs text-[#78716C]">
                    {member.phone} · {member.shopName} ({member.shopCode})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-[#FED7AA] bg-[#FFF4EB] px-3 py-0.5 text-xs font-semibold text-[#9A3412]">
                    {member.role}
                  </span>
                  {member.role === 'CASHIER' && (
                    <button
                      type="button"
                      onClick={() => {
                        setResetPwdStaffId(member.id);
                        setResetPwdValue('');
                      }}
                      className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border border-[#EFE2D6] bg-white px-2.5 text-xs font-semibold text-[#1C1917] hover:border-[#C2410C]"
                    >
                      <KeyRound className="h-3 w-3 text-[#C2410C]" aria-hidden="true" />
                      Set Password
                    </button>
                  )}
                  {member.role === 'CASHIER' &&
                    (confirmRevokeId === member.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={revokingId === member.id}
                          onClick={() => handleRevokeStaff(member.id)}
                          className="min-h-[32px] cursor-pointer rounded-full bg-[#BE123C] px-3 text-xs font-semibold text-white hover:bg-[#9F1239] disabled:opacity-50"
                        >
                          {revokingId === member.id ? 'Revoking...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRevokeId(null)}
                          className="min-h-[32px] cursor-pointer rounded-full border border-[#EFE2D6] bg-white px-3 text-xs font-medium text-[#57534E]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRevokeId(member.id)}
                        aria-label={`Revoke ${member.name}`}
                        className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border border-[#EFE2D6] bg-white px-2.5 text-xs font-semibold text-[#BE123C] hover:border-[#BE123C]/30 hover:bg-[#FFF1F2]"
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

      {/* NEW BUSINESS MODAL */}
      {shopModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create new business"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EFE2D6] bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1C1917]">
                Add Offline Business / Storefront
              </h2>
              <button
                type="button"
                onClick={() => setShopModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-1.5 text-[#78716C] hover:bg-[#FFF4EB] hover:text-[#9A3412]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateShop} className="space-y-4">
              <div>
                <label
                  htmlFor="shop-name"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Business / Shop Name
                </label>
                <input
                  id="shop-name"
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Bloom Salon & Wellness Studio"
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="shop-category"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
                  >
                    Category
                  </label>
                  <input
                    id="shop-category"
                    type="text"
                    required
                    value={shopCategory}
                    onChange={(e) => setShopCategory(e.target.value)}
                    placeholder="Salon, Retail, Gym, Cafe..."
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="shop-code"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                    placeholder="BLOOM-01"
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 font-mono text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="shop-address"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Location / Address
                </label>
                <input
                  id="shop-address"
                  type="text"
                  required
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  placeholder="MG Road, Sector 14"
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="shop-tagline"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Short Tagline (optional)
                </label>
                <input
                  id="shop-tagline"
                  type="text"
                  value={shopTagline}
                  onChange={(e) => setShopTagline(e.target.value)}
                  placeholder="Precision styling, skincare & express treatments"
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="shop-description"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Shop Description
                </label>
                <textarea
                  id="shop-description"
                  rows={2}
                  value={shopDescription}
                  onChange={(e) => setShopDescription(e.target.value)}
                  placeholder="Shown on this business's dedicated verification & customer offer pages."
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="shop-image-upload"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Business Photo / Logo (optional)
                </label>
                <div className="flex items-center gap-3">
                  {shopImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={shopImageUrl}
                      alt="Uploaded business preview"
                      className="h-12 w-12 rounded-xl border border-[#EFE2D6] object-cover"
                    />
                  )}
                  <label
                    htmlFor="shop-image-upload"
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FED7AA] bg-[#FFF4EB] px-3.5 text-xs font-semibold text-[#9A3412] hover:bg-[#FED7AA]"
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
                      className="cursor-pointer text-xs text-[#78716C] hover:text-[#BE123C]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingShop || uploadingShopImage}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#C2410C] px-4 text-sm font-semibold text-white transition hover:bg-[#9A3412] disabled:opacity-50"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EFE2D6] bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1C1917]">
                New Coupon Offer
              </h2>
              <button
                type="button"
                onClick={() => setOfferModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-1.5 text-[#78716C] hover:bg-[#FFF4EB] hover:text-[#9A3412]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateOffer} className="space-y-4">
              <div>
                <label
                  htmlFor="offer-shop-select"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Valid Only At Business
                </label>
                <select
                  id="offer-shop-select"
                  required
                  value={offerShopId}
                  onChange={(e) => setOfferShopId(e.target.value)}
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm font-medium text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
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
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Offer Title
                </label>
                <input
                  id="offer-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="20% Off First Visit Styling"
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="offer-desc"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Terms &amp; Description
                </label>
                <textarea
                  id="offer-desc"
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Redeemable only at this shop counter."
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-type"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  >
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="offer-value"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-max"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="offer-until"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
                  >
                    Valid Until
                  </label>
                  <input
                    id="offer-until"
                    type="date"
                    required
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-min-bill"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
                  >
                    Min Bill (₹)
                  </label>
                  <input
                    id="offer-min-bill"
                    type="number"
                    min={0}
                    value={minBill}
                    onChange={(e) => setMinBill(e.target.value)}
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="offer-prefix"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 font-mono text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingOffer}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#C2410C] px-4 text-sm font-semibold text-white transition hover:bg-[#9A3412] disabled:opacity-50"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#EFE2D6] bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1C1917]">
                Add Counter Cashier
              </h2>
              <button
                type="button"
                onClick={() => setStaffModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-1.5 text-[#78716C] hover:bg-[#FFF4EB] hover:text-[#9A3412]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="space-y-4">
              <div>
                <label
                  htmlFor="staff-shop-select"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Assigned Business
                </label>
                <select
                  id="staff-shop-select"
                  required
                  value={staffShopId}
                  onChange={(e) => setStaffShopId(e.target.value)}
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm font-medium text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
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
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="staff-phone"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="staff-password"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={addingStaff}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#C2410C] px-4 text-sm font-semibold text-white transition hover:bg-[#9A3412] disabled:opacity-50"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EFE2D6] bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1C1917]">
                Edit {editingShop.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingShop(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-1.5 text-[#78716C] hover:bg-[#FFF4EB] hover:text-[#9A3412]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveEditShop} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-shop-name"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Business / Shop Name
                </label>
                <input
                  id="edit-shop-name"
                  type="text"
                  required
                  value={editShopName}
                  onChange={(e) => setEditShopName(e.target.value)}
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-category"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Category
                </label>
                <input
                  id="edit-shop-category"
                  type="text"
                  required
                  value={editShopCategory}
                  onChange={(e) => setEditShopCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-address"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Address
                </label>
                <input
                  id="edit-shop-address"
                  type="text"
                  required
                  value={editShopAddress}
                  onChange={(e) => setEditShopAddress(e.target.value)}
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-tagline"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Tagline
                </label>
                <input
                  id="edit-shop-tagline"
                  type="text"
                  value={editShopTagline}
                  onChange={(e) => setEditShopTagline(e.target.value)}
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-description"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Shop Description
                </label>
                <textarea
                  id="edit-shop-description"
                  rows={2}
                  value={editShopDescription}
                  onChange={(e) => setEditShopDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-shop-image"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Business Photo / Logo
                </label>
                <div className="flex items-center gap-3">
                  {editShopImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={editShopImageUrl}
                      alt="Shop photo"
                      className="h-12 w-12 rounded-xl border border-[#EFE2D6] object-cover"
                    />
                  )}
                  <label
                    htmlFor="edit-shop-image"
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FED7AA] bg-[#FFF4EB] px-3.5 text-xs font-semibold text-[#9A3412] hover:bg-[#FED7AA]"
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
                      className="cursor-pointer text-xs text-[#78716C] hover:text-[#BE123C]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <button
                type="submit"
                disabled={savingShop || uploadingEditImage}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#C2410C] px-4 text-sm font-semibold text-white transition hover:bg-[#9A3412] disabled:opacity-50"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-[#EFE2D6] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1C1917]">
                Set Counter Password
              </h2>
              <button
                type="button"
                onClick={() => setResetPwdStaffId(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-1.5 text-[#78716C] hover:bg-[#FFF4EB] hover:text-[#9A3412]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleResetStaffPassword} className="space-y-4">
              <div>
                <label
                  htmlFor="reset-staff-pwd"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={resettingPwd}
                className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#C2410C] px-4 text-sm font-semibold text-white hover:bg-[#9A3412] disabled:opacity-50"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EFE2D6] bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1C1917]">
                Edit Offer ({editingOffer.shop_name})
              </h2>
              <button
                type="button"
                onClick={() => setEditingOffer(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-full p-1.5 text-[#78716C] hover:bg-[#FFF4EB] hover:text-[#9A3412]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveEditOffer} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-offer-title"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Offer Title
                </label>
                <input
                  id="edit-offer-title"
                  type="text"
                  required
                  value={editOfferTitle}
                  onChange={(e) => setEditOfferTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-offer-desc"
                  className="mb-1 block text-xs font-semibold text-[#57534E]"
                >
                  Description
                </label>
                <textarea
                  id="edit-offer-desc"
                  rows={2}
                  required
                  value={editOfferDesc}
                  onChange={(e) => setEditOfferDesc(e.target.value)}
                  className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="edit-offer-min"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
                  >
                    Min Bill (₹)
                  </label>
                  <input
                    id="edit-offer-min"
                    type="number"
                    min={0}
                    value={editOfferMinBill}
                    onChange={(e) => setEditOfferMinBill(e.target.value)}
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-offer-max"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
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
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-offer-until"
                    className="mb-1 block text-xs font-semibold text-[#57534E]"
                  >
                    Valid Until
                  </label>
                  <input
                    id="edit-offer-until"
                    type="date"
                    required
                    value={editOfferValidUntil}
                    onChange={(e) => setEditOfferValidUntil(e.target.value)}
                    className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingOffer}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#C2410C] px-4 text-sm font-semibold text-white transition hover:bg-[#9A3412] disabled:opacity-50"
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
