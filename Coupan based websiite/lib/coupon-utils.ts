import type { DiscountType } from './db.ts';

const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function randomInt(maxExclusive: number): number {
  const bytes = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  let value = 0;
  do {
    globalThis.crypto.getRandomValues(bytes);
    value = bytes[0];
  } while (value >= limit);
  return value % maxExclusive;
}

export function generateCouponCode(prefix = 'PZ'): string {
  const cleanPrefix =
    prefix
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4) || 'PZ';

  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return `${cleanPrefix}-${suffix}`;
}

export function generateQrToken(code: string): string {
  const bytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(bytes);
  const nonce = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `SP:${code}:${nonce}`;
}

export function buildQrPayload(code: string, shopSlug: string, qrToken: string): string {
  return JSON.stringify({
    v: 1,
    code,
    shop: shopSlug,
    token: qrToken,
  });
}

export interface ParsedScanInput {
  code: string;
  token?: string;
  shopSlug?: string;
}

export function parseScannedPayload(rawInput: string): ParsedScanInput {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { code: '' };
  }

  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        code?: unknown;
        token?: unknown;
        shop?: unknown;
      };
      const code =
        typeof parsed.code === 'string' ? parsed.code.trim().toUpperCase() : '';
      const token =
        typeof parsed.token === 'string' ? parsed.token.trim() : undefined;
      const shopSlug =
        typeof parsed.shop === 'string' ? parsed.shop.trim() : undefined;
      return { code, token, shopSlug };
    } catch {
      // Fall through to string extraction
    }
  }

  if (trimmed.toUpperCase().startsWith('SP:')) {
    const parts = trimmed.split(':');
    const code = (parts[1] ?? '').trim().toUpperCase();
    return { code, token: trimmed };
  }

  const match = trimmed.toUpperCase().match(/[A-Z0-9]{2,4}-[A-Z0-9]{4,8}/);
  if (match) {
    return { code: match[0] };
  }

  return { code: trimmed.toUpperCase() };
}

export function isIsoExpired(validUntilIso: string, now = new Date()): boolean {
  const expiry = new Date(validUntilIso);
  if (Number.isNaN(expiry.getTime())) {
    return true;
  }
  return expiry.getTime() < now.getTime();
}

export interface DiscountCalculation {
  valid: boolean;
  reason?: string;
  originalBill: number;
  discountAmount: number;
  finalBill: number;
}

export function calculateDiscount(
  billAmount: number,
  discountType: DiscountType,
  discountValue: number,
  minBill: number
): DiscountCalculation {
  if (!Number.isFinite(billAmount) || billAmount <= 0) {
    return {
      valid: false,
      reason: 'Enter a valid bill amount greater than 0.',
      originalBill: 0,
      discountAmount: 0,
      finalBill: 0,
    };
  }

  const originalBill = Math.round(billAmount * 100) / 100;

  if (minBill > 0 && originalBill < minBill) {
    return {
      valid: false,
      reason: `Minimum bill of ${minBill} is required for this offer.`,
      originalBill,
      discountAmount: 0,
      finalBill: originalBill,
    };
  }

  let discountAmount = 0;
  if (discountType === 'PERCENT') {
    discountAmount = Math.round(((originalBill * discountValue) / 100) * 100) / 100;
  } else {
    discountAmount = Math.min(originalBill, discountValue);
  }

  const finalBill = Math.max(
    0,
    Math.round((originalBill - discountAmount) * 100) / 100
  );

  return {
    valid: true,
    originalBill,
    discountAmount,
    finalBill,
  };
}

export function maskPhone(
  phone: string | null | undefined,
  email?: string | null
): string {
  if (phone && phone.length > 0) {
    if (phone.length <= 6) {
      return phone;
    }
    return `${phone.slice(0, 4)}••••${phone.slice(-3)}`;
  }
  if (email) {
    const [local, domain] = email.split('@');
    if (local && domain) {
      return `${local.slice(0, 2)}•••@${domain}`;
    }
    return email;
  }
  return 'Verified user';
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const GOOGLE_AUTH_ERRORS: Record<string, string> = {
  google_cancelled: 'Google sign-in was cancelled or timed out. Please try again.',
  google_state_mismatch: 'Security verification failed during Google sign-in. Please retry.',
  google_not_configured:
    'Google OAuth credentials are not configured in .env.local yet.',
  google_token_failed:
    'Could not exchange Google authorization code. Check your Client ID and Secret.',
  google_profile_failed: 'Could not read your Google profile.',
  google_email_unverified:
    'Your Google account does not have a verified email address.',
  google_callback_error:
    'An unexpected error occurred during Google sign-in.',
};

export function formatGoogleAuthError(
  code: string | null | undefined
): string | null {
  if (!code) return null;
  return (
    GOOGLE_AUTH_ERRORS[code] ??
    'Sign-in could not be completed. Please try another method.'
  );
}

export function normalizeSafeMapsUrl(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (trimmed.length > 500) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function buildGoogleMapsDirectionsUrl(params: {
  name?: string | null;
  address?: string | null;
  mapsUrl?: string | null;
}): string {
  const safe = normalizeSafeMapsUrl(params.mapsUrl);
  if (safe) {
    return safe;
  }
  const cleanName = params.name?.trim() ?? '';
  const cleanAddress = params.address?.trim() ?? '';
  const parts = [cleanName, cleanAddress].filter(Boolean);
  if (cleanAddress && !cleanAddress.toLowerCase().includes('bahadurgarh')) {
    parts.push('Bahadurgarh, Haryana');
  }
  const query = parts.join(', ') || 'Bahadurgarh, Haryana';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
