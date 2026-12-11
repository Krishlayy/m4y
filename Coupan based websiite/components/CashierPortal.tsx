'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  ImageUp,
  LogOut,
  MapPin,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Store,
  XCircle,
} from 'lucide-react';
import type {
  AuthShopSummary,
  AuthUserSummary,
} from '@/components/OtpLoginCard';
import { ShopPosLoginCard } from '@/components/ShopPosLoginCard';
import { ThemeToggleButton } from '@/components/ThemeProvider';
import { formatShortDate } from '@/lib/coupon-utils';
import type {
  CouponValidationResult,
  RedemptionExecutionResult,
} from '@/lib/coupon-service';

export interface DedicatedShopBrand {
  id: number;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  imageUrl: string | null;
  address: string;
  mapsUrl?: string | null;
  shopCode: string;
}

interface CashierPortalProps {
  initialUser: AuthUserSummary | null;
  initialShop: AuthShopSummary | null;
  dedicatedShop: DedicatedShopBrand;
}

const BILL_PRESETS = ['250', '500', '750', '1000'];

export function CashierPortal({
  initialUser,
  initialShop,
  dedicatedShop,
}: CashierPortalProps) {
  const [user, setUser] = useState<AuthUserSummary | null>(initialUser);
  const [shop, setShop] = useState<AuthShopSummary | null>(initialShop);

  const [codeInput, setCodeInput] = useState('');
  const [billAmount, setBillAmount] = useState('500');
  const [checking, setChecking] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  const [checkResult, setCheckResult] = useState<CouponValidationResult | null>(
    null
  );
  const [redeemResult, setRedeemResult] =
    useState<RedemptionExecutionResult | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<{
    stop: () => Promise<void>;
    clear: () => void;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Ignore if already stopped
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => undefined);
      }
    };
  }, []);

  const handleAuthenticated = (data: {
    user: AuthUserSummary;
    shop: AuthShopSummary | null;
  }) => {
    setUser(data.user);
    setShop(data.shop);
  };

  const handleLogout = async () => {
    await stopCamera();
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'CASHIER' }),
    });
    setUser(null);
    setShop(null);
    setCheckResult(null);
    setRedeemResult(null);
  };

  const runServerCheck = async (rawCode: string, billStr = billAmount) => {
    setChecking(true);
    setRedeemResult(null);
    setCameraError(null);
    try {
      const parsedBill = billStr.trim() ? Number(billStr) : undefined;
      const res = await fetch('/api/cashier/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codeOrQr: rawCode,
          billAmount: parsedBill,
        }),
      });
      const data = (await res.json()) as CouponValidationResult & {
        error?: string;
      };
      if (!res.ok) {
        setCheckResult({
          valid: false,
          outcome: 'REJECTED_NOT_FOUND',
          reason: data.error ?? 'Unable to verify coupon.',
          code: rawCode,
        });
        return;
      }
      setCheckResult(data);
    } catch {
      setCheckResult({
        valid: false,
        outcome: 'REJECTED_NOT_FOUND',
        reason: 'Network error contacting server.',
        code: rawCode,
      });
    } finally {
      setChecking(false);
    }
  };

  const handleCheckSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runServerCheck(codeInput, billAmount);
  };

  const handleRedeem = async (overrideCode?: string) => {
    const target = overrideCode ?? codeInput;
    setRedeeming(true);
    try {
      const res = await fetch('/api/cashier/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codeOrQr: target,
          billAmount: Number(billAmount),
        }),
      });
      const data = (await res.json()) as RedemptionExecutionResult;
      setRedeemResult(data);
      if (!data.redeemed) {
        setCheckResult({
          valid: false,
          outcome: data.outcome,
          reason: data.reason,
          code: data.code,
        });
      }
    } catch {
      setRedeemResult({
        redeemed: false,
        outcome: 'REJECTED_NOT_FOUND',
        reason: 'Network error while redeeming coupon.',
        code: target,
      });
    } finally {
      setRedeeming(false);
    }
  };

  const handleStartCamera = async () => {
    setCameraError(null);
    if (cameraActive) {
      await stopCamera();
      return;
    }

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const qrScanner = new Html5Qrcode('cashier-qr-reader');
      scannerRef.current = qrScanner;
      setCameraActive(true);

      await qrScanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          setCodeInput(decodedText);
          await stopCamera();
          await runServerCheck(decodedText, billAmount);
        },
        () => {
          // Ignore per-frame decode miss
        }
      );
    } catch (err) {
      setCameraActive(false);
      scannerRef.current = null;
      const msg =
        err instanceof Error ? err.message : 'Camera unavailable on this device.';
      setCameraError(
        `Camera unavailable (${msg}). Upload a QR image or enter the code below.`
      );
    }
  };

  const handleScanImageFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError(null);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const fileScanner = new Html5Qrcode('cashier-qr-file-temp');
      const decodedText = await fileScanner.scanFile(file, false);
      fileScanner.clear();
      setCodeInput(decodedText);
      await runServerCheck(decodedText, billAmount);
    } catch {
      setCameraError(
        'Could not decode a QR code from that image. Try entering the code manually.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const resetTerminal = () => {
    setCodeInput('');
    setCheckResult(null);
    setRedeemResult(null);
  };

  const brandBanner = (
    <div className="flex items-center gap-4">
      {dedicatedShop.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={dedicatedShop.imageUrl}
          alt={dedicatedShop.name}
          className="h-14 w-14 shrink-0 rounded-2xl border border-[var(--color-border)] object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="brand-gradient flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
        >
          <Store className="h-6 w-6" />
        </div>
      )}
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
          <span className="font-bold uppercase tracking-[0.12em] text-[var(--color-brand)]">
            {dedicatedShop.category}
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin
              className="h-3 w-3 text-[var(--color-brand)]"
              aria-hidden="true"
            />
            {dedicatedShop.address}
          </span>
        </div>
        <h1 className="truncate text-xl font-extrabold text-[var(--color-text)] sm:text-2xl">
          {dedicatedShop.name}
        </h1>
        {(dedicatedShop.description || dedicatedShop.tagline) && (
          <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
            {dedicatedShop.description || dedicatedShop.tagline}
          </p>
        )}
      </div>
    </div>
  );

  if (!user || !shop || shop.id !== dedicatedShop.id) {
    return (
      <div className="mx-auto max-w-md space-y-6 px-4 py-10 sm:px-6">
        <div className="flex justify-end">
          <ThemeToggleButton size="sm" />
        </div>
        <div className="flex flex-col items-center space-y-3 text-center">
          {dedicatedShop.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={dedicatedShop.imageUrl}
              alt={dedicatedShop.name}
              className="h-16 w-16 rounded-2xl border border-[var(--color-border)] object-cover shadow-xs"
            />
          ) : (
            <div
              aria-hidden="true"
              className="brand-gradient flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-xs"
            >
              <Store className="h-7 w-7" />
            </div>
          )}
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-brand)]">
              {dedicatedShop.category} · Counter Verification
            </p>
            <h1 className="text-2xl font-extrabold text-[var(--color-text)]">
              {dedicatedShop.name}
            </h1>
            {(dedicatedShop.description || dedicatedShop.tagline) && (
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {dedicatedShop.description || dedicatedShop.tagline}
              </p>
            )}
          </div>
        </div>

        <ShopPosLoginCard
          shopSlug={dedicatedShop.slug}
          shopName={dedicatedShop.name}
          onAuthenticated={handleAuthenticated}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Dedicated Business Verifier Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full bg-[var(--color-savings-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-savings)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--color-savings)]"
              />
              {shop.shopCode}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">·</span>
            <span className="text-xs font-medium text-[var(--color-text-secondary)]">
              Staff: {user.name}
            </span>
          </div>
          {brandBanner}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggleButton size="sm" />
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-4 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      {/* Split Terminal Workspace */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Left: Input Pad */}
        <section className="space-y-5 rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--color-brand)]">
              Pass Input
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleStartCamera}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition ${
                  cameraActive
                    ? 'brand-gradient text-white'
                    : 'border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]'
                }`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Stop
                  </>
                ) : (
                  <>
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    Camera
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-brand)]"
              >
                <ImageUp className="h-3.5 w-3.5" aria-hidden="true" />
                Upload QR
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleScanImageFile}
                className="hidden"
                aria-label="Upload QR code image"
              />
            </div>
          </div>

          <div
            id="cashier-qr-reader"
            className={
              cameraActive
                ? 'overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[#120F18]'
                : 'hidden'
            }
          />
          <div id="cashier-qr-file-temp" className="hidden" />

          {cameraError && (
            <div className="rounded-xl border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-3.5 py-2.5 text-xs text-[var(--color-brand)]">
              {cameraError}
            </div>
          )}

          <form onSubmit={handleCheckSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="cashier-code-input"
                className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]"
              >
                1. Coupon Code or Scanned QR
              </label>
              <input
                id="cashier-code-input"
                type="text"
                required
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="SP-7K2Q9"
                className="font-mono-code w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-base font-bold tracking-wider text-[var(--color-text)] placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="cashier-bill-input"
                  className="text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  2. Total Bill Amount (₹)
                </label>
                <div className="flex items-center gap-1">
                  {BILL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBillAmount(preset)}
                      className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums transition ${
                        billAmount === preset
                          ? 'brand-gradient text-white'
                          : 'bg-[var(--color-brand-subtle)] text-[var(--color-brand)] hover:opacity-85'
                      }`}
                    >
                      ₹{preset}
                    </button>
                  ))}
                </div>
              </div>
              <input
                id="cashier-bill-input"
                type="number"
                min={1}
                step="0.01"
                required
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                placeholder="500"
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-base font-bold tabular-nums text-[var(--color-text)] focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={checking || !codeInput.trim()}
              className="brand-gradient inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full px-4 text-sm font-bold text-white shadow-[var(--shadow-glow)] transition hover:brightness-105 disabled:opacity-40"
            >
              {checking ? 'Verifying...' : 'Check Pass'}
            </button>
          </form>
        </section>

        {/* Right: Verification & Settlement */}
        <section className="flex flex-col justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--color-brand)]">
              Verification
            </h2>
            {(checkResult || redeemResult) && (
              <button
                type="button"
                onClick={resetTerminal}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-brand)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>

          {!checkResult && !redeemResult && (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-8 text-center">
              <QrCode
                className="h-8 w-8 text-[var(--color-brand)]"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-bold text-[var(--color-text)]">
                Ready for next customer
              </p>
              <p className="mt-1 max-w-xs text-xs text-[var(--color-text-muted)]">
                Scan a pass or enter its code to check outlet eligibility and
                calculate the discounted bill.
              </p>
            </div>
          )}

          {/* Rejected State */}
          {((checkResult && !checkResult.valid) ||
            (redeemResult && !redeemResult.redeemed)) && (
            <div
              role="alert"
              data-testid="coupon-rejected-card"
              className="flex flex-1 flex-col justify-center rounded-2xl border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] p-6 text-[var(--color-expired)]"
            >
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div className="space-y-1.5">
                  <h3 className="text-base font-extrabold">Coupon Rejected</h3>
                  <p className="text-sm font-semibold">
                    {redeemResult && !redeemResult.redeemed
                      ? redeemResult.reason
                      : checkResult?.reason}
                  </p>
                  <p className="text-xs opacity-85">
                    Active outlet: {shop.name} ({shop.shopCode}). Fake, expired,
                    wrong-outlet, or already-redeemed passes are blocked at the
                    server.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Valid Preview */}
          {checkResult &&
            checkResult.valid &&
            checkResult.coupon &&
            !redeemResult?.redeemed && (
              <div
                data-testid="coupon-valid-card"
                className="flex flex-1 flex-col justify-between space-y-5 rounded-2xl border border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] p-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--color-savings)]">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Valid Pass
                      </span>
                      <h3 className="font-mono-code mt-1 text-xl font-extrabold text-[var(--color-text)]">
                        {checkResult.coupon.code}
                      </h3>
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        {checkResult.coupon.offerTitle} ·{' '}
                        {checkResult.coupon.customerName} (
                        {checkResult.coupon.customerPhoneMasked})
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--color-savings)] px-2.5 py-1 text-xs font-extrabold text-white">
                      {checkResult.coupon.discountType === 'PERCENT'
                        ? `${checkResult.coupon.discountValue}% OFF`
                        : `₹${checkResult.coupon.discountValue} OFF`}
                    </span>
                  </div>

                  {checkResult.billPreview && (
                    <div className="rounded-xl border border-[var(--color-savings-border)] bg-[var(--color-surface)] p-4">
                      {checkResult.billPreview.valid ? (
                        <div className="space-y-1.5 text-sm tabular-nums">
                          <div className="flex justify-between text-[var(--color-text-secondary)]">
                            <span>Bill amount</span>
                            <span>₹{checkResult.billPreview.originalBill}</span>
                          </div>
                          <div className="flex justify-between font-bold text-[var(--color-savings)]">
                            <span>Discount</span>
                            <span>
                              -₹{checkResult.billPreview.discountAmount}
                            </span>
                          </div>
                          <div className="flex justify-between border-t border-[var(--color-border)] pt-2 text-lg font-extrabold text-[var(--color-text)]">
                            <span>Collect</span>
                            <span>₹{checkResult.billPreview.finalBill}</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs font-bold text-[var(--color-expired)]">
                          {checkResult.billPreview.reason}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Expires {formatShortDate(checkResult.coupon.expiresAt)}
                    {checkResult.coupon.minBill > 0
                      ? ` · Min bill ₹${checkResult.coupon.minBill}`
                      : ''}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={
                    redeeming ||
                    (checkResult.billPreview !== undefined &&
                      !checkResult.billPreview.valid)
                  }
                  onClick={() => handleRedeem(checkResult.coupon?.code)}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full bg-[var(--color-savings)] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[var(--color-savings-hover)] disabled:opacity-40"
                >
                  {redeeming
                    ? 'Locking pass...'
                    : 'Apply Discount & Mark Used'}
                </button>
              </div>
            )}

          {/* Redeemed Confirmation */}
          {redeemResult && redeemResult.redeemed && redeemResult.receipt && (
            <div
              data-testid="coupon-redeemed-card"
              className="flex flex-1 flex-col justify-between space-y-5 rounded-2xl border border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] p-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--color-savings)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{redeemResult.receipt.discountLabel} Applied</span>
                </div>

                <div className="tabular-nums">
                  <p className="text-2xl font-extrabold text-[var(--color-text)]">
                    ₹{redeemResult.receipt.originalBill} → ₹
                    {redeemResult.receipt.finalBill}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                    Pass{' '}
                    <span className="font-mono-code font-bold text-[var(--color-text)]">
                      {redeemResult.receipt.couponCode}
                    </span>{' '}
                    is permanently marked USED and cannot be reused.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={resetTerminal}
                  className="brand-gradient inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-4 text-xs font-bold text-white transition hover:brightness-105"
                >
                  Next Customer
                </button>
                <button
                  type="button"
                  onClick={() => handleRedeem(redeemResult.receipt?.couponCode)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-expired-border)] bg-[var(--color-surface)] px-4 text-xs font-bold text-[var(--color-expired)] transition hover:bg-[var(--color-expired-bg)]"
                >
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  Test Reuse Lock
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
