import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import {
  getDb,
  queryOne,
  type ShopRow,
  type UserRole,
  type UserRow,
} from './db.ts';
import {
  getAppSecret,
  timingSafeHexEqual,
  type PortalType,
} from './otp-crypto.ts';

export type { PortalType };
export {
  generateSixDigitOtp,
  hashOtpCode,
  normalizePhone,
  timingSafeHexEqual,
} from './otp-crypto.ts';

export const SESSION_COOKIE_NAMES: Record<PortalType, string> = {
  CUSTOMER: 'sp_customer_session',
  OWNER: 'sp_owner_session',
  CASHIER: 'sp_cashier_session',
};

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const OWNER_SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export function getOwnerCredentialVersion(): string {
  const email = (process.env.OWNER_EMAIL ?? '').trim().toLowerCase();
  const secret = (
    process.env.OWNER_PASSWORD_HASH ??
    process.env.OWNER_PASSWORD ??
    ''
  ).trim();
  if (!email || !secret) {
    return 'unconfigured';
  }
  return crypto
    .createHash('sha256')
    .update(`${email}:${secret}`)
    .digest('hex')
    .slice(0, 16);
}

interface SessionTokenPayload {
  uid: number;
  role: UserRole;
  portal: PortalType;
  shopId: number | null;
  cv?: string;
  exp: number;
}

export function createSessionToken(payload: Omit<SessionTokenPayload, 'exp'>): string {
  const ttl =
    payload.portal === 'OWNER'
      ? OWNER_SESSION_TTL_SECONDS
      : SESSION_TTL_SECONDS;
  const fullPayload: SessionTokenPayload = {
    ...payload,
    cv:
      payload.portal === 'OWNER'
        ? payload.cv ?? getOwnerCredentialVersion()
        : undefined,
    exp: Math.floor(Date.now() / 1000) + ttl,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', getAppSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string,
  expectedPortal: PortalType
): SessionTokenPayload | null {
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
    .update(encoded)
    .digest('base64url');

  if (!timingSafeHexEqual(sig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionTokenPayload;
    if (
      typeof parsed.uid !== 'number' ||
      parsed.portal !== expectedPortal ||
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

export interface AuthenticatedSession {
  user: UserRow;
  shop: ShopRow | null;
}

export async function getPortalSession(
  portal: PortalType
): Promise<AuthenticatedSession | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(SESSION_COOKIE_NAMES[portal]);
  if (!cookie?.value) {
    return null;
  }

  const payload = verifySessionToken(cookie.value, portal);
  if (!payload) {
    return null;
  }

  const db = await getDb();
  const user = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
    payload.uid,
  ]);

  if (!user) {
    return null;
  }

  if (portal === 'OWNER') {
    if (user.role !== 'OWNER') {
      return null;
    }
    if (
      process.env.OWNER_EMAIL?.trim() &&
      payload.cv !== getOwnerCredentialVersion()
    ) {
      return null;
    }
  }
  if (portal === 'CASHIER' && user.role !== 'CASHIER' && user.role !== 'OWNER') {
    return null;
  }

  const targetShopId = payload.shopId ?? user.shop_id;
  let shop: ShopRow | null = null;
  if (targetShopId !== null) {
    const shopRow = await queryOne<ShopRow>(
      db,
      'SELECT * FROM shops WHERE id = ?',
      [targetShopId]
    );
    if (shopRow) {
      shop = shopRow;
    }
  }

  if (portal === 'CASHIER') {
    if (!shop) {
      return null;
    }
    const allowed =
      user.role === 'OWNER'
        ? shop.owner_user_id === user.id || user.shop_id === shop.id
        : user.role === 'CASHIER' && user.shop_id === shop.id;
    if (!allowed) {
      return null;
    }
  }

  return { user, shop };
}

export async function setPortalSessionCookie(
  portal: PortalType,
  user: UserRow,
  overrideShopId?: number | null
): Promise<void> {
  const cookieStore = await cookies();
  const token = createSessionToken({
    uid: user.id,
    role: user.role,
    portal,
    shopId: overrideShopId !== undefined ? overrideShopId : user.shop_id,
  });

  const reqHeaders = await headers();
  const forwardedProto = reqHeaders.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const originHeader = reqHeaders.get('origin') ?? '';
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? '').trim();
  const isHttps =
    forwardedProto === 'https' ||
    originHeader.startsWith('https://') ||
    appUrl.startsWith('https://');

  cookieStore.set(SESSION_COOKIE_NAMES[portal], token, {
    httpOnly: true,
    sameSite: portal === 'OWNER' ? 'strict' : 'lax',
    secure: process.env.NODE_ENV === 'production' && isHttps,
    path: '/',
    maxAge: portal === 'OWNER' ? OWNER_SESSION_TTL_SECONDS : SESSION_TTL_SECONDS,
  });
}

export async function clearPortalSessionCookie(portal: PortalType): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAMES[portal]);
}
