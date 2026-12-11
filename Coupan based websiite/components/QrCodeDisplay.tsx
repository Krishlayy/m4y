'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Maximize2, Sun, X } from 'lucide-react';

interface QrCodeDisplayProps {
  code: string;
  qrPayload: string;
  size?: number;
  used?: boolean;
  onCopied?: (code: string) => void;
  /** Optional rich counter details to mirror Page 7 immersive QR pass card */
  shopName?: string;
  discountLabel?: string;
  minBill?: number;
  validTillLabel?: string;
  passTierLabel?: string;
  immersive?: boolean;
}

export function QrCodeDisplay({
  code,
  qrPayload,
  size = 176,
  used = false,
  onCopied,
  shopName,
  discountLabel,
  minBill,
  validTillLabel,
  passTierLabel,
  immersive = false,
}: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(24);
  const [scannerBoost, setScannerBoost] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload, {
      width: Math.max(size * 2, 520),
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: used ? '#a8a29e' : '#16121e',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) {
          setDataUrl(url);
        }
      })
      .catch((err) => {
        console.error('QR generation failed:', err);
      });

    return () => {
      active = false;
    };
  }, [qrPayload, size, used]);

  useEffect(() => {
    if (used || !immersive) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 30 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [used, immersive]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopied?.(code);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  };

  if (scannerBoost && dataUrl && !used) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="High-brightness counter scanner view"
        className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-white p-6 text-[#16121E]"
      >
        <button
          type="button"
          onClick={() => setScannerBoost(false)}
          aria-label="Exit high-brightness scanner view"
          className="absolute right-5 top-5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-stone-200 bg-stone-100 text-stone-800 hover:bg-stone-200"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
          <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          High-Contrast Counter Scan
        </span>

        {shopName && (
          <p className="mt-3 text-sm font-bold text-stone-600">{shopName}</p>
        )}
        {discountLabel && (
          <p className="mt-0.5 text-2xl font-extrabold text-[#16121E]">
            {discountLabel}
          </p>
        )}

        <div className="mt-6 rounded-3xl border-4 border-[#16121E] bg-white p-4 shadow-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={dataUrl}
            alt={`High-contrast QR code for ${code}`}
            width={260}
            height={260}
          />
        </div>

        <p className="font-mono-code mt-5 text-2xl font-extrabold tracking-[0.15em] text-[#16121E]">
          {code}
        </p>

        <button
          type="button"
          onClick={() => setScannerBoost(false)}
          className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#16121E] px-6 text-sm font-bold text-white"
        >
          Done Scanning
        </button>
      </div>
    );
  }

  if (immersive) {
    const progressPct = Math.round((secondsLeft / 30) * 100);
    return (
      <div className="space-y-4">
        {/* Page 7 Immersive Dark Counter Pass Card */}
        <div className="relative overflow-hidden rounded-[22px] border border-[#292338] bg-[#120F18] p-5 text-white shadow-[var(--shadow-md)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 h-48 w-64 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#FF8A2B]/35 to-[#FF3D68]/25 blur-3xl"
          />

          <div className="relative flex flex-col items-center text-center">
            <div className="flex w-full items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Show at counter
              </span>

              {!used && dataUrl && (
                <button
                  type="button"
                  onClick={() => setScannerBoost(true)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-white/20"
                >
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  <span>Brighten</span>
                </button>
              )}
            </div>

            {shopName && (
              <p className="mt-3 text-xs font-semibold text-stone-300">
                {shopName}
              </p>
            )}
            {discountLabel && (
              <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-white">
                {discountLabel}
              </p>
            )}

            {/* Rainbow-bordered crisp white QR container */}
            <div className="mt-4 rounded-2xl p-[3px] brand-gradient shadow-[var(--shadow-glow)]">
              <div className="relative rounded-[13px] bg-white p-3">
                {dataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={dataUrl}
                    alt={`QR code for coupon ${code}`}
                    width={size}
                    height={size}
                    className={used ? 'opacity-40 grayscale' : ''}
                  />
                ) : (
                  <div
                    style={{ width: size, height: size }}
                    className="animate-pulse rounded-lg bg-stone-200"
                  />
                )}
                {used && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-[13px] bg-white/75">
                    <span className="rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-extrabold tracking-widest text-red-600">
                      REDEEMED
                    </span>
                  </div>
                )}
              </div>
            </div>

            <p className="font-mono-code mt-4 text-lg font-bold tracking-[0.12em] text-white">
              {code}
            </p>

            {!used && (
              <div className="mt-3 flex w-full max-w-[260px] items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="brand-gradient h-full rounded-full transition-all duration-1000"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="tabular-nums text-[11px] font-semibold text-stone-400">
                  live · 0:{String(secondsLeft).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 3 Counter Info Pills (matching Page 7 bottom) */}
        {(minBill !== undefined || validTillLabel || passTierLabel) && (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-2.5">
              <p className="text-xs font-extrabold text-[var(--color-text)] tabular-nums">
                {minBill && minBill > 0 ? `₹${minBill}+` : 'No min'}
              </p>
              <p className="text-[10px] font-medium text-[var(--color-text-muted)]">
                min bill
              </p>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-2.5">
              <p className="truncate text-xs font-extrabold text-[var(--color-text)]">
                {validTillLabel ?? 'Active'}
              </p>
              <p className="text-[10px] font-medium text-[var(--color-text-muted)]">
                valid till
              </p>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-2.5">
              <p className="truncate text-xs font-extrabold text-[var(--color-text)]">
                {passTierLabel ?? 'Single'}
              </p>
              <p className="text-[10px] font-medium text-[var(--color-text-muted)]">
                your pass
              </p>
            </div>
          </div>
        )}

        {/* Copy & Download */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-bold text-[var(--color-text)] transition hover:border-[var(--color-brand)]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[var(--color-savings)]" aria-hidden="true" />
                <span>Copied Code</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Code</span>
              </>
            )}
          </button>

          {dataUrl && !used && (
            <a
              href={dataUrl}
              download={`pass-${code}.png`}
              aria-label={`Download QR pass ${code}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[var(--color-text)] px-4 text-xs font-bold text-[var(--color-bg)] transition hover:opacity-90"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Save QR</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="rounded-2xl p-[2.5px] brand-gradient shadow-[var(--shadow-sm)]">
        <div className="relative rounded-[14px] bg-white p-3">
          {dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={dataUrl}
              alt={`QR code for coupon ${code}`}
              width={size}
              height={size}
              loading="lazy"
              className={used ? 'opacity-45 grayscale' : ''}
            />
          ) : (
            <div
              style={{ width: size, height: size }}
              className="animate-pulse rounded-[var(--radius-sm)] bg-stone-200"
            />
          )}
          {used && (
            <div className="absolute inset-0 flex items-center justify-center rounded-[14px] bg-white/75">
              <span className="rounded-[var(--radius-sm)] border border-red-300 bg-white px-2.5 py-1 text-xs font-bold tracking-widest text-red-600">
                REDEEMED
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex w-full items-center justify-between gap-2">
        <span className="font-mono-code rounded-[var(--radius-sm)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3 py-2 text-sm font-bold tracking-wider text-[var(--color-text)]">
          {code}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy coupon code ${code}`}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-text-secondary)] transition duration-150 hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]"
          >
            {copied ? (
              <>
                <Check
                  className="h-4 w-4 text-[var(--color-savings)]"
                  aria-hidden="true"
                />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          {dataUrl && !used && (
            <>
              <button
                type="button"
                onClick={() => setScannerBoost(true)}
                aria-label="Brighten QR for counter scanner"
                title="Brighten QR for counter scanner"
                className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
              >
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href={dataUrl}
                download={`pass-${code}.png`}
                aria-label={`Download QR pass ${code}`}
                className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition duration-150 hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
