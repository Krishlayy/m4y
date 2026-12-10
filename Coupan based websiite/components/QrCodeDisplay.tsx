'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download } from 'lucide-react';

interface QrCodeDisplayProps {
  code: string;
  qrPayload: string;
  size?: number;
  used?: boolean;
  onCopied?: (code: string) => void;
}

export function QrCodeDisplay({
  code,
  qrPayload,
  size = 168,
  used = false,
  onCopied,
}: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: used ? '#a8a29e' : '#1c1917',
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

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-3">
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
            className="animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]"
          />
        )}
        {used && (
          <div className="absolute inset-0 flex items-center justify-center rounded-[var(--radius-md)] bg-white/50">
            <span className="rounded-[var(--radius-sm)] border border-[var(--color-expired-border)] bg-white px-2.5 py-1 text-xs font-bold tracking-widest text-[var(--color-expired)]">
              REDEEMED
            </span>
          </div>
        )}
      </div>

      <div className="flex w-full items-center justify-between gap-2">
        <span className="rounded-[var(--radius-sm)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3 py-2 font-mono text-sm font-bold tracking-wider text-[var(--color-text)]">
          {code}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy coupon code ${code}`}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-3 text-xs font-semibold text-[var(--color-text-secondary)] transition duration-150 hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]"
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
            <a
              href={dataUrl}
              download={`pass-${code}.png`}
              aria-label={`Download QR pass ${code}`}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] transition duration-150 hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
