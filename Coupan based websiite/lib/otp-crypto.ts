import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type PortalType = 'CUSTOMER' | 'OWNER' | 'CASHIER';

const globalForSecret = globalThis as unknown as {
  __slicePerkSecret?: string;
};

export function getAppSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  if (globalForSecret.__slicePerkSecret) {
    return globalForSecret.__slicePerkSecret;
  }

  const secretPath = path.join(process.cwd(), '.data', '.session-secret');
  try {
    if (fs.existsSync(secretPath)) {
      const existing = fs.readFileSync(secretPath, 'utf8').trim();
      if (existing.length >= 32) {
        globalForSecret.__slicePerkSecret = existing;
        return existing;
      }
    }
  } catch {
    // Ignore read issues and generate fresh secret
  }

  const generated = crypto.randomBytes(32).toString('hex');
  try {
    fs.mkdirSync(path.dirname(secretPath), { recursive: true });
    fs.writeFileSync(secretPath, generated, { mode: 0o600 });
  } catch {
    // In memory-only/test environments keep in process memory
  }
  globalForSecret.__slicePerkSecret = generated;
  return generated;
}

export function normalizePhone(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s()-]/g, '');
  if (!cleaned) {
    return null;
  }

  if (cleaned.startsWith('+')) {
    const digits = cleaned.slice(1);
    if (!/^\d{10,15}$/.test(digits)) {
      return null;
    }
    return `+${digits}`;
  }

  if (!/^\d{10,15}$/.test(cleaned)) {
    return null;
  }

  if (cleaned.length === 10) {
    return `+91${cleaned}`;
  }

  return `+${cleaned}`;
}

export function hashOtpCode(phone: string, code: string): string {
  return crypto
    .createHmac('sha256', getAppSecret())
    .update(`otp:${phone}:${code}`)
    .digest('hex');
}

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, 'utf8');
  const bBuf = Buffer.from(bHex, 'utf8');
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function normalizeEmail(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned || cleaned.length > 160) {
    return null;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) {
    return false;
  }
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function signEphemeralPayload(
  payload: Record<string, unknown>,
  ttlSeconds: number
): string {
  const full = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(full), 'utf8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', getAppSecret())
    .update(`eph:${encoded}`)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyEphemeralPayload<T extends Record<string, unknown>>(
  token: string
): T | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encoded, sig] = parts;
  if (!encoded || !sig) {
    return null;
  }
  const expectedSig = crypto
    .createHmac('sha256', getAppSecret())
    .update(`eph:${encoded}`)
    .digest('base64url');
  if (!timingSafeHexEqual(sig, expectedSig)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as T & { exp?: number };
    if (
      typeof parsed.exp !== 'number' ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
