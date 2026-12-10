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
          className="h-14 w-14 shrink-0 rounded-2xl border border-[#E7E5E0] object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#FED7AA] bg-[#FFF4EB] text-[#C2410C] shadow-xs"
        >
          <Store className="h-6 w-6" />
        </div>
      )}
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
          <span className="font-semibold uppercase tracking-[0.12em] text-[#9A3412]">
            {dedicatedShop.category}
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-[#C2410C]" aria-hidden="true" />
            {dedicatedShop.address}
          </span>
        </div>
        <h1 className="truncate text-2xl font-bold text-[#1C1917]">
          {dedicatedShop.name}
        </h1>
        {(dedicatedShop.description || dedicatedShop.tagline) && (
          <p className="text-xs leading-relaxed text-[#57534E]">
            {dedicatedShop.description || dedicatedShop.tagline}
          </p>
        )}
      </div>
    </div>
  );

  if (!user || !shop || shop.id !== dedicatedShop.id) {
    return (
      <div className="mx-auto max-w-md space-y-6 px-4 py-12 sm:px-6">
        <div className="flex flex-col items-center space-y-3 text-center">
          {dedicatedShop.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={dedicatedShop.imageUrl}
              alt={dedicatedShop.name}
              className="h-16 w-16 rounded-2xl border border-[#EFE2D6] object-cover shadow-xs"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#FED7AA] bg-[#FFF4EB] text-[#C2410C] shadow-xs"
            >
              <Store className="h-7 w-7" />
            </div>
          )}
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A3412]">
              {dedicatedShop.category} · Counter Verification
            </p>
            <h1 className="text-2xl font-bold text-[#1C1917]">
              {dedicatedShop.name}
            </h1>
            {(dedicatedShop.description || dedicatedShop.tagline) && (
              <p className="text-sm leading-relaxed text-[#57534E]">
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
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Dedicated Business Verifier Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EFE2D6] bg-white p-5 shadow-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#15803D]"
              />
              {shop.shopCode}
            </span>
            <span className="text-xs text-[#78716C]">·</span>
            <span className="text-xs font-medium text-[#57534E]">
              Staff: {user.name}
            </span>
          </div>
          {brandBanner}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EFE2D6] bg-[#FFFBF5] px-4 text-xs font-semibold text-[#57534E] transition hover:border-[#C2410C]/40 hover:text-[#9A3412]"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </button>
      </div>

      {/* Split Terminal Workspace */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Left: Input Pad */}
        <section className="space-y-5 rounded-2xl border border-[#EFE2D6] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#9A3412]">
              Pass Input
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleStartCamera}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                  cameraActive
                    ? 'bg-[#C2410C] text-white'
                    : 'border border-[#EFE2D6] bg-[#FFF4EB] text-[#9A3412] hover:bg-[#FED7AA]'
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
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EFE2D6] bg-[#FFFBF5] px-3 text-xs font-semibold text-[#1C1917] transition hover:border-[#C2410C]/40 hover:text-[#9A3412]"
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
                ? 'overflow-hidden rounded-xl border border-[#EFE2D6] bg-[#1C1917]'
                : 'hidden'
            }
          />
          <div id="cashier-qr-file-temp" className="hidden" />

          {cameraError && (
            <div className="rounded-xl border border-[#FED7AA] bg-[#FFF4EB] px-3.5 py-2.5 text-xs text-[#9A3412]">
              {cameraError}
            </div>
          )}

          <form onSubmit={handleCheckSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="cashier-code-input"
                className="mb-1.5 block text-xs font-semibold text-[#57534E]"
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
                className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-4 py-3 font-mono text-base font-semibold tracking-wider text-[#1C1917] placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-[#78716C] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="cashier-bill-input"
                  className="text-xs font-semibold text-[#57534E]"
                >
                  2. Total Bill Amount (₹)
                </label>
                <div className="flex items-center gap-1">
                  {BILL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBillAmount(preset)}
                      className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums transition ${
                        billAmount === preset
                          ? 'bg-[#C2410C] text-white'
                          : 'bg-[#FFF4EB] text-[#9A3412] hover:bg-[#FED7AA]'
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
                className="w-full rounded-xl border border-[#E6D5C3] bg-[#FFFBF5] px-4 py-3 text-base font-semibold tabular-nums text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={checking || !codeInput.trim()}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#C2410C] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[#9A3412] disabled:opacity-40"
            >
              {checking ? 'Verifying...' : 'Check Pass'}
            </button>
          </form>
        </section>

        {/* Right: Verification & Settlement */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#EFE2D6] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#9A3412]">
              Verification
            </h2>
            {(checkResult || redeemResult) && (
              <button
                type="button"
                onClick={resetTerminal}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#78716C] hover:text-[#9A3412]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>

          {!checkResult && !redeemResult && (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#E6D5C3] bg-[#FFFBF5] p-8 text-center">
              <QrCode className="h-8 w-8 text-[#C2410C]/80" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-[#1C1917]">
                Ready for next customer
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#78716C]">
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
              className="flex flex-1 flex-col justify-center rounded-xl border border-[#BE123C]/25 bg-[#FFF1F2] p-6 text-[#9F1239]"
            >
              <div className="flex items-start gap-3">
                <XCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#BE123C]"
                  aria-hidden="true"
                />
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold">Coupon Rejected</h3>
                  <p className="text-sm font-medium">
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
                className="flex flex-1 flex-col justify-between space-y-5 rounded-xl border border-[#15803D]/25 bg-[#F0FDF4] p-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Valid Pass
                      </span>
                      <h3 className="mt-1 font-mono text-xl font-bold text-[#1C1917]">
                        {checkResult.coupon.code}
                      </h3>
                      <p className="text-xs text-[#57534E]">
                        {checkResult.coupon.offerTitle} ·{' '}
                        {checkResult.coupon.customerName} (
                        {checkResult.coupon.customerPhoneMasked})
                      </p>
                    </div>
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#15803D]">
                      {checkResult.coupon.discountType === 'PERCENT'
                        ? `${checkResult.coupon.discountValue}% OFF`
                        : `₹${checkResult.coupon.discountValue} OFF`}
                    </span>
                  </div>

                  {checkResult.billPreview && (
                    <div className="rounded-xl border border-[#BBF7D0] bg-white p-4">
                      {checkResult.billPreview.valid ? (
                        <div className="space-y-1.5 text-sm tabular-nums">
                          <div className="flex justify-between text-[#57534E]">
                            <span>Bill amount</span>
                            <span>₹{checkResult.billPreview.originalBill}</span>
                          </div>
                          <div className="flex justify-between font-medium text-[#15803D]">
                            <span>Discount</span>
                            <span>
                              -₹{checkResult.billPreview.discountAmount}
                            </span>
                          </div>
                          <div className="flex justify-between border-t border-[#F0FDF4] pt-2 text-lg font-bold text-[#1C1917]">
                            <span>Collect</span>
                            <span>₹{checkResult.billPreview.finalBill}</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs font-semibold text-[#BE123C]">
                          {checkResult.billPreview.reason}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-[#57534E]">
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
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#15803D] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[#166534] disabled:opacity-40"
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
              className="flex flex-1 flex-col justify-between space-y-5 rounded-xl border border-[#15803D]/30 bg-[#F0FDF4] p-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{redeemResult.receipt.discountLabel} Applied</span>
                </div>

                <div className="tabular-nums">
                  <p className="text-2xl font-bold text-[#1C1917]">
                    ₹{redeemResult.receipt.originalBill} → ₹
                    {redeemResult.receipt.finalBill}
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    Pass{' '}
                    <span className="font-mono font-bold text-[#1C1917]">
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
                  className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full bg-[#C2410C] px-4 text-xs font-semibold text-white transition hover:bg-[#9A3412]"
                >
                  Next Customer
                </button>
                <button
                  type="button"
                  onClick={() => handleRedeem(redeemResult.receipt?.couponCode)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#BE123C]/25 bg-white px-4 text-xs font-semibold text-[#BE123C] transition hover:bg-[#FFF1F2]"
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
