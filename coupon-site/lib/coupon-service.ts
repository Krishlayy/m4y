import crypto from 'node:crypto';
import {
  generateSixDigitOtp,
  hashOtpCode,
  hashPassword,
  normalizeEmail,
  normalizePhone,
  timingSafeHexEqual,
  verifyPassword,
  type PortalType,
} from './otp-crypto.ts';
import {
  buildQrPayload,
  calculateDiscount,
  formatShortDate,
  generateCouponCode,
  generateQrToken,
  isIsoExpired,
  maskPhone,
  normalizeSafeMapsUrl,
  parseScannedPayload,
} from './coupon-utils.ts';
import type {
  ContactMessageRow,
  CouponRow,
  DiscountType,
  InValue,
  OfferRow,
  OfferStatus,
  OrderType,
  PaymentOrderRow,
  PlanType,
  RedemptionOutcome,
  ShopRow,
  UserRow,
} from './db.ts';
import { getDb, queryAll, queryOne, runSql } from './db.ts';
import {
  createCashfreeOrder,
  fetchCashfreeOrderStatus,
  getCashfreeConfig,
} from './cashfree.ts';
import { dispatchOtpSms } from './sms.ts';

function buildReferralCode(name: string): string {
  const prefix =
    name
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 3) || 'USR';
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `SP${prefix}${suffix}`;
}

export function hasCustomerCompletedProfile(user: Pick<UserRow, 'name' | 'phone' | 'profile_completed'>): boolean {
  const cleanName = (user.name ?? '').trim();
  const hasName = cleanName.length >= 2 && cleanName !== 'Guest Customer';
  const hasPhone = Boolean(user.phone && user.phone.trim().length >= 10);
  return hasName && hasPhone && user.profile_completed !== 0;
}

export function isPlanCurrentlyActive(user: Pick<UserRow, 'active_plan' | 'plan_expires_at'>): boolean {
  if (user.active_plan !== 'MONTHLY' && user.active_plan !== 'YEARLY') {
    return false;
  }
  if (!user.plan_expires_at) {
    return false;
  }
  return !isIsoExpired(user.plan_expires_at);
}

export class ServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = 'BAD_REQUEST') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function requestOtpChallenge(params: {
  phone: string;
  portal: PortalType | 'ONBOARD';
  shopCode?: string;
}): Promise<{ phone: string; expiresInSeconds: number; demoOtp?: string }> {
  const normalizedPhone = normalizePhone(params.phone);
  if (!normalizedPhone) {
    throw new ServiceError(
      'Enter a valid 10 to 15 digit phone number.',
      400,
      'INVALID_PHONE'
    );
  }

  const db = await getDb();

  if (params.portal === 'ONBOARD') {
    const existing = await queryOne<UserRow>(
      db,
      'SELECT * FROM users WHERE phone = ?',
      [normalizedPhone]
    );
    if (existing && existing.shop_id !== null) {
      throw new ServiceError(
        'This phone number already manages or belongs to a shop. Sign in instead.',
        409,
        'PHONE_ALREADY_ASSIGNED'
      );
    }
  }

  if (params.portal === 'OWNER') {
    const existing = await queryOne<UserRow>(
      db,
      'SELECT * FROM users WHERE phone = ?',
      [normalizedPhone]
    );
    if (!existing || existing.role !== 'OWNER') {
      throw new ServiceError(
        'No shop owner account found for this phone number.',
        404,
        'OWNER_NOT_FOUND'
      );
    }
  }

  if (params.portal === 'CASHIER') {
    const shopCode = params.shopCode?.trim().toUpperCase();
    if (!shopCode) {
      throw new ServiceError(
        'Shop code is required to sign into the outlet terminal.',
        400,
        'SHOP_CODE_REQUIRED'
      );
    }
    const shop = await queryOne<ShopRow>(
      db,
      'SELECT * FROM shops WHERE shop_code = ?',
      [shopCode]
    );
    if (!shop) {
      throw new ServiceError(
        'Shop code not recognized (e.g. MARIO-PIZZA-01).',
        404,
        'SHOP_NOT_FOUND'
      );
    }
    const staff = await queryOne<UserRow>(
      db,
      'SELECT * FROM users WHERE phone = ?',
      [normalizedPhone]
    );
    const isAuthorized =
      !!staff &&
      ((staff.role === 'OWNER' &&
        (shop.owner_user_id === staff.id || staff.shop_id === shop.id)) ||
        (staff.role === 'CASHIER' && staff.shop_id === shop.id));
    if (!isAuthorized) {
      throw new ServiceError(
        'This phone number is not authorized for the selected shop.',
        403,
        'STAFF_UNAUTHORIZED'
      );
    }
  }

  const code = generateSixDigitOtp();
  const codeHash = hashOtpCode(normalizedPhone, code);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 5 * 60 * 1000).toISOString();

  await runSql(
    db,
    `INSERT INTO otp_challenges (phone, code_hash, expires_at, attempts, created_at)
     VALUES (?, ?, ?, 0, ?)`,
    [normalizedPhone, codeHash, expiresAt, now.toISOString()]
  );

  void dispatchOtpSms({
    phone: normalizedPhone,
    code,
    portal: params.portal,
  });

  const hideDemoOtp = process.env.HIDE_DEMO_OTP === '1';

  return {
    phone: normalizedPhone,
    expiresInSeconds: 300,
    ...(hideDemoOtp ? {} : { demoOtp: code }),
  };
}

export async function verifyOtpChallenge(params: {
  phone: string;
  code: string;
  name?: string;
  portal: PortalType;
  shopCode?: string;
}): Promise<{ user: UserRow; shop: ShopRow | null }> {
  const normalizedPhone = normalizePhone(params.phone);
  if (!normalizedPhone) {
    throw new ServiceError('Invalid phone number.', 400, 'INVALID_PHONE');
  }

  const trimmedCode = params.code.trim();
  if (!/^\d{6}$/.test(trimmedCode)) {
    throw new ServiceError('Enter the 6-digit OTP code.', 400, 'INVALID_OTP_FORMAT');
  }

  const db = await getDb();
  const now = new Date();
  const tx = await db.transaction('write');

  try {
    const challenge = await queryOne<{
      id: number;
      phone: string;
      code_hash: string;
      expires_at: string;
      attempts: number;
    }>(
      tx,
      `SELECT * FROM otp_challenges
       WHERE phone = ? AND consumed_at IS NULL
       ORDER BY id DESC LIMIT 1`,
      [normalizedPhone]
    );

    if (!challenge) {
      await tx.rollback();
      throw new ServiceError(
        'No active OTP found. Request a new code.',
        400,
        'OTP_NOT_FOUND'
      );
    }

    if (isIsoExpired(challenge.expires_at, now)) {
      await tx.rollback();
      throw new ServiceError(
        'This OTP has expired. Request a new code.',
        401,
        'OTP_EXPIRED'
      );
    }

    if (challenge.attempts >= 5) {
      await tx.rollback();
      throw new ServiceError(
        'Too many invalid attempts. Request a new OTP.',
        429,
        'OTP_LOCKED'
      );
    }

    const candidateHash = hashOtpCode(normalizedPhone, trimmedCode);
    if (!timingSafeHexEqual(candidateHash, challenge.code_hash)) {
      await runSql(
        tx,
        'UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?',
        [challenge.id]
      );
      await tx.commit();
      throw new ServiceError('Incorrect OTP code.', 401, 'OTP_MISMATCH');
    }

    await runSql(
      tx,
      'UPDATE otp_challenges SET consumed_at = ? WHERE id = ?',
      [now.toISOString(), challenge.id]
    );

    let user = await queryOne<UserRow>(tx, 'SELECT * FROM users WHERE phone = ?', [
      normalizedPhone,
    ]);

    if (params.portal === 'CUSTOMER') {
      const cleanName = params.name?.trim();
      if (!user) {
        const refCode = buildReferralCode(cleanName || 'Customer');
        const hasRealName = Boolean(cleanName && cleanName !== 'Guest Customer');
        const insertRes = await runSql(
          tx,
          `INSERT INTO users (phone, name, role, shop_id, referral_code, profile_completed, created_at)
           VALUES (?, ?, 'CUSTOMER', NULL, ?, ?, ?)`,
          [
            normalizedPhone,
            cleanName || 'Guest Customer',
            refCode,
            hasRealName ? 1 : 0,
            now.toISOString(),
          ]
        );
        user = await queryOne<UserRow>(tx, 'SELECT * FROM users WHERE id = ?', [
          insertRes.lastInsertRowid,
        ]);
      } else if (cleanName && user.name === 'Guest Customer') {
        await runSql(
          tx,
          'UPDATE users SET name = ?, profile_completed = 1 WHERE id = ?',
          [cleanName, user.id]
        );
        user = await queryOne<UserRow>(tx, 'SELECT * FROM users WHERE id = ?', [
          user.id,
        ]);
      }

      if (!user) {
        throw new ServiceError('User lookup failed.', 500);
      }

      await tx.commit();
      return { user, shop: null };
    }

    if (params.portal === 'OWNER') {
      if (!user || user.role !== 'OWNER' || user.shop_id === null) {
        await tx.rollback();
        throw new ServiceError(
          'No shop owner account found for this phone number.',
          403,
          'OWNER_UNAUTHORIZED'
        );
      }
      const shop = await queryOne<ShopRow>(
        tx,
        'SELECT * FROM shops WHERE id = ?',
        [user.shop_id]
      );
      if (!shop) {
        await tx.rollback();
        throw new ServiceError('Associated shop not found.', 404, 'SHOP_NOT_FOUND');
      }
      await tx.commit();
      return { user, shop };
    }

    const shopCode = params.shopCode?.trim().toUpperCase();
    if (!shopCode) {
      await tx.rollback();
      throw new ServiceError('Shop code is required.', 400, 'SHOP_CODE_REQUIRED');
    }
    const shop = await queryOne<ShopRow>(
      tx,
      'SELECT * FROM shops WHERE shop_code = ?',
      [shopCode]
    );
    if (!shop) {
      await tx.rollback();
      throw new ServiceError('Invalid shop code.', 404, 'SHOP_NOT_FOUND');
    }

    const isAuthorized =
      !!user &&
      ((user.role === 'OWNER' &&
        (shop.owner_user_id === user.id || user.shop_id === shop.id)) ||
        (user.role === 'CASHIER' && user.shop_id === shop.id));
    if (!isAuthorized || !user) {
      await tx.rollback();
      throw new ServiceError(
        'This account is not authorized for the selected shop.',
        403,
        'STAFF_UNAUTHORIZED'
      );
    }

    await tx.commit();
    return { user, shop };
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Already rolled back or committed
    }
    throw err;
  }
}

function parseAuthIdentifier(raw: string):
  | { kind: 'email'; value: string }
  | { kind: 'phone'; value: string } {
  const trimmed = raw.trim();
  if (trimmed.includes('@')) {
    const email = normalizeEmail(trimmed);
    if (!email) {
      throw new ServiceError('Enter a valid email address.', 400, 'INVALID_EMAIL');
    }
    return { kind: 'email', value: email };
  }
  const phone = normalizePhone(trimmed);
  if (!phone) {
    throw new ServiceError(
      'Enter a valid email address or 10–15 digit phone number.',
      400,
      'INVALID_IDENTIFIER'
    );
  }
  return { kind: 'phone', value: phone };
}

function validatePasswordStrength(password: string): void {
  if (password.length < 8 || password.length > 128) {
    throw new ServiceError(
      'Password must be between 8 and 128 characters.',
      400,
      'WEAK_PASSWORD'
    );
  }
}

export async function registerCustomerWithPassword(params: {
  identifier: string;
  password: string;
  name: string;
}): Promise<UserRow> {
  const idInfo = parseAuthIdentifier(params.identifier);
  validatePasswordStrength(params.password);
  const cleanName = params.name.trim() || 'Guest Customer';
  if (cleanName.length < 2 || cleanName.length > 60) {
    throw new ServiceError('Name must be 2–60 characters.', 400);
  }

  const db = await getDb();
  const existing = await queryOne<UserRow>(
    db,
    idInfo.kind === 'email'
      ? 'SELECT * FROM users WHERE email = ?'
      : 'SELECT * FROM users WHERE phone = ?',
    [idInfo.value]
  );

  if (existing) {
    throw new ServiceError(
      'An account with this email or phone already exists. Sign in instead.',
      409,
      'ACCOUNT_EXISTS'
    );
  }

  const pwdHash = hashPassword(params.password);
  const now = new Date().toISOString();
  const refCode = buildReferralCode(cleanName);
  const profileCompleted =
    idInfo.kind === 'phone' && cleanName !== 'Guest Customer' ? 1 : 0;
  const res = await runSql(
    db,
    `INSERT INTO users (phone, email, password_hash, name, role, shop_id, referral_code, profile_completed, created_at)
     VALUES (?, ?, ?, ?, 'CUSTOMER', NULL, ?, ?, ?)`,
    [
      idInfo.kind === 'phone' ? idInfo.value : null,
      idInfo.kind === 'email' ? idInfo.value : null,
      pwdHash,
      cleanName,
      refCode,
      profileCompleted,
      now,
    ]
  );

  const created = await queryOne<UserRow>(
    db,
    'SELECT * FROM users WHERE id = ?',
    [res.lastInsertRowid]
  );
  if (!created) {
    throw new ServiceError('User creation failed.', 500);
  }
  return created;
}

export async function loginWithPassword(params: {
  identifier: string;
  password: string;
  portal: PortalType;
  shopCode?: string;
}): Promise<{ user: UserRow; shop: ShopRow | null }> {
  const idInfo = parseAuthIdentifier(params.identifier);
  if (!params.password) {
    throw new ServiceError('Password is required.', 400, 'PASSWORD_REQUIRED');
  }

  const db = await getDb();
  const user = await queryOne<UserRow>(
    db,
    idInfo.kind === 'email'
      ? 'SELECT * FROM users WHERE email = ?'
      : 'SELECT * FROM users WHERE phone = ?',
    [idInfo.value]
  );

  if (
    !user ||
    !user.password_hash ||
    !verifyPassword(params.password, user.password_hash)
  ) {
    throw new ServiceError(
      'Invalid credentials. Check your email/phone and password.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  if (params.portal === 'CUSTOMER') {
    return { user, shop: null };
  }

  if (params.portal === 'OWNER') {
    if (user.role !== 'OWNER' || user.shop_id === null) {
      throw new ServiceError(
        'This account is not registered as a restaurant owner.',
        403,
        'OWNER_UNAUTHORIZED'
      );
    }
    const shop = await queryOne<ShopRow>(
      db,
      'SELECT * FROM shops WHERE id = ?',
      [user.shop_id]
    );
    if (!shop) {
      throw new ServiceError('Associated shop not found.', 404, 'SHOP_NOT_FOUND');
    }
    return { user, shop };
  }

  const shopCode = params.shopCode?.trim().toUpperCase();
  if (!shopCode) {
    throw new ServiceError('Outlet code is required.', 400, 'SHOP_CODE_REQUIRED');
  }
  const shop = await queryOne<ShopRow>(
    db,
    'SELECT * FROM shops WHERE shop_code = ?',
    [shopCode]
  );
  if (!shop) {
    throw new ServiceError('Invalid outlet code.', 404, 'SHOP_NOT_FOUND');
  }
  const isAuthorized =
    (user.role === 'OWNER' &&
      (shop.owner_user_id === user.id || user.shop_id === shop.id)) ||
    (user.role === 'CASHIER' && user.shop_id === shop.id);
  if (!isAuthorized) {
    throw new ServiceError(
      'This account is not authorized for the selected outlet.',
      403,
      'STAFF_UNAUTHORIZED'
    );
  }

  return { user, shop };
}

export async function registerNewShopWithPassword(params: {
  identifier: string;
  password: string;
  ownerName: string;
  shopName: string;
  category: string;
  tagline: string;
  address: string;
  shopCode?: string;
}): Promise<{ user: UserRow; shop: ShopRow }> {
  const idInfo = parseAuthIdentifier(params.identifier);
  validatePasswordStrength(params.password);
  const ownerName = params.ownerName.trim();
  const shopName = params.shopName.trim();
  const category = params.category.trim() || 'Restaurant & Dining';
  const tagline = params.tagline.trim() || 'Neighborhood curated offers';
  const address = params.address.trim();

  if (ownerName.length < 2 || ownerName.length > 60) {
    throw new ServiceError('Owner name must be 2–60 characters.', 400);
  }
  if (shopName.length < 3 || shopName.length > 80) {
    throw new ServiceError('Restaurant name must be 3–80 characters.', 400);
  }
  if (address.length < 4 || address.length > 140) {
    throw new ServiceError('Address must be 4–140 characters.', 400);
  }

  const db = await getDb();
  const existing = await queryOne<UserRow>(
    db,
    idInfo.kind === 'email'
      ? 'SELECT * FROM users WHERE email = ?'
      : 'SELECT * FROM users WHERE phone = ?',
    [idInfo.value]
  );

  if (existing && existing.shop_id !== null) {
    throw new ServiceError(
      'This email or phone already belongs to a shop account. Sign in instead.',
      409,
      'ACCOUNT_EXISTS'
    );
  }

  const pwdHash = hashPassword(params.password);
  const now = new Date().toISOString();
  const tx = await db.transaction('write');

  try {
    const baseSlug =
      shopName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32) || 'shop';
    const suffix = Math.floor(100 + Math.random() * 900);
    const slug = `${baseSlug}-${suffix}`;

    let shopCode = params.shopCode
      ? params.shopCode
          .toUpperCase()
          .replace(/[^A-Z0-9-]/g, '')
          .slice(0, 20)
      : '';
    if (shopCode) {
      const codeConflict = await queryOne<{ id: number }>(
        tx,
        'SELECT id FROM shops WHERE shop_code = ?',
        [shopCode]
      );
      if (codeConflict) {
        await tx.rollback();
        throw new ServiceError(
          `Outlet code "${shopCode}" is already in use.`,
          409,
          'SHOP_CODE_EXISTS'
        );
      }
    } else {
      const codePrefix =
        baseSlug
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .slice(0, 6) || 'SHOP';
      shopCode = `${codePrefix}-${suffix}`;
    }

    const shopRes = await runSql(
      tx,
      `INSERT INTO shops (slug, name, category, tagline, address, shop_code, owner_user_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`,
      [slug, shopName, category, tagline, address, shopCode, now]
    );
    const shopId = shopRes.lastInsertRowid;

    let userId: number;
    if (existing) {
      await runSql(
        tx,
        `UPDATE users SET name = ?, password_hash = ?, role = 'OWNER', shop_id = ? WHERE id = ?`,
        [ownerName, pwdHash, shopId, existing.id]
      );
      userId = existing.id;
    } else {
      const uRes = await runSql(
        tx,
        `INSERT INTO users (phone, email, password_hash, name, role, shop_id, created_at)
         VALUES (?, ?, ?, ?, 'OWNER', ?, ?)`,
        [
          idInfo.kind === 'phone' ? idInfo.value : null,
          idInfo.kind === 'email' ? idInfo.value : null,
          pwdHash,
          ownerName,
          shopId,
          now,
        ]
      );
      userId = uRes.lastInsertRowid;
    }

    await runSql(tx, 'UPDATE shops SET owner_user_id = ? WHERE id = ?', [
      userId,
      shopId,
    ]);

    const user = await queryOne<UserRow>(tx, 'SELECT * FROM users WHERE id = ?', [
      userId,
    ]);
    const shop = await queryOne<ShopRow>(tx, 'SELECT * FROM shops WHERE id = ?', [
      shopId,
    ]);

    if (!user || !shop) {
      throw new ServiceError('Shop onboarding failed.', 500);
    }

    await tx.commit();
    return { user, shop };
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Ignore rollback errors
    }
    throw err;
  }
}

export async function authenticateGoogleCustomer(params: {
  googleSub: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}): Promise<UserRow> {
  const email = normalizeEmail(params.email);
  if (!email) {
    throw new ServiceError('Google account did not provide a valid email.', 400);
  }

  const db = await getDb();
  const now = new Date().toISOString();

  const bySub = await queryOne<UserRow>(
    db,
    'SELECT * FROM users WHERE google_sub = ?',
    [params.googleSub]
  );
  if (bySub) {
    return bySub;
  }

  const byEmail = await queryOne<UserRow>(
    db,
    'SELECT * FROM users WHERE email = ?',
    [email]
  );
  if (byEmail) {
    await runSql(
      db,
      `UPDATE users SET google_sub = ?, avatar_url = COALESCE(?, avatar_url) WHERE id = ?`,
      [params.googleSub, params.avatarUrl ?? null, byEmail.id]
    );
    const updated = await queryOne<UserRow>(
      db,
      'SELECT * FROM users WHERE id = ?',
      [byEmail.id]
    );
    if (!updated) {
      throw new ServiceError('Google user update failed.', 500);
    }
    return updated;
  }

  const displayName = params.name.trim() || 'Customer';
  const refCode = buildReferralCode(displayName);
  const res = await runSql(
    db,
    `INSERT INTO users (phone, email, google_sub, avatar_url, name, role, shop_id, referral_code, profile_completed, created_at)
     VALUES (NULL, ?, ?, ?, ?, 'CUSTOMER', NULL, ?, 0, ?)`,
    [
      email,
      params.googleSub,
      params.avatarUrl ?? null,
      displayName,
      refCode,
      now,
    ]
  );

  const created = await queryOne<UserRow>(
    db,
    'SELECT * FROM users WHERE id = ?',
    [res.lastInsertRowid]
  );
  if (!created) {
    throw new ServiceError('Google user creation failed.', 500);
  }
  return created;
}

export async function findOrLinkGoogleOwner(params: {
  googleSub: string;
  email: string;
  avatarUrl?: string | null;
}): Promise<{ user: UserRow; shop: ShopRow } | null> {
  const email = normalizeEmail(params.email);
  if (!email) {
    return null;
  }
  const db = await getDb();

  let user = await queryOne<UserRow>(
    db,
    'SELECT * FROM users WHERE google_sub = ?',
    [params.googleSub]
  );

  if (!user) {
    user = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE email = ?', [
      email,
    ]);
    if (user) {
      await runSql(
        db,
        `UPDATE users SET google_sub = ?, avatar_url = COALESCE(?, avatar_url) WHERE id = ?`,
        [params.googleSub, params.avatarUrl ?? null, user.id]
      );
      user = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
        user.id,
      ]);
    }
  }

  if (!user || user.role !== 'OWNER' || user.shop_id === null) {
    return null;
  }

  const shop = await queryOne<ShopRow>(db, 'SELECT * FROM shops WHERE id = ?', [
    user.shop_id,
  ]);
  if (!shop) {
    return null;
  }

  return { user, shop };
}

export async function registerNewShopWithGoogle(params: {
  googleSub: string;
  email: string;
  ownerName: string;
  avatarUrl?: string | null;
  shopName: string;
  category: string;
  tagline: string;
  address: string;
  shopCode?: string;
}): Promise<{ user: UserRow; shop: ShopRow }> {
  const email = normalizeEmail(params.email);
  if (!email) {
    throw new ServiceError('Valid Google email is required.', 400);
  }
  const ownerName = params.ownerName.trim() || 'Merchant Owner';
  const shopName = params.shopName.trim();
  const category = params.category.trim() || 'Restaurant & Dining';
  const tagline = params.tagline.trim() || 'Neighborhood curated offers';
  const address = params.address.trim();

  if (shopName.length < 3 || shopName.length > 80) {
    throw new ServiceError('Restaurant name must be 3–80 characters.', 400);
  }
  if (address.length < 4 || address.length > 140) {
    throw new ServiceError('Address must be 4–140 characters.', 400);
  }

  const db = await getDb();
  const now = new Date().toISOString();
  const tx = await db.transaction('write');

  try {
    const existing = await queryOne<UserRow>(
      tx,
      'SELECT * FROM users WHERE google_sub = ? OR email = ?',
      [params.googleSub, email]
    );

    if (existing && existing.shop_id !== null) {
      await tx.rollback();
      throw new ServiceError(
        'This Google account already owns a restaurant.',
        409,
        'ACCOUNT_EXISTS'
      );
    }

    const baseSlug =
      shopName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32) || 'shop';
    const suffix = Math.floor(100 + Math.random() * 900);
    const slug = `${baseSlug}-${suffix}`;
    const codePrefix =
      baseSlug
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 6) || 'SHOP';
    const shopCode = params.shopCode?.trim()
      ? params.shopCode
          .toUpperCase()
          .replace(/[^A-Z0-9-]/g, '')
          .slice(0, 20)
      : `${codePrefix}-${suffix}`;

    const shopRes = await runSql(
      tx,
      `INSERT INTO shops (slug, name, category, tagline, address, shop_code, owner_user_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`,
      [slug, shopName, category, tagline, address, shopCode, now]
    );
    const shopId = shopRes.lastInsertRowid;

    let userId: number;
    if (existing) {
      await runSql(
        tx,
        `UPDATE users SET google_sub = ?, avatar_url = COALESCE(?, avatar_url), name = ?, role = 'OWNER', shop_id = ? WHERE id = ?`,
        [
          params.googleSub,
          params.avatarUrl ?? null,
          ownerName,
          shopId,
          existing.id,
        ]
      );
      userId = existing.id;
    } else {
      const uRes = await runSql(
        tx,
        `INSERT INTO users (phone, email, google_sub, avatar_url, name, role, shop_id, created_at)
         VALUES (NULL, ?, ?, ?, ?, 'OWNER', ?, ?)`,
        [
          email,
          params.googleSub,
          params.avatarUrl ?? null,
          ownerName,
          shopId,
          now,
        ]
      );
      userId = uRes.lastInsertRowid;
    }

    await runSql(tx, 'UPDATE shops SET owner_user_id = ? WHERE id = ?', [
      userId,
      shopId,
    ]);

    const user = await queryOne<UserRow>(tx, 'SELECT * FROM users WHERE id = ?', [
      userId,
    ]);
    const shop = await queryOne<ShopRow>(tx, 'SELECT * FROM shops WHERE id = ?', [
      shopId,
    ]);

    if (!user || !shop) {
      throw new ServiceError('Google onboarding failed.', 500);
    }

    await tx.commit();
    return { user, shop };
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Ignore rollback errors
    }
    throw err;
  }
}

export interface ShopDirectoryItem {
  id: number;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  imageUrl: string | null;
  address: string;
  mapsUrl: string | null;
  shopCode: string;
  totalOffers: number;
  isTopRated: boolean;
  topRatedRank: number | null;
  rating: number;
}

export async function listShopsDirectory(params?: {
  q?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}): Promise<{
  shops: ShopDirectoryItem[];
  categories: string[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const db = await getDb();
  const page = Math.max(1, Math.floor(params?.page ?? 1));
  const pageSize = Math.min(50, Math.max(1, Math.floor(params?.pageSize ?? 24)));
  const offset = (page - 1) * pageSize;

  const clauses: string[] = [];
  const args: InValue[] = [];

  const q = params?.q?.trim();
  if (q) {
    const pattern = `%${q}%`;
    clauses.push('(name LIKE ? OR address LIKE ? OR category LIKE ?)');
    args.push(pattern, pattern, pattern);
  }

  const category = params?.category?.trim();
  if (category && category !== 'ALL') {
    clauses.push('category = ?');
    args.push(category);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';

  const totalRow = await queryOne<{ count: number }>(
    db,
    `SELECT COUNT(*) AS count FROM shops ${whereSql}`,
    args
  );

  const rows = await queryAll<{
    id: number;
    slug: string;
    name: string;
    category: string;
    tagline: string;
    description: string;
    image_url: string | null;
    address: string;
    maps_url: string | null;
    shop_code: string;
    total_offers: number;
    is_top_rated: number;
    top_rated_rank: number | null;
    rating: number;
  }>(
    db,
    `SELECT id, slug, name, category, tagline, description, image_url, address, maps_url, shop_code, total_offers,
            is_top_rated, top_rated_rank, rating
     FROM shops
     ${whereSql}
     ORDER BY is_top_rated DESC, COALESCE(top_rated_rank, 9999) ASC, id ASC
     LIMIT ? OFFSET ?`,
    [...args, pageSize, offset]
  );

  const catRows = await queryAll<{ category: string }>(
    db,
    'SELECT DISTINCT category FROM shops ORDER BY category ASC'
  );

  const total = totalRow?.count ?? 0;
  return {
    shops: rows.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      category: s.category,
      tagline: s.tagline,
      description: s.description ?? '',
      imageUrl: s.image_url ?? null,
      address: s.address,
      mapsUrl: s.maps_url ?? null,
      shopCode: s.shop_code,
      totalOffers: s.total_offers,
      isTopRated: s.is_top_rated === 1,
      topRatedRank: s.top_rated_rank ?? null,
      rating: typeof s.rating === 'number' ? s.rating : 4.8,
    })),
    categories: catRows.map((c) => c.category),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function registerNewShopWithOtp(params: {
  phone: string;
  code: string;
  ownerName: string;
  shopName: string;
  category: string;
  tagline: string;
  address: string;
  shopCode?: string;
}): Promise<{ user: UserRow; shop: ShopRow }> {
  const normalizedPhone = normalizePhone(params.phone);
  if (!normalizedPhone) {
    throw new ServiceError('Invalid phone number.', 400, 'INVALID_PHONE');
  }
  const trimmedCode = params.code.trim();
  if (!/^\d{6}$/.test(trimmedCode)) {
    throw new ServiceError('Enter the 6-digit OTP code.', 400, 'INVALID_OTP_FORMAT');
  }

  const db = await getDb();
  const now = new Date();

  const tx = await db.transaction('write');
  try {
    const challenge = await queryOne<{
      id: number;
      code_hash: string;
      expires_at: string;
      attempts: number;
    }>(
      tx,
      `SELECT * FROM otp_challenges
       WHERE phone = ? AND consumed_at IS NULL
       ORDER BY id DESC LIMIT 1`,
      [normalizedPhone]
    );

    if (!challenge) {
      await tx.rollback();
      throw new ServiceError(
        'No active OTP found. Request a new code.',
        400,
        'OTP_NOT_FOUND'
      );
    }
    if (isIsoExpired(challenge.expires_at, now)) {
      await tx.rollback();
      throw new ServiceError(
        'This OTP has expired. Request a new code.',
        401,
        'OTP_EXPIRED'
      );
    }
    if (challenge.attempts >= 5) {
      await tx.rollback();
      throw new ServiceError(
        'Too many invalid attempts. Request a new OTP.',
        429,
        'OTP_LOCKED'
      );
    }

    const candidateHash = hashOtpCode(normalizedPhone, trimmedCode);
    if (!timingSafeHexEqual(candidateHash, challenge.code_hash)) {
      await runSql(
        tx,
        'UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?',
        [challenge.id]
      );
      await tx.commit();
      throw new ServiceError('Incorrect OTP code.', 401, 'OTP_MISMATCH');
    }

    await runSql(
      tx,
      'UPDATE otp_challenges SET consumed_at = ? WHERE id = ?',
      [now.toISOString(), challenge.id]
    );
    await tx.commit();
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Ignore rollback errors
    }
    throw err;
  }

  const created = await registerNewShop({
    phone: normalizedPhone,
    ownerName: params.ownerName,
    shopName: params.shopName,
    category: params.category,
    tagline: params.tagline,
    address: params.address,
  });

  if (params.shopCode?.trim()) {
    const cleanCode = params.shopCode
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, 20);
    if (cleanCode.length >= 4) {
      const conflict = await queryOne<{ id: number }>(
        db,
        'SELECT id FROM shops WHERE shop_code = ? AND id != ?',
        [cleanCode, created.shop.id]
      );
      if (!conflict) {
        await runSql(db, 'UPDATE shops SET shop_code = ? WHERE id = ?', [
          cleanCode,
          created.shop.id,
        ]);
        const refreshed = await queryOne<ShopRow>(
          db,
          'SELECT * FROM shops WHERE id = ?',
          [created.shop.id]
        );
        if (refreshed) {
          return { user: created.user, shop: refreshed };
        }
      }
    }
  }

  return { user: created.user, shop: created.shop };
}

export async function registerNewShop(params: {
  phone: string;
  ownerName: string;
  shopName: string;
  category: string;
  tagline: string;
  address: string;
}): Promise<{ user: UserRow; shop: ShopRow }> {
  const normalizedPhone = normalizePhone(params.phone);
  if (!normalizedPhone) {
    throw new ServiceError('Enter a valid phone number.', 400, 'INVALID_PHONE');
  }
  const ownerName = params.ownerName.trim();
  const shopName = params.shopName.trim();
  const category = params.category.trim() || 'Dining & Retail';
  const tagline = params.tagline.trim() || 'Neighborhood curated offers';
  const address = params.address.trim();

  if (ownerName.length < 2 || ownerName.length > 60) {
    throw new ServiceError('Owner name must be 2–60 characters.', 400);
  }
  if (shopName.length < 3 || shopName.length > 80) {
    throw new ServiceError('Shop name must be 3–80 characters.', 400);
  }
  if (address.length < 4 || address.length > 140) {
    throw new ServiceError('Shop address must be 4–140 characters.', 400);
  }

  const db = await getDb();
  const now = new Date().toISOString();
  const tx = await db.transaction('write');

  try {
    const existingUser = await queryOne<UserRow>(
      tx,
      'SELECT * FROM users WHERE phone = ?',
      [normalizedPhone]
    );
    if (existingUser && existingUser.shop_id !== null) {
      await tx.rollback();
      throw new ServiceError(
        'This phone number is already linked to a shop account.',
        409,
        'PHONE_ALREADY_ASSIGNED'
      );
    }

    const baseSlug =
      shopName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32) || 'shop';
    const suffix = Math.floor(100 + Math.random() * 900);
    const slug = `${baseSlug}-${suffix}`;
    const shopCodePrefix = baseSlug
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
    const shopCode = `${shopCodePrefix || 'SHOP'}-${suffix}`;

    const shopRes = await runSql(
      tx,
      `INSERT INTO shops (slug, name, category, tagline, address, shop_code, owner_user_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`,
      [slug, shopName, category, tagline, address, shopCode, now]
    );
    const shopId = shopRes.lastInsertRowid;

    let user: UserRow | undefined;
    if (existingUser) {
      await runSql(
        tx,
        `UPDATE users SET name = ?, role = 'OWNER', shop_id = ? WHERE id = ?`,
        [ownerName, shopId, existingUser.id]
      );
      user = await queryOne<UserRow>(tx, 'SELECT * FROM users WHERE id = ?', [
        existingUser.id,
      ]);
    } else {
      const userRes = await runSql(
        tx,
        `INSERT INTO users (phone, name, role, shop_id, created_at)
         VALUES (?, ?, 'OWNER', ?, ?)`,
        [normalizedPhone, ownerName, shopId, now]
      );
      user = await queryOne<UserRow>(tx, 'SELECT * FROM users WHERE id = ?', [
        userRes.lastInsertRowid,
      ]);
    }

    if (!user) {
      throw new ServiceError('Owner creation failed.', 500);
    }

    await runSql(tx, 'UPDATE shops SET owner_user_id = ? WHERE id = ?', [
      user.id,
      shopId,
    ]);

    const shop = await queryOne<ShopRow>(tx, 'SELECT * FROM shops WHERE id = ?', [
      shopId,
    ]);
    if (!shop) {
      throw new ServiceError('Shop creation failed.', 500);
    }

    await tx.commit();
    return { user, shop };
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Ignore rollback errors
    }
    throw err;
  }
}

export interface PublicOfferView {
  id: number;
  shopId: number;
  shopName: string;
  shopSlug: string;
  shopCategory: string;
  shopTagline: string;
  shopDescription: string;
  shopImageUrl: string | null;
  shopAddress: string;
  shopMapsUrl: string | null;
  title: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minBill: number;
  price: number;
  codePrefix: string;
  validUntil: string;
  maxCoupons: number;
  issuedCount: number;
  remainingCoupons: number;
  status: OfferStatus;
  collectedCoupon: {
    code: string;
    status: string;
    qrPayload: string;
    issuedAt: string;
  } | null;
}

export interface PaginatedOffersResult {
  offers: PublicOfferView[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  totalActiveShops: number;
}

export async function listPublicOffersPaginated(params?: {
  customerUserId?: number;
  q?: string;
  shopSlug?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedOffersResult> {
  const db = await getDb();
  const page = Math.max(1, Math.floor(params?.page ?? 1));
  const pageSize = Math.min(48, Math.max(1, Math.floor(params?.pageSize ?? 12)));
  const offset = (page - 1) * pageSize;
  const nowIso = new Date().toISOString();

  const clauses: string[] = [`o.status = 'ACTIVE'`, `o.valid_until >= ?`];
  const args: InValue[] = [nowIso];

  const shopSlug = params?.shopSlug?.trim();
  if (shopSlug && shopSlug !== 'ALL') {
    clauses.push('s.slug = ?');
    args.push(shopSlug);
  }

  const category = params?.category?.trim();
  if (category && category !== 'ALL') {
    clauses.push('s.category = ?');
    args.push(category);
  }

  const q = params?.q?.trim();
  if (q) {
    const pattern = `%${q}%`;
    clauses.push('(o.title LIKE ? OR s.name LIKE ? OR s.address LIKE ?)');
    args.push(pattern, pattern, pattern);
  }

  const whereSql = `WHERE ${clauses.join(' AND ')}`;

  const totalRow = await queryOne<{ count: number }>(
    db,
    `SELECT COUNT(*) AS count
     FROM offers o
     JOIN shops s ON s.id = o.shop_id
     ${whereSql}`,
    args
  );

  const shopsCountRow = await queryOne<{ count: number }>(
    db,
    'SELECT COUNT(*) AS count FROM shops'
  );

  const rows = await queryAll<
    OfferRow & {
      shop_name: string;
      shop_slug: string;
      shop_category: string;
      shop_tagline: string;
      shop_description: string;
      shop_image_url: string | null;
      shop_address: string;
      shop_maps_url: string | null;
    }
  >(
    db,
    `SELECT o.*, s.name AS shop_name, s.slug AS shop_slug, s.category AS shop_category,
            s.tagline AS shop_tagline, s.description AS shop_description,
            s.image_url AS shop_image_url, s.address AS shop_address,
            s.maps_url AS shop_maps_url
     FROM offers o
     JOIN shops s ON s.id = o.shop_id
     ${whereSql}
     ORDER BY o.id ASC
     LIMIT ? OFFSET ?`,
    [...args, pageSize, offset]
  );

  const couponByOffer = new Map<
    number,
    { code: string; status: string; qr_token: string; issued_at: string }
  >();

  if (params?.customerUserId && rows.length > 0) {
    const offerIds = rows.map((r) => r.id);
    const placeholders = offerIds.map(() => '?').join(',');
    const userCoupons = await queryAll<{
      offer_id: number;
      code: string;
      status: string;
      qr_token: string;
      issued_at: string;
    }>(
      db,
      `SELECT offer_id, code, status, qr_token, issued_at
       FROM coupons
       WHERE customer_user_id = ? AND offer_id IN (${placeholders})`,
      [params.customerUserId, ...offerIds]
    );

    for (const c of userCoupons) {
      couponByOffer.set(c.offer_id, c);
    }
  }

  const total = totalRow?.count ?? 0;
  return {
    offers: rows.map((row) => {
      const existing = couponByOffer.get(row.id);
      return {
        id: row.id,
        shopId: row.shop_id,
        shopName: row.shop_name,
        shopSlug: row.shop_slug,
        shopCategory: row.shop_category,
        shopTagline: row.shop_tagline,
        shopDescription: row.shop_description ?? '',
        shopImageUrl: row.shop_image_url ?? null,
        shopAddress: row.shop_address,
        shopMapsUrl: row.shop_maps_url ?? null,
        title: row.title,
        description: row.description,
        discountType: row.discount_type,
        discountValue: row.discount_value,
        minBill: row.min_bill,
        price: typeof row.price === 'number' ? row.price : 29,
        codePrefix: row.code_prefix,
        validUntil: row.valid_until,
        maxCoupons: row.max_coupons,
        issuedCount: row.issued_count,
        remainingCoupons: Math.max(0, row.max_coupons - row.issued_count),
        status: row.status,
        collectedCoupon: existing
          ? {
              code: existing.code,
              status: existing.status,
              qrPayload: buildQrPayload(existing.code, row.shop_slug, existing.qr_token),
              issuedAt: existing.issued_at,
            }
          : null,
      };
    }),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    totalActiveShops: shopsCountRow?.count ?? 0,
  };
}

export async function listPublicOffers(
  customerUserId?: number
): Promise<PublicOfferView[]> {
  const res = await listPublicOffersPaginated({
    customerUserId,
    page: 1,
    pageSize: 24,
  });
  return res.offers;
}

export interface CustomerCouponView {
  id: number;
  code: string;
  qrPayload: string;
  status: 'ACTIVE' | 'USED' | 'EXPIRED';
  issuedAt: string;
  expiresAt: string;
  redeemedAt: string | null;
  originalBill: number | null;
  discountAmount: number | null;
  finalBill: number | null;
  offerId: number;
  offerTitle: string;
  offerDescription: string;
  discountType: DiscountType;
  discountValue: number;
  minBill: number;
  shopId: number;
  shopName: string;
  shopSlug: string;
  shopAddress: string;
}

export async function listCustomerCoupons(
  customerUserId: number
): Promise<CustomerCouponView[]> {
  const db = await getDb();
  const rows = await queryAll<
    CouponRow & {
      offer_title: string;
      offer_description: string;
      discount_type: DiscountType;
      discount_value: number;
      min_bill: number;
      shop_name: string;
      shop_slug: string;
      shop_address: string;
    }
  >(
    db,
    `SELECT c.*,
            o.title AS offer_title, o.description AS offer_description,
            o.discount_type, o.discount_value, o.min_bill,
            s.name AS shop_name, s.slug AS shop_slug, s.address AS shop_address
     FROM coupons c
     JOIN offers o ON o.id = c.offer_id
     JOIN shops s ON s.id = c.shop_id
     WHERE c.customer_user_id = ?
     ORDER BY c.issued_at DESC, c.id DESC
     LIMIT 100`,
    [customerUserId]
  );

  const now = new Date();
  return rows.map((r) => {
    const effectiveStatus =
      r.status === 'ACTIVE' && isIsoExpired(r.expires_at, now)
        ? 'EXPIRED'
        : r.status;

    return {
      id: r.id,
      code: r.code,
      qrPayload: buildQrPayload(r.code, r.shop_slug, r.qr_token),
      status: effectiveStatus,
      issuedAt: r.issued_at,
      expiresAt: r.expires_at,
      redeemedAt: r.redeemed_at,
      originalBill: r.original_bill,
      discountAmount: r.discount_amount,
      finalBill: r.final_bill,
      offerId: r.offer_id,
      offerTitle: r.offer_title,
      offerDescription: r.offer_description,
      discountType: r.discount_type,
      discountValue: r.discount_value,
      minBill: r.min_bill,
      shopId: r.shop_id,
      shopName: r.shop_name,
      shopSlug: r.shop_slug,
      shopAddress: r.shop_address,
    };
  });
}

async function issueCouponOnExecutor(
  tx: Parameters<Parameters<typeof import('./db.ts').withTransaction>[0]>[0],
  params: {
    customerUserId: number;
    offerId: number;
    now: Date;
  }
): Promise<{ coupon: CustomerCouponView; alreadyCollected: boolean }> {
  const { now } = params;
  const offer = await queryOne<
    OfferRow & {
      shop_name: string;
      shop_slug: string;
      shop_address: string;
    }
  >(
    tx,
    `SELECT o.*, s.name AS shop_name, s.slug AS shop_slug, s.address AS shop_address
     FROM offers o
     JOIN shops s ON s.id = o.shop_id
     WHERE o.id = ?`,
    [params.offerId]
  );

  if (!offer) {
    throw new ServiceError('Offer not found.', 404, 'OFFER_NOT_FOUND');
  }

  if (offer.status !== 'ACTIVE') {
    throw new ServiceError('This offer is currently paused.', 400, 'OFFER_PAUSED');
  }

  if (isIsoExpired(offer.valid_until, now)) {
    throw new ServiceError('This offer has expired.', 400, 'OFFER_EXPIRED');
  }

  const existing = await queryOne<CouponRow>(
    tx,
    `SELECT * FROM coupons WHERE offer_id = ? AND customer_user_id = ?`,
    [offer.id, params.customerUserId]
  );

  if (existing) {
    return {
      alreadyCollected: true,
      coupon: {
        id: existing.id,
        code: existing.code,
        qrPayload: buildQrPayload(existing.code, offer.shop_slug, existing.qr_token),
        status:
          existing.status === 'ACTIVE' && isIsoExpired(existing.expires_at, now)
            ? 'EXPIRED'
            : existing.status,
        issuedAt: existing.issued_at,
        expiresAt: existing.expires_at,
        redeemedAt: existing.redeemed_at,
        originalBill: existing.original_bill,
        discountAmount: existing.discount_amount,
        finalBill: existing.final_bill,
        offerId: offer.id,
        offerTitle: offer.title,
        offerDescription: offer.description,
        discountType: offer.discount_type,
        discountValue: offer.discount_value,
        minBill: offer.min_bill,
        shopId: offer.shop_id,
        shopName: offer.shop_name,
        shopSlug: offer.shop_slug,
        shopAddress: offer.shop_address,
      },
    };
  }

  if (offer.issued_count >= offer.max_coupons) {
    throw new ServiceError(
      `All ${offer.max_coupons} coupons for this offer have been collected.`,
      409,
      'OFFER_EXHAUSTED'
    );
  }

  let code = '';
  let qrToken = '';

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidateCode = generateCouponCode(offer.code_prefix);
    const existsCode = await queryOne<{ id: number }>(
      tx,
      'SELECT id FROM coupons WHERE code = ?',
      [candidateCode]
    );
    if (!existsCode) {
      code = candidateCode;
      qrToken = generateQrToken(candidateCode);
      break;
    }
  }

  if (!code) {
    throw new ServiceError(
      'Could not allocate a unique coupon code. Please retry.',
      500,
      'CODE_GEN_FAILED'
    );
  }

  const issuedAt = now.toISOString();
  const insertRes = await runSql(
    tx,
    `INSERT INTO coupons (
      code, qr_token, offer_id, shop_id, customer_user_id,
      status, issued_at, expires_at
    ) VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?)`,
    [
      code,
      qrToken,
      offer.id,
      offer.shop_id,
      params.customerUserId,
      issuedAt,
      offer.valid_until,
    ]
  );
  const insertedId = insertRes.lastInsertRowid;

  const updatedOffer = await runSql(
    tx,
    `UPDATE offers
     SET issued_count = issued_count + 1
     WHERE id = ? AND issued_count < max_coupons`,
    [offer.id]
  );

  if (updatedOffer.rowsAffected !== 1) {
    throw new ServiceError(
      'Offer coupon limit reached.',
      409,
      'OFFER_EXHAUSTED'
    );
  }

  await runSql(
    tx,
    `UPDATE shops SET total_issued = total_issued + 1 WHERE id = ?`,
    [offer.shop_id]
  );

  return {
    alreadyCollected: false,
    coupon: {
      id: insertedId,
      code,
      qrPayload: buildQrPayload(code, offer.shop_slug, qrToken),
      status: 'ACTIVE',
      issuedAt,
      expiresAt: offer.valid_until,
      redeemedAt: null,
      originalBill: null,
      discountAmount: null,
      finalBill: null,
      offerId: offer.id,
      offerTitle: offer.title,
      offerDescription: offer.description,
      discountType: offer.discount_type,
      discountValue: offer.discount_value,
      minBill: offer.min_bill,
      shopId: offer.shop_id,
      shopName: offer.shop_name,
      shopSlug: offer.shop_slug,
      shopAddress: offer.shop_address,
    },
  };
}

export async function collectCouponForCustomer(params: {
  customerUserId: number;
  offerId: number;
}): Promise<{ coupon: CustomerCouponView; alreadyCollected: boolean }> {
  const db = await getDb();
  const now = new Date();
  const tx = await db.transaction('write');

  try {
    const result = await issueCouponOnExecutor(tx, {
      customerUserId: params.customerUserId,
      offerId: params.offerId,
      now,
    });
    await tx.commit();
    return result;
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Ignore if already committed/rolled back
    }
    throw err;
  }
}

export interface CouponValidationResult {
  valid: boolean;
  outcome: RedemptionOutcome | 'VALID';
  reason: string;
  code: string;
  coupon?: {
    id: number;
    code: string;
    offerTitle: string;
    discountType: DiscountType;
    discountValue: number;
    minBill: number;
    expiresAt: string;
    customerName: string;
    customerPhoneMasked: string;
    shopName: string;
  };
  billPreview?: {
    valid: boolean;
    reason?: string;
    originalBill: number;
    discountAmount: number;
    finalBill: number;
  };
}

export async function checkCouponAtCounter(params: {
  rawInput: string;
  shopId: number;
  billAmount?: number;
}): Promise<CouponValidationResult> {
  const parsed = parseScannedPayload(params.rawInput);
  if (!parsed.code) {
    return {
      valid: false,
      outcome: 'REJECTED_NOT_FOUND',
      reason: 'Coupon rejected: Enter or scan a valid coupon code.',
      code: '',
    };
  }

  const db = await getDb();
  // Indexed B-tree lookup on UNIQUE coupons(code) — O(log N) even across millions of coupons
  const row = await queryOne<
    CouponRow & {
      offer_title: string;
      discount_type: DiscountType;
      discount_value: number;
      min_bill: number;
      offer_status: OfferStatus;
      customer_name: string;
      customer_phone: string | null;
      customer_email: string | null;
      shop_name: string;
    }
  >(
    db,
    `SELECT c.*, o.title AS offer_title, o.discount_type, o.discount_value,
            o.min_bill, o.status AS offer_status,
            u.name AS customer_name, u.phone AS customer_phone, u.email AS customer_email,
            s.name AS shop_name
     FROM coupons c
     JOIN offers o ON o.id = c.offer_id
     JOIN users u ON u.id = c.customer_user_id
     JOIN shops s ON s.id = c.shop_id
     WHERE c.code = ?`,
    [parsed.code]
  );

  if (!row) {
    return {
      valid: false,
      outcome: 'REJECTED_NOT_FOUND',
      reason: `Coupon rejected: Code "${parsed.code}" is fake or does not exist.`,
      code: parsed.code,
    };
  }

  if (parsed.token && parsed.token !== row.qr_token) {
    return {
      valid: false,
      outcome: 'REJECTED_NOT_FOUND',
      reason: 'Coupon rejected: QR signature mismatch.',
      code: parsed.code,
    };
  }

  if (row.shop_id !== params.shopId) {
    return {
      valid: false,
      outcome: 'REJECTED_WRONG_SHOP',
      reason: `Coupon rejected: Issued for "${row.shop_name}", not this outlet.`,
      code: row.code,
    };
  }

  if (row.status === 'USED') {
    const usedDate = row.redeemed_at ? formatShortDate(row.redeemed_at) : 'earlier';
    return {
      valid: false,
      outcome: 'REJECTED_ALREADY_USED',
      reason: `Coupon rejected: Already redeemed (${usedDate}). Single-use only.`,
      code: row.code,
    };
  }

  const now = new Date();
  if (row.status === 'EXPIRED' || isIsoExpired(row.expires_at, now)) {
    return {
      valid: false,
      outcome: 'REJECTED_EXPIRED',
      reason: `Coupon rejected: Expired on ${formatShortDate(row.expires_at)}.`,
      code: row.code,
    };
  }

  if (row.offer_status !== 'ACTIVE') {
    return {
      valid: false,
      outcome: 'REJECTED_EXPIRED',
      reason: 'Coupon rejected: This offer has been paused by the owner.',
      code: row.code,
    };
  }

  const billPreview =
    typeof params.billAmount === 'number'
      ? calculateDiscount(
          params.billAmount,
          row.discount_type,
          row.discount_value,
          row.min_bill
        )
      : undefined;

  return {
    valid: true,
    outcome: 'VALID',
    reason: 'Coupon is valid and ready to apply.',
    code: row.code,
    coupon: {
      id: row.id,
      code: row.code,
      offerTitle: row.offer_title,
      discountType: row.discount_type,
      discountValue: row.discount_value,
      minBill: row.min_bill,
      expiresAt: row.expires_at,
      customerName: row.customer_name,
      customerPhoneMasked: maskPhone(row.customer_phone, row.customer_email),
      shopName: row.shop_name,
    },
    billPreview,
  };
}

export interface RedemptionExecutionResult {
  redeemed: boolean;
  outcome: RedemptionOutcome;
  reason: string;
  code: string;
  receipt?: {
    couponCode: string;
    offerTitle: string;
    discountLabel: string;
    originalBill: number;
    discountAmount: number;
    finalBill: number;
    redeemedAt: string;
    customerName: string;
    customerPhoneMasked: string;
    shopName: string;
  };
}

export async function redeemCouponAtCounter(params: {
  rawInput: string;
  shopId: number;
  cashierUserId: number;
  billAmount: number;
}): Promise<RedemptionExecutionResult> {
  const parsed = parseScannedPayload(params.rawInput);
  const db = await getDb();
  const now = new Date();
  const nowIso = now.toISOString();
  const tx = await db.transaction('write');

  try {
    const recordRejection = async (
      outcome: Exclude<RedemptionOutcome, 'REDEEMED'>,
      reason: string,
      couponId: number | null = null,
      codeEntered = parsed.code || params.rawInput.slice(0, 80)
    ): Promise<RedemptionExecutionResult> => {
      await runSql(
        tx,
        `INSERT INTO redemption_attempts (
          code_entered, shop_id, cashier_user_id, coupon_id, outcome, reason, original_bill, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          codeEntered,
          params.shopId,
          params.cashierUserId,
          couponId,
          outcome,
          reason,
          Number.isFinite(params.billAmount) ? params.billAmount : null,
          nowIso,
        ]
      );
      await runSql(
        tx,
        `UPDATE shops SET total_blocked_attempts = total_blocked_attempts + 1 WHERE id = ?`,
        [params.shopId]
      );
      await tx.commit();
      return {
        redeemed: false,
        outcome,
        reason,
        code: parsed.code,
      };
    };

    if (!parsed.code) {
      return await recordRejection(
        'REJECTED_NOT_FOUND',
        'Coupon rejected: Empty or unreadable code.'
      );
    }

    const row = await queryOne<
      CouponRow & {
        offer_title: string;
        discount_type: DiscountType;
        discount_value: number;
        min_bill: number;
        offer_status: OfferStatus;
        customer_name: string;
        customer_phone: string | null;
        customer_email: string | null;
        shop_name: string;
      }
    >(
      tx,
      `SELECT c.*, o.title AS offer_title, o.discount_type, o.discount_value,
              o.min_bill, o.status AS offer_status,
              u.name AS customer_name, u.phone AS customer_phone, u.email AS customer_email,
              s.name AS shop_name
       FROM coupons c
       JOIN offers o ON o.id = c.offer_id
       JOIN users u ON u.id = c.customer_user_id
       JOIN shops s ON s.id = c.shop_id
       WHERE c.code = ?`,
      [parsed.code]
    );

    if (!row) {
      return await recordRejection(
        'REJECTED_NOT_FOUND',
        `Coupon rejected: Code "${parsed.code}" is fake or not found.`
      );
    }

    if (parsed.token && parsed.token !== row.qr_token) {
      return await recordRejection(
        'REJECTED_NOT_FOUND',
        'Coupon rejected: Invalid QR token signature.',
        row.id
      );
    }

    if (row.shop_id !== params.shopId) {
      return await recordRejection(
        'REJECTED_WRONG_SHOP',
        `Coupon rejected: Belongs to "${row.shop_name}", not this outlet.`,
        row.id
      );
    }

    if (row.status === 'USED') {
      return await recordRejection(
        'REJECTED_ALREADY_USED',
        `Coupon rejected: Already redeemed on ${formatShortDate(row.redeemed_at ?? nowIso)}. Can never be reused.`,
        row.id
      );
    }

    if (row.status === 'EXPIRED' || isIsoExpired(row.expires_at, now)) {
      if (row.status === 'ACTIVE') {
        await runSql(tx, `UPDATE coupons SET status = 'EXPIRED' WHERE id = ?`, [
          row.id,
        ]);
      }
      return await recordRejection(
        'REJECTED_EXPIRED',
        `Coupon rejected: Expired on ${formatShortDate(row.expires_at)}.`,
        row.id
      );
    }

    if (row.offer_status !== 'ACTIVE') {
      return await recordRejection(
        'REJECTED_EXPIRED',
        'Coupon rejected: This offer is paused by the owner.',
        row.id
      );
    }

    const calc = calculateDiscount(
      params.billAmount,
      row.discount_type,
      row.discount_value,
      row.min_bill
    );

    if (!calc.valid) {
      return await recordRejection(
        'REJECTED_INVALID_BILL',
        calc.reason ?? 'Invalid bill amount.',
        row.id
      );
    }

    // Atomic single-use transition: WHERE status = 'ACTIVE' prevents double redemption
    const updateRes = await runSql(
      tx,
      `UPDATE coupons
       SET status = 'USED',
           redeemed_at = ?,
           redeemed_by_user_id = ?,
           original_bill = ?,
           discount_amount = ?,
           final_bill = ?
       WHERE id = ? AND shop_id = ? AND status = 'ACTIVE'`,
      [
        nowIso,
        params.cashierUserId,
        calc.originalBill,
        calc.discountAmount,
        calc.finalBill,
        row.id,
        params.shopId,
      ]
    );

    if (updateRes.rowsAffected !== 1) {
      return await recordRejection(
        'REJECTED_ALREADY_USED',
        'Coupon rejected: Already redeemed. Can never be reused.',
        row.id
      );
    }

    await runSql(
      tx,
      `UPDATE offers SET redeemed_count = redeemed_count + 1 WHERE id = ?`,
      [row.offer_id]
    );

    await runSql(
      tx,
      `UPDATE shops
       SET total_redeemed = total_redeemed + 1,
           total_original_bill = ROUND(total_original_bill + ?, 2),
           total_discount_given = ROUND(total_discount_given + ?, 2),
           total_final_revenue = ROUND(total_final_revenue + ?, 2)
       WHERE id = ?`,
      [calc.originalBill, calc.discountAmount, calc.finalBill, params.shopId]
    );

    const discountLabel =
      row.discount_type === 'PERCENT'
        ? `${row.discount_value}% off`
        : `₹${row.discount_value} off`;

    const successReason = `${discountLabel} applied — Bill ₹${calc.originalBill} becomes ₹${calc.finalBill}`;

    await runSql(
      tx,
      `INSERT INTO redemption_attempts (
        code_entered, shop_id, cashier_user_id, coupon_id, outcome, reason,
        original_bill, discount_amount, final_bill, created_at
      ) VALUES (?, ?, ?, ?, 'REDEEMED', ?, ?, ?, ?, ?)`,
      [
        row.code,
        params.shopId,
        params.cashierUserId,
        row.id,
        successReason,
        calc.originalBill,
        calc.discountAmount,
        calc.finalBill,
        nowIso,
      ]
    );

    await tx.commit();

    return {
      redeemed: true,
      outcome: 'REDEEMED',
      reason: successReason,
      code: row.code,
      receipt: {
        couponCode: row.code,
        offerTitle: row.offer_title,
        discountLabel,
        originalBill: calc.originalBill,
        discountAmount: calc.discountAmount,
        finalBill: calc.finalBill,
        redeemedAt: nowIso,
        customerName: row.customer_name,
        customerPhoneMasked: maskPhone(row.customer_phone, row.customer_email),
        shopName: row.shop_name,
      },
    };
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Already rolled back or committed
    }
    throw err;
  }
}

export async function createOfferForShop(params: {
  shopId: number;
  ownerUserId: number;
  title: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minBill: number;
  price?: number;
  codePrefix: string;
  validUntil: string;
  maxCoupons: number;
}): Promise<OfferRow> {
  const title = params.title.trim();
  const description = params.description.trim();
  if (title.length < 3 || title.length > 80) {
    throw new ServiceError('Offer title must be 3–80 characters.', 400);
  }
  if (description.length < 5 || description.length > 240) {
    throw new ServiceError('Description must be 5–240 characters.', 400);
  }
  if (!Number.isInteger(params.discountValue) || params.discountValue <= 0) {
    throw new ServiceError('Discount value must be a positive whole number.', 400);
  }
  if (params.discountType === 'PERCENT' && params.discountValue > 95) {
    throw new ServiceError('Percentage discount cannot exceed 95%.', 400);
  }
  if (!Number.isInteger(params.minBill) || params.minBill < 0) {
    throw new ServiceError('Minimum bill must be 0 or greater.', 400);
  }
  if (
    !Number.isInteger(params.maxCoupons) ||
    params.maxCoupons < 1 ||
    params.maxCoupons > 100000
  ) {
    throw new ServiceError('Max coupons must be between 1 and 100,000.', 400);
  }

  let validUntilIso = params.validUntil.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(validUntilIso)) {
    validUntilIso = `${validUntilIso}T23:59:59.999Z`;
  }
  const parsedDate = new Date(validUntilIso);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
    throw new ServiceError('Valid until date must be in the future.', 400);
  }

  const cleanPrefix =
    params.codePrefix
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4) || 'PZ';

  const db = await getDb();
  const offerPrice =
    params.price !== undefined && Number.isFinite(params.price)
      ? Math.max(0, Math.min(10000, Math.round(params.price * 100) / 100))
      : 29;
  const now = new Date().toISOString();
  const tx = await db.transaction('write');

  try {
    const res = await runSql(
      tx,
      `INSERT INTO offers (
        shop_id, title, description, discount_type, discount_value, min_bill, price,
        code_prefix, valid_until, max_coupons, issued_count, redeemed_count,
        status, created_by_user_id, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'ACTIVE', ?, ?)`,
      [
        params.shopId,
        title,
        description,
        params.discountType,
        params.discountValue,
        params.minBill,
        offerPrice,
        cleanPrefix,
        parsedDate.toISOString(),
        params.maxCoupons,
        params.ownerUserId,
        now,
      ]
    );

    await runSql(
      tx,
      `UPDATE shops SET total_offers = total_offers + 1 WHERE id = ?`,
      [params.shopId]
    );

    const created = await queryOne<OfferRow>(
      tx,
      'SELECT * FROM offers WHERE id = ?',
      [res.lastInsertRowid]
    );
    if (!created) {
      throw new ServiceError('Offer creation failed.', 500);
    }

    await tx.commit();
    return created;
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Ignore rollback errors
    }
    throw err;
  }
}

export async function toggleOfferStatus(params: {
  offerId: number;
  shopId: number;
  status: OfferStatus;
}): Promise<OfferRow> {
  const db = await getDb();
  const res = await runSql(
    db,
    'UPDATE offers SET status = ? WHERE id = ? AND shop_id = ?',
    [params.status, params.offerId, params.shopId]
  );

  if (res.rowsAffected !== 1) {
    throw new ServiceError('Offer not found for your shop.', 404, 'OFFER_NOT_FOUND');
  }

  const updated = await queryOne<OfferRow>(
    db,
    'SELECT * FROM offers WHERE id = ?',
    [params.offerId]
  );
  if (!updated) {
    throw new ServiceError('Offer not found.', 404, 'OFFER_NOT_FOUND');
  }
  return updated;
}

export async function addCashierForShop(params: {
  shopId: number;
  phone: string;
  name: string;
  password?: string;
}): Promise<UserRow> {
  const idInfo = parseAuthIdentifier(params.phone);
  const cleanName = params.name.trim();
  if (cleanName.length < 2 || cleanName.length > 60) {
    throw new ServiceError('Cashier name must be 2–60 characters.', 400);
  }
  const cleanPassword = params.password?.trim();
  if (cleanPassword) {
    validatePasswordStrength(cleanPassword);
  }
  const pwdHash = cleanPassword ? hashPassword(cleanPassword) : null;

  const db = await getDb();
  const existing = await queryOne<UserRow>(
    db,
    idInfo.kind === 'email'
      ? 'SELECT * FROM users WHERE email = ?'
      : 'SELECT * FROM users WHERE phone = ?',
    [idInfo.value]
  );

  if (existing) {
    if (existing.shop_id !== null && existing.shop_id !== params.shopId) {
      throw new ServiceError(
        'This contact already belongs to another shop.',
        409,
        'STAFF_CONFLICT'
      );
    }
    if (existing.role === 'OWNER') {
      throw new ServiceError(
        'Shop owner already has counter scanner access.',
        409,
        'ALREADY_OWNER'
      );
    }
    await runSql(
      db,
      `UPDATE users
       SET name = ?, role = 'CASHIER', shop_id = ?,
           password_hash = COALESCE(?, password_hash)
       WHERE id = ?`,
      [cleanName, params.shopId, pwdHash, existing.id]
    );
    const updated = await queryOne<UserRow>(
      db,
      'SELECT * FROM users WHERE id = ?',
      [existing.id]
    );
    if (!updated) {
      throw new ServiceError('Cashier update failed.', 500);
    }
    return updated;
  }

  const now = new Date().toISOString();
  const res = await runSql(
    db,
    `INSERT INTO users (phone, email, password_hash, name, role, shop_id, created_at)
     VALUES (?, ?, ?, ?, 'CASHIER', ?, ?)`,
    [
      idInfo.kind === 'phone' ? idInfo.value : null,
      idInfo.kind === 'email' ? idInfo.value : null,
      pwdHash,
      cleanName,
      params.shopId,
      now,
    ]
  );

  const createdStaff = await queryOne<UserRow>(
    db,
    'SELECT * FROM users WHERE id = ?',
    [res.lastInsertRowid]
  );
  if (!createdStaff) {
    throw new ServiceError('Cashier creation failed.', 500);
  }
  return createdStaff;
}

export async function listOwnerShops(ownerUserId: number): Promise<ShopRow[]> {
  const db = await getDb();
  return queryAll<ShopRow>(
    db,
    `SELECT DISTINCT s.*
     FROM shops s
     LEFT JOIN users u ON u.id = ?
     WHERE s.owner_user_id = ? OR s.id = u.shop_id
     ORDER BY s.id ASC`,
    [ownerUserId, ownerUserId]
  );
}

export async function assertOwnerOwnsShop(
  ownerUserId: number,
  shopId: number
): Promise<ShopRow> {
  const db = await getDb();
  const shopRow = await queryOne<ShopRow>(
    db,
    'SELECT * FROM shops WHERE id = ?',
    [shopId]
  );
  if (!shopRow) {
    throw new ServiceError('Restaurant / shop not found.', 404, 'SHOP_NOT_FOUND');
  }
  const owner = await queryOne<{
    id: number;
    role: string;
    shop_id: number | null;
  }>(db, 'SELECT id, role, shop_id FROM users WHERE id = ?', [ownerUserId]);

  if (
    !owner ||
    owner.role !== 'OWNER' ||
    (shopRow.owner_user_id !== ownerUserId && owner.shop_id !== shopId)
  ) {
    throw new ServiceError(
      'You do not have permission to manage this restaurant.',
      403,
      'SHOP_FORBIDDEN'
    );
  }
  return shopRow;
}

function normalizeSafeImageUrl(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return null;
  }
  if (/^\/api\/uploads\/[a-f0-9-]{36}\.(png|jpg|jpeg|webp)$/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 500 && /^https:\/\//i.test(trimmed)) {
    return trimmed;
  }
  throw new ServiceError(
    'Shop image must be an uploaded PNG/JPG/WEBP file or HTTPS URL.',
    400,
    'INVALID_IMAGE_URL'
  );
}

export async function createShopForOwner(params: {
  ownerUserId: number;
  name: string;
  category: string;
  tagline: string;
  description?: string;
  imageUrl?: string | null;
  address: string;
  mapsUrl?: string | null;
  shopCode?: string;
}): Promise<ShopRow> {
  const name = params.name.trim();
  const category = params.category.trim() || 'Restaurant & Dining';
  const tagline = params.tagline.trim() || 'Fresh neighborhood dining & counter offers';
  const description = (params.description ?? '').trim();
  const imageUrl = normalizeSafeImageUrl(params.imageUrl);
  const address = params.address.trim();
  const mapsUrl = normalizeSafeMapsUrl(params.mapsUrl);

  if (name.length < 3 || name.length > 80) {
    throw new ServiceError('Restaurant name must be 3–80 characters.', 400);
  }
  if (description.length > 1000) {
    throw new ServiceError('Shop description must be 1,000 characters or fewer.', 400);
  }
  if (address.length < 4 || address.length > 140) {
    throw new ServiceError('Address must be 4–140 characters.', 400);
  }

  const db = await getDb();
  const owner = await queryOne<{ id: number; role: string }>(
    db,
    'SELECT id, role FROM users WHERE id = ?',
    [params.ownerUserId]
  );
  if (!owner || owner.role !== 'OWNER') {
    throw new ServiceError('Owner authentication required.', 403, 'OWNER_UNAUTHORIZED');
  }

  const baseSlug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32) || 'restaurant';

  let slug = '';
  for (let i = 0; i < 8; i += 1) {
    const suffix = Math.floor(100 + Math.random() * 900);
    const candidate = i === 0 ? baseSlug : `${baseSlug}-${suffix}`;
    const exists = await queryOne<{ id: number }>(
      db,
      'SELECT id FROM shops WHERE slug = ?',
      [candidate]
    );
    if (!exists) {
      slug = candidate;
      break;
    }
  }
  if (!slug) {
    slug = `${baseSlug}-${Date.now().toString().slice(-5)}`;
  }

  let shopCode = params.shopCode
    ? params.shopCode
        .toUpperCase()
        .replace(/[^A-Z0-9-]/g, '')
        .slice(0, 20)
    : '';

  if (shopCode) {
    if (shopCode.length < 4) {
      throw new ServiceError('Outlet code must be at least 4 characters.', 400);
    }
    const existingCode = await queryOne<{ id: number }>(
      db,
      'SELECT id FROM shops WHERE shop_code = ?',
      [shopCode]
    );
    if (existingCode) {
      throw new ServiceError(
        `Outlet code "${shopCode}" is already in use. Choose another.`,
        409,
        'SHOP_CODE_EXISTS'
      );
    }
  } else {
    const codePrefix =
      baseSlug
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 6) || 'SHOP';
    for (let i = 0; i < 8; i += 1) {
      const num = String(Math.floor(10 + Math.random() * 989)).padStart(2, '0');
      const candidate = `${codePrefix}-${num}`;
      const existingCode = await queryOne<{ id: number }>(
        db,
        'SELECT id FROM shops WHERE shop_code = ?',
        [candidate]
      );
      if (!existingCode) {
        shopCode = candidate;
        break;
      }
    }
  }

  const now = new Date().toISOString();
  const res = await runSql(
    db,
    `INSERT INTO shops (
      slug, name, category, tagline, description, image_url, address, maps_url, shop_code, owner_user_id, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      name,
      category,
      tagline,
      description,
      imageUrl,
      address,
      mapsUrl,
      shopCode,
      params.ownerUserId,
      now,
    ]
  );

  const created = await queryOne<ShopRow>(
    db,
    'SELECT * FROM shops WHERE id = ?',
    [res.lastInsertRowid]
  );
  if (!created) {
    throw new ServiceError('Restaurant creation failed.', 500);
  }
  return created;
}

export async function updateShopForOwner(params: {
  ownerUserId: number;
  shopId: number;
  name: string;
  category: string;
  tagline: string;
  description?: string;
  imageUrl?: string | null;
  address: string;
  mapsUrl?: string | null;
}): Promise<ShopRow> {
  await assertOwnerOwnsShop(params.ownerUserId, params.shopId);

  const name = params.name.trim();
  const category = params.category.trim() || 'Restaurant & Dining';
  const tagline = params.tagline.trim() || 'Neighborhood dining & counter offers';
  const description =
    params.description !== undefined ? params.description.trim() : undefined;
  const imageUrl =
    params.imageUrl !== undefined
      ? normalizeSafeImageUrl(params.imageUrl)
      : undefined;
  const address = params.address.trim();
  const mapsUrl =
    params.mapsUrl !== undefined
      ? normalizeSafeMapsUrl(params.mapsUrl)
      : undefined;

  if (name.length < 3 || name.length > 80) {
    throw new ServiceError('Restaurant name must be 3–80 characters.', 400);
  }
  if (description !== undefined && description.length > 1000) {
    throw new ServiceError('Shop description must be 1,000 characters or fewer.', 400);
  }
  if (address.length < 4 || address.length > 140) {
    throw new ServiceError('Address must be 4–140 characters.', 400);
  }

  const db = await getDb();
  const current = await queryOne<{
    description: string;
    image_url: string | null;
    maps_url: string | null;
  }>(db, 'SELECT description, image_url, maps_url FROM shops WHERE id = ?', [
    params.shopId,
  ]);

  await runSql(
    db,
    `UPDATE shops
     SET name = ?, category = ?, tagline = ?, description = ?, image_url = ?, address = ?, maps_url = ?
     WHERE id = ?`,
    [
      name,
      category,
      tagline,
      description !== undefined ? description : current?.description ?? '',
      imageUrl !== undefined ? imageUrl : current?.image_url ?? null,
      address,
      mapsUrl !== undefined ? mapsUrl : current?.maps_url ?? null,
      params.shopId,
    ]
  );

  const updated = await queryOne<ShopRow>(
    db,
    'SELECT * FROM shops WHERE id = ?',
    [params.shopId]
  );
  if (!updated) {
    throw new ServiceError('Shop not found.', 404, 'SHOP_NOT_FOUND');
  }
  return updated;
}

export async function updateOfferForShop(params: {
  offerId: number;
  shopId: number;
  title: string;
  description: string;
  minBill: number;
  price?: number;
  validUntil: string;
  maxCoupons: number;
}): Promise<OfferRow> {
  const db = await getDb();
  const existing = await queryOne<OfferRow>(
    db,
    'SELECT * FROM offers WHERE id = ? AND shop_id = ?',
    [params.offerId, params.shopId]
  );

  if (!existing) {
    throw new ServiceError('Offer not found for this restaurant.', 404, 'OFFER_NOT_FOUND');
  }

  const title = params.title.trim();
  const description = params.description.trim();
  if (title.length < 3 || title.length > 80) {
    throw new ServiceError('Offer title must be 3–80 characters.', 400);
  }
  if (description.length < 5 || description.length > 240) {
    throw new ServiceError('Description must be 5–240 characters.', 400);
  }
  if (!Number.isInteger(params.minBill) || params.minBill < 0) {
    throw new ServiceError('Minimum bill must be 0 or greater.', 400);
  }
  if (
    !Number.isInteger(params.maxCoupons) ||
    params.maxCoupons < existing.issued_count ||
    params.maxCoupons > 100000
  ) {
    throw new ServiceError(
      `Max coupons must be between ${Math.max(1, existing.issued_count)} and 100,000.`,
      400
    );
  }

  let validUntilIso = params.validUntil.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(validUntilIso)) {
    validUntilIso = `${validUntilIso}T23:59:59.999Z`;
  }
  const parsedDate = new Date(validUntilIso);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
    throw new ServiceError('Valid until date must be in the future.', 400);
  }

  const nextPrice =
    params.price !== undefined && Number.isFinite(params.price)
      ? Math.max(0, Math.min(10000, Math.round(params.price * 100) / 100))
      : existing.price;

  await runSql(
    db,
    `UPDATE offers
     SET title = ?, description = ?, min_bill = ?, price = ?, valid_until = ?, max_coupons = ?
     WHERE id = ? AND shop_id = ?`,
    [
      title,
      description,
      params.minBill,
      nextPrice,
      parsedDate.toISOString(),
      params.maxCoupons,
      params.offerId,
      params.shopId,
    ]
  );

  const updated = await queryOne<OfferRow>(
    db,
    'SELECT * FROM offers WHERE id = ?',
    [params.offerId]
  );
  if (!updated) {
    throw new ServiceError('Offer not found.', 404, 'OFFER_NOT_FOUND');
  }
  return updated;
}

export async function removeCashierFromShop(params: {
  ownerUserId: number;
  staffUserId: number;
}): Promise<void> {
  const db = await getDb();
  const staff = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
    params.staffUserId,
  ]);

  if (!staff || staff.shop_id === null) {
    throw new ServiceError('Staff member not found.', 404, 'STAFF_NOT_FOUND');
  }
  if (staff.role !== 'CASHIER') {
    throw new ServiceError(
      'Only cashier accounts can be revoked.',
      400,
      'CANNOT_REVOKE_OWNER'
    );
  }

  await assertOwnerOwnsShop(params.ownerUserId, staff.shop_id);

  await runSql(
    db,
    `UPDATE users SET role = 'CUSTOMER', shop_id = NULL WHERE id = ?`,
    [staff.id]
  );
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export async function exportOwnerRedemptionsCsv(params: {
  ownerUserId: number;
  shopId?: number | null;
}): Promise<string> {
  const ownedShops = await listOwnerShops(params.ownerUserId);
  if (ownedShops.length === 0) {
    throw new ServiceError('No restaurants found.', 404);
  }

  let targetIds = ownedShops.map((s) => s.id);
  if (params.shopId !== undefined && params.shopId !== null) {
    await assertOwnerOwnsShop(params.ownerUserId, params.shopId);
    targetIds = [params.shopId];
  }

  const placeholders = targetIds.map(() => '?').join(',');
  const db = await getDb();
  const rows = await queryAll<{
    code: string;
    shop_name: string;
    shop_code: string;
    offer_title: string;
    customer_name: string;
    customer_phone: string | null;
    customer_email: string | null;
    cashier_name: string;
    original_bill: number;
    discount_amount: number;
    final_bill: number;
    redeemed_at: string;
  }>(
    db,
    `SELECT c.code, s.name AS shop_name, s.shop_code, o.title AS offer_title,
            cu.name AS customer_name, cu.phone AS customer_phone, cu.email AS customer_email,
            COALESCE(ca.name, 'Counter Staff') AS cashier_name,
            c.original_bill, c.discount_amount, c.final_bill, c.redeemed_at
     FROM coupons c
     JOIN shops s ON s.id = c.shop_id
     JOIN offers o ON o.id = c.offer_id
     JOIN users cu ON cu.id = c.customer_user_id
     LEFT JOIN users ca ON ca.id = c.redeemed_by_user_id
     WHERE c.shop_id IN (${placeholders}) AND c.status = 'USED'
     ORDER BY c.redeemed_at DESC, c.id DESC
     LIMIT 10000`,
    targetIds
  );

  const header = [
    'Coupon Code',
    'Restaurant',
    'Outlet Code',
    'Offer Title',
    'Customer Name',
    'Customer Phone',
    'Cashier',
    'Original Bill',
    'Discount Amount',
    'Final Bill',
    'Redeemed At',
  ].join(',');

  const lines = rows.map((r) =>
    [
      r.code,
      r.shop_name,
      r.shop_code,
      r.offer_title,
      r.customer_name,
      maskPhone(r.customer_phone, r.customer_email),
      r.cashier_name,
      r.original_bill,
      r.discount_amount,
      r.final_bill,
      r.redeemed_at,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [header, ...lines].join('\r\n');
}

export interface OwnerOfferView extends OfferRow {
  shop_name: string;
  shop_code: string;
}

export interface OwnerDashboardData {
  shop: ShopRow;
  ownedShops: ShopRow[];
  selectedShopId: number | null;
  metrics: {
    totalOffers: number;
    activeOffers: number;
    totalMaxCoupons: number;
    totalIssued: number;
    totalRedeemed: number;
    totalRemaining: number;
    redemptionRatePercent: number;
    totalOriginalBill: number;
    totalDiscountGiven: number;
    totalFinalRevenue: number;
    blockedAttemptsCount: number;
  };
  offers: OwnerOfferView[];
  offersPagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  staff: Array<{
    id: number;
    name: string;
    phone: string;
    role: string;
    shopId: number | null;
    shopName: string;
    shopCode: string;
  }>;
  recentRedemptions: Array<{
    id: number;
    code: string;
    offerTitle: string;
    shopName: string;
    customerName: string;
    customerPhoneMasked: string;
    cashierName: string;
    originalBill: number;
    discountAmount: number;
    finalBill: number;
    redeemedAt: string;
  }>;
  redemptionsPagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  recentAttempts: Array<{
    id: number;
    codeEntered: string;
    outcome: RedemptionOutcome;
    reason: string;
    shopName: string;
    cashierName: string;
    originalBill: number | null;
    finalBill: number | null;
    createdAt: string;
  }>;
}

async function buildOwnerDashboardForShops(
  targetShops: ShopRow[],
  ownedShops: ShopRow[],
  selectedShopId: number | null,
  options?: {
    offersPage?: number;
    redemptionsPage?: number;
    pageSize?: number;
    q?: string;
  }
): Promise<OwnerDashboardData> {
  const db = await getDb();
  const primaryShop = targetShops[0];
  const shopIds = targetShops.map((s) => s.id);
  const placeholders = shopIds.map(() => '?').join(',');

  const pageSize = Math.min(50, Math.max(5, Math.floor(options?.pageSize ?? 12)));
  const offersPage = Math.max(1, Math.floor(options?.offersPage ?? 1));
  const redemptionsPage = Math.max(1, Math.floor(options?.redemptionsPage ?? 1));
  const q = options?.q?.trim();

  const offerStatsRow = (await queryOne<{
    total_offers: number;
    active_offers: number;
    total_max: number;
    total_issued: number;
    total_redeemed: number;
  }>(
    db,
    `SELECT
       COUNT(*) AS total_offers,
       COALESCE(SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END), 0) AS active_offers,
       COALESCE(SUM(max_coupons), 0) AS total_max,
       COALESCE(SUM(issued_count), 0) AS total_issued,
       COALESCE(SUM(redeemed_count), 0) AS total_redeemed
     FROM offers
     WHERE shop_id IN (${placeholders})`,
    shopIds
  )) ?? {
    total_offers: 0,
    active_offers: 0,
    total_max: 0,
    total_issued: 0,
    total_redeemed: 0,
  };

  const offerWhere = q
    ? `WHERE o.shop_id IN (${placeholders}) AND (o.title LIKE ? OR s.name LIKE ?)`
    : `WHERE o.shop_id IN (${placeholders})`;
  const offerArgs: InValue[] = q
    ? [...shopIds, `%${q}%`, `%${q}%`]
    : [...shopIds];

  const offersCountRow = (await queryOne<{ count: number }>(
    db,
    `SELECT COUNT(*) AS count
     FROM offers o
     JOIN shops s ON s.id = o.shop_id
     ${offerWhere}`,
    offerArgs
  )) ?? { count: 0 };

  const offers = await queryAll<OwnerOfferView>(
    db,
    `SELECT o.*, s.name AS shop_name, s.shop_code AS shop_code
     FROM offers o
     JOIN shops s ON s.id = o.shop_id
     ${offerWhere}
     ORDER BY o.id DESC
     LIMIT ? OFFSET ?`,
    [...offerArgs, pageSize, (offersPage - 1) * pageSize]
  );

  const totalRedeemed = targetShops.reduce((sum, s) => sum + s.total_redeemed, 0);
  const totalOriginalBill = targetShops.reduce(
    (sum, s) => sum + s.total_original_bill,
    0
  );
  const totalDiscountGiven = targetShops.reduce(
    (sum, s) => sum + s.total_discount_given,
    0
  );
  const totalFinalRevenue = targetShops.reduce(
    (sum, s) => sum + s.total_final_revenue,
    0
  );
  const blockedAttemptsCount = targetShops.reduce(
    (sum, s) => sum + s.total_blocked_attempts,
    0
  );

  const totalOffers = offerStatsRow.total_offers;
  const activeOffers = offerStatsRow.active_offers;
  const totalMaxCoupons = offerStatsRow.total_max;
  const totalIssued = offerStatsRow.total_issued;
  const totalRemaining = Math.max(0, totalMaxCoupons - totalIssued);
  const redemptionRatePercent =
    totalIssued > 0 ? Math.round((totalRedeemed / totalIssued) * 100) : 0;

  const redWhere = q
    ? `WHERE c.shop_id IN (${placeholders}) AND c.status = 'USED' AND (c.code LIKE ? OR s.name LIKE ?)`
    : `WHERE c.shop_id IN (${placeholders}) AND c.status = 'USED'`;
  const redArgs: InValue[] = q
    ? [...shopIds, `%${q.toUpperCase()}%`, `%${q}%`]
    : [...shopIds];

  const redTotal = q
    ? (
        (await queryOne<{ count: number }>(
          db,
          `SELECT COUNT(*) AS count
           FROM coupons c
           JOIN shops s ON s.id = c.shop_id
           ${redWhere}`,
          redArgs
        ))?.count ?? 0
      )
    : totalRedeemed;

  const recentRedemptionsRaw = await queryAll<{
    id: number;
    code: string;
    original_bill: number;
    discount_amount: number;
    final_bill: number;
    redeemed_at: string;
    offer_title: string;
    shop_name: string;
    customer_name: string;
    customer_phone: string | null;
    customer_email: string | null;
    cashier_name: string | null;
  }>(
    db,
    `SELECT c.id, c.code, c.original_bill, c.discount_amount, c.final_bill, c.redeemed_at,
            o.title AS offer_title, s.name AS shop_name,
            cu.name AS customer_name, cu.phone AS customer_phone, cu.email AS customer_email,
            ca.name AS cashier_name
     FROM coupons c
     JOIN offers o ON o.id = c.offer_id
     JOIN shops s ON s.id = c.shop_id
     JOIN users cu ON cu.id = c.customer_user_id
     LEFT JOIN users ca ON ca.id = c.redeemed_by_user_id
     ${redWhere}
     ORDER BY c.redeemed_at DESC, c.id DESC
     LIMIT ? OFFSET ?`,
    [...redArgs, pageSize, (redemptionsPage - 1) * pageSize]
  );

  const recentAttemptsRaw = await queryAll<{
    id: number;
    code_entered: string;
    outcome: RedemptionOutcome;
    reason: string;
    original_bill: number | null;
    final_bill: number | null;
    created_at: string;
    shop_name: string;
    cashier_name: string;
  }>(
    db,
    `SELECT a.id, a.code_entered, a.outcome, a.reason, a.original_bill, a.final_bill, a.created_at,
            s.name AS shop_name, ca.name AS cashier_name
     FROM redemption_attempts a
     JOIN shops s ON s.id = a.shop_id
     JOIN users ca ON ca.id = a.cashier_user_id
     WHERE a.shop_id IN (${placeholders})
     ORDER BY a.id DESC
     LIMIT 25`,
    shopIds
  );

  const staffRows = (
    await queryAll<{
      id: number;
      name: string;
      phone: string | null;
      email: string | null;
      role: string;
      shop_id: number | null;
      shop_name: string;
      shop_code: string;
    }>(
      db,
      `SELECT u.id, u.name, u.phone, u.email, u.role, u.shop_id,
              COALESCE(s.name, '') AS shop_name,
              COALESCE(s.shop_code, '') AS shop_code
       FROM users u
       LEFT JOIN shops s ON s.id = u.shop_id
       WHERE u.shop_id IN (${placeholders}) AND u.role IN ('OWNER', 'CASHIER')
       ORDER BY u.role DESC, u.id ASC`,
      shopIds
    )
  ).map((s) => ({
    id: s.id,
    name: s.name,
    phone: s.phone ?? s.email ?? '',
    role: s.role,
    shopId: s.shop_id,
    shopName: s.shop_name,
    shopCode: s.shop_code,
  }));

  return {
    shop: primaryShop,
    ownedShops,
    selectedShopId,
    metrics: {
      totalOffers,
      activeOffers,
      totalMaxCoupons,
      totalIssued,
      totalRedeemed,
      totalRemaining,
      redemptionRatePercent,
      totalOriginalBill: Math.round(totalOriginalBill * 100) / 100,
      totalDiscountGiven: Math.round(totalDiscountGiven * 100) / 100,
      totalFinalRevenue: Math.round(totalFinalRevenue * 100) / 100,
      blockedAttemptsCount,
    },
    offers,
    offersPagination: {
      page: offersPage,
      pageSize,
      total: offersCountRow.count,
      totalPages: Math.max(1, Math.ceil(offersCountRow.count / pageSize)),
    },
    staff: staffRows,
    recentRedemptions: recentRedemptionsRaw.map((r) => ({
      id: r.id,
      code: r.code,
      offerTitle: r.offer_title,
      shopName: r.shop_name,
      customerName: r.customer_name,
      customerPhoneMasked: maskPhone(r.customer_phone, r.customer_email),
      cashierName: r.cashier_name ?? 'Counter Cashier',
      originalBill: r.original_bill,
      discountAmount: r.discount_amount,
      finalBill: r.final_bill,
      redeemedAt: r.redeemed_at,
    })),
    redemptionsPagination: {
      page: redemptionsPage,
      pageSize,
      total: redTotal,
      totalPages: Math.max(1, Math.ceil(redTotal / pageSize)),
    },
    recentAttempts: recentAttemptsRaw.map((a) => ({
      id: a.id,
      codeEntered: a.code_entered,
      outcome: a.outcome,
      reason: a.reason,
      shopName: a.shop_name,
      cashierName: a.cashier_name,
      originalBill: a.original_bill,
      finalBill: a.final_bill,
      createdAt: a.created_at,
    })),
  };
}

export async function getOwnerDashboardData(
  shopId: number,
  options?: {
    offersPage?: number;
    redemptionsPage?: number;
    pageSize?: number;
    q?: string;
  }
): Promise<OwnerDashboardData> {
  const db = await getDb();
  const shop = await queryOne<ShopRow>(db, 'SELECT * FROM shops WHERE id = ?', [
    shopId,
  ]);
  if (!shop) {
    throw new ServiceError('Shop not found.', 404, 'SHOP_NOT_FOUND');
  }
  return buildOwnerDashboardForShops([shop], [shop], shop.id, options);
}

export async function getOwnerPortfolioDashboard(
  ownerUserId: number,
  options?: {
    shopId?: number | null;
    offersPage?: number;
    redemptionsPage?: number;
    pageSize?: number;
    q?: string;
  }
): Promise<OwnerDashboardData> {
  const ownedShops = await listOwnerShops(ownerUserId);
  if (ownedShops.length === 0) {
    throw new ServiceError('No restaurants found for this owner.', 404, 'SHOP_NOT_FOUND');
  }

  let targetShops = ownedShops;
  let selectedShopId: number | null = null;

  if (options?.shopId !== undefined && options.shopId !== null) {
    const chosen = await assertOwnerOwnsShop(ownerUserId, options.shopId);
    targetShops = [chosen];
    selectedShopId = chosen.id;
  } else if (ownedShops.length === 1) {
    selectedShopId = ownedShops[0].id;
  }

  return buildOwnerDashboardForShops(
    targetShops,
    ownedShops,
    selectedShopId,
    options
  );
}

const DUMMY_PASSWORD_HASH =
  '00112233445566778899aabbccddeeff:' + '0'.repeat(128);

async function assertNotLockedOut(lockKey: string): Promise<void> {
  const db = await getDb();
  const row = await queryOne<{ locked_until: string | null }>(
    db,
    'SELECT locked_until FROM auth_lockouts WHERE lock_key = ?',
    [lockKey]
  );

  if (!row?.locked_until) {
    return;
  }

  const lockedUntilMs = new Date(row.locked_until).getTime();
  const nowMs = Date.now();
  if (lockedUntilMs > nowMs) {
    const remainingSec = Math.max(1, Math.ceil((lockedUntilMs - nowMs) / 1000));
    const remainingMin = Math.ceil(remainingSec / 60);
    throw new ServiceError(
      `Too many failed sign-in attempts. Locked for ${remainingMin} minute${remainingMin === 1 ? '' : 's'}.`,
      429,
      'ACCOUNT_LOCKED'
    );
  }
}

async function recordFailedLoginAttempt(
  lockKey: string,
  maxFailures = 5,
  lockMinutes = 15
): Promise<void> {
  const db = await getDb();
  const now = new Date();
  const nowIso = now.toISOString();
  const row = await queryOne<{ failures: number; locked_until: string | null }>(
    db,
    'SELECT failures, locked_until FROM auth_lockouts WHERE lock_key = ?',
    [lockKey]
  );

  const prevExpired =
    row?.locked_until && new Date(row.locked_until).getTime() <= now.getTime();
  const nextFailures = prevExpired ? 1 : (row?.failures ?? 0) + 1;
  const lockedUntil =
    nextFailures >= maxFailures
      ? new Date(now.getTime() + lockMinutes * 60_000).toISOString()
      : null;

  await runSql(
    db,
    `INSERT INTO auth_lockouts (lock_key, failures, locked_until, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(lock_key) DO UPDATE SET
       failures = excluded.failures,
       locked_until = excluded.locked_until,
       updated_at = excluded.updated_at`,
    [lockKey, nextFailures, lockedUntil, nowIso]
  );
}

async function clearFailedLoginAttempts(lockKey: string): Promise<void> {
  const db = await getDb();
  await runSql(db, 'DELETE FROM auth_lockouts WHERE lock_key = ?', [lockKey]);
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const aDigest = crypto.createHash('sha256').update(a).digest();
  const bDigest = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aDigest, bDigest);
}

export async function loginMasterOwner(params: {
  email: string;
  password: string;
  ipKey?: string;
}): Promise<{ user: UserRow; shop: ShopRow }> {
  const configuredEmail = normalizeEmail(process.env.OWNER_EMAIL ?? '');
  const configuredHash = process.env.OWNER_PASSWORD_HASH?.trim() ?? '';
  const configuredPlain = process.env.OWNER_PASSWORD?.trim() ?? '';

  if (!configuredEmail || (!configuredHash && !configuredPlain)) {
    throw new ServiceError(
      'Master owner credentials are not configured on the server.',
      503,
      'OWNER_AUTH_NOT_CONFIGURED'
    );
  }

  const clientLockKey = `owner:ip:${params.ipKey ?? 'local'}`;
  const globalLockKey = 'owner:global';
  await assertNotLockedOut(clientLockKey);
  await assertNotLockedOut(globalLockKey);

  const submittedEmail = normalizeEmail(params.email ?? '') ?? '';
  const emailMatched =
    submittedEmail.length > 0 &&
    timingSafeStringMatch(submittedEmail, configuredEmail);

  let passwordMatched = false;
  if (configuredHash) {
    passwordMatched = verifyPassword(params.password ?? '', configuredHash);
  } else {
    verifyPassword(params.password ?? '', DUMMY_PASSWORD_HASH);
    passwordMatched =
      (params.password ?? '').length > 0 &&
      timingSafeStringMatch(params.password, configuredPlain);
  }

  if (!emailMatched || !passwordMatched) {
    await recordFailedLoginAttempt(clientLockKey, 5, 15);
    await recordFailedLoginAttempt(globalLockKey, 15, 15);
    throw new ServiceError(
      'Invalid operator credentials.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  await clearFailedLoginAttempts(clientLockKey);
  await clearFailedLoginAttempts(globalLockKey);

  const db = await getDb();
  let owner = await queryOne<UserRow>(
    db,
    "SELECT * FROM users WHERE email = ? AND role = 'OWNER'",
    [configuredEmail]
  );

  if (!owner) {
    owner = await queryOne<UserRow>(
      db,
      "SELECT * FROM users WHERE role = 'OWNER' ORDER BY id ASC LIMIT 1"
    );
  }

  const ownerName = process.env.OWNER_NAME?.trim() || 'Platform Operator';
  if (!owner) {
    const now = new Date().toISOString();
    const res = await runSql(
      db,
      `INSERT INTO users (phone, email, name, role, shop_id, created_at)
       VALUES (NULL, ?, ?, 'OWNER', NULL, ?)`,
      [configuredEmail, ownerName, now]
    );
    owner = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
      res.lastInsertRowid,
    ]);
  } else if (owner.email !== configuredEmail || owner.name !== ownerName) {
    await runSql(db, 'UPDATE users SET email = ?, name = ? WHERE id = ?', [
      configuredEmail,
      ownerName,
      owner.id,
    ]);
    owner = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
      owner.id,
    ]);
  }

  if (!owner) {
    throw new ServiceError('Owner setup failed.', 500);
  }

  let shop = await queryOne<ShopRow>(
    db,
    'SELECT * FROM shops WHERE owner_user_id = ? ORDER BY id ASC LIMIT 1',
    [owner.id]
  );

  if (!shop && owner.shop_id !== null) {
    shop = await queryOne<ShopRow>(db, 'SELECT * FROM shops WHERE id = ?', [
      owner.shop_id,
    ]);
  }

  if (!shop) {
    shop = await queryOne<ShopRow>(
      db,
      'SELECT * FROM shops ORDER BY id ASC LIMIT 1'
    );
  }

  if (!shop) {
    throw new ServiceError('No outlets exist yet.', 404, 'SHOP_NOT_FOUND');
  }

  return { user: owner, shop };
}

export async function getPublicShopBySlug(
  slug: string
): Promise<ShopRow | null> {
  const clean = slug.trim().toLowerCase();
  if (!clean) {
    return null;
  }
  const db = await getDb();
  const row = await queryOne<ShopRow>(
    db,
    'SELECT * FROM shops WHERE slug = ?',
    [clean]
  );
  return row ?? null;
}

export async function listPublicOffersForShop(
  slug: string,
  customerUserId?: number
): Promise<PublicOfferView[]> {
  const res = await listPublicOffersPaginated({
    shopSlug: slug,
    customerUserId,
    page: 1,
    pageSize: 48,
  });
  return res.offers;
}

export async function listCustomerCouponsForShop(
  customerUserId: number,
  shopId: number
): Promise<CustomerCouponView[]> {
  const coupons = await listCustomerCoupons(customerUserId);
  return coupons.filter((c) => c.shopId === shopId);
}

export async function loginShopCashierBySlug(params: {
  slug: string;
  identifier: string;
  password: string;
  ipKey?: string;
}): Promise<{ user: UserRow; shop: ShopRow }> {
  const shop = await getPublicShopBySlug(params.slug);
  if (!shop) {
    throw new ServiceError('Verification portal not found.', 404, 'SHOP_NOT_FOUND');
  }

  const lockKey = `pos:${shop.id}:${params.ipKey ?? 'local'}`;
  await assertNotLockedOut(lockKey);

  const idInfo = parseAuthIdentifier(params.identifier);
  if (!params.password) {
    throw new ServiceError('Password is required.', 400, 'PASSWORD_REQUIRED');
  }

  const db = await getDb();
  const user = await queryOne<UserRow>(
    db,
    idInfo.kind === 'email'
      ? 'SELECT * FROM users WHERE email = ?'
      : 'SELECT * FROM users WHERE phone = ?',
    [idInfo.value]
  );

  const passwordValid =
    user?.password_hash
      ? verifyPassword(params.password, user.password_hash)
      : (() => {
          verifyPassword(params.password, DUMMY_PASSWORD_HASH);
          return false;
        })();

  if (!user || !passwordValid) {
    await recordFailedLoginAttempt(lockKey, 8, 10);
    throw new ServiceError(
      'Invalid cashier credentials.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  const isAuthorizedForShop =
    user.role === 'CASHIER' && user.shop_id === shop.id;

  if (!isAuthorizedForShop) {
    await recordFailedLoginAttempt(lockKey, 8, 10);
    throw new ServiceError(
      'These credentials are not authorized for this business counter.',
      403,
      'STAFF_UNAUTHORIZED'
    );
  }

  await clearFailedLoginAttempts(lockKey);
  return { user, shop };
}

export async function updateCashierPasswordForShop(params: {
  ownerUserId: number;
  staffUserId: number;
  password: string;
}): Promise<UserRow> {
  validatePasswordStrength(params.password);
  const db = await getDb();
  const staff = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
    params.staffUserId,
  ]);

  if (!staff || staff.role !== 'CASHIER' || staff.shop_id === null) {
    throw new ServiceError('Cashier not found.', 404, 'STAFF_NOT_FOUND');
  }

  await assertOwnerOwnsShop(params.ownerUserId, staff.shop_id);
  const pwdHash = hashPassword(params.password);
  await runSql(db, 'UPDATE users SET password_hash = ? WHERE id = ?', [
    pwdHash,
    staff.id,
  ]);
  const updated = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
    staff.id,
  ]);
  if (!updated) {
    throw new ServiceError('Staff lookup failed.', 500);
  }
  return updated;
}

export interface PlatformPricing {
  monthlyPlanPrice: number;
  yearlyPlanPrice: number;
  defaultCouponPrice: number;
  referralCommissionPercent: number;
}

export async function getPlatformPricing(): Promise<PlatformPricing> {
  const db = await getDb();
  const rows = await queryAll<{ key: string; value: string }>(
    db,
    `SELECT key, value FROM app_settings WHERE key IN (
      'monthly_plan_price', 'yearly_plan_price', 'default_coupon_price', 'referral_commission_percent'
    )`
  );
  const map = new Map(rows.map((r) => [r.key, Number(r.value)]));
  return {
    monthlyPlanPrice:
      Number.isFinite(map.get('monthly_plan_price')) && (map.get('monthly_plan_price') ?? 0) > 0
        ? (map.get('monthly_plan_price') as number)
        : 199,
    yearlyPlanPrice:
      Number.isFinite(map.get('yearly_plan_price')) && (map.get('yearly_plan_price') ?? 0) > 0
        ? (map.get('yearly_plan_price') as number)
        : 999,
    defaultCouponPrice:
      Number.isFinite(map.get('default_coupon_price')) && (map.get('default_coupon_price') ?? 0) >= 0
        ? (map.get('default_coupon_price') as number)
        : 29,
    referralCommissionPercent:
      Number.isFinite(map.get('referral_commission_percent')) &&
      (map.get('referral_commission_percent') ?? 0) >= 0
        ? (map.get('referral_commission_percent') as number)
        : 20,
  };
}

export async function updatePlatformPricing(params: {
  monthlyPlanPrice: number;
  yearlyPlanPrice: number;
  defaultCouponPrice: number;
  referralCommissionPercent: number;
}): Promise<PlatformPricing> {
  if (!Number.isFinite(params.monthlyPlanPrice) || params.monthlyPlanPrice < 1) {
    throw new ServiceError('Monthly plan price must be at least ₹1.', 400);
  }
  if (!Number.isFinite(params.yearlyPlanPrice) || params.yearlyPlanPrice < 1) {
    throw new ServiceError('Yearly plan price must be at least ₹1.', 400);
  }
  if (!Number.isFinite(params.defaultCouponPrice) || params.defaultCouponPrice < 0) {
    throw new ServiceError('Default coupon price cannot be negative.', 400);
  }
  if (
    !Number.isFinite(params.referralCommissionPercent) ||
    params.referralCommissionPercent < 0 ||
    params.referralCommissionPercent > 80
  ) {
    throw new ServiceError('Referral commission must be between 0% and 80%.', 400);
  }

  const db = await getDb();
  const now = new Date().toISOString();
  const entries: Array<[string, string]> = [
    ['monthly_plan_price', String(Math.round(params.monthlyPlanPrice * 100) / 100)],
    ['yearly_plan_price', String(Math.round(params.yearlyPlanPrice * 100) / 100)],
    ['default_coupon_price', String(Math.round(params.defaultCouponPrice * 100) / 100)],
    [
      'referral_commission_percent',
      String(Math.round(params.referralCommissionPercent * 100) / 100),
    ],
  ];

  for (const [k, v] of entries) {
    await runSql(
      db,
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      [k, v, now]
    );
  }

  return getPlatformPricing();
}

export async function completeCustomerProfile(params: {
  userId: number;
  name: string;
  phone: string;
  referralCode?: string;
}): Promise<UserRow> {
  const cleanName = params.name.trim();
  if (cleanName.length < 2 || cleanName.length > 60 || cleanName === 'Guest Customer') {
    throw new ServiceError('Please enter your full name (2–60 characters).', 400, 'INVALID_NAME');
  }

  const normalizedPhone = normalizePhone(params.phone);
  if (!normalizedPhone) {
    throw new ServiceError('Enter a valid 10 to 15 digit mobile number.', 400, 'INVALID_PHONE');
  }

  const db = await getDb();
  const current = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
    params.userId,
  ]);
  if (!current) {
    throw new ServiceError('Account not found.', 404, 'USER_NOT_FOUND');
  }

  const phoneOwner = await queryOne<UserRow>(
    db,
    'SELECT * FROM users WHERE phone = ? AND id != ?',
    [normalizedPhone, params.userId]
  );
  if (phoneOwner) {
    throw new ServiceError(
      'This mobile number is already registered with another account.',
      409,
      'PHONE_IN_USE'
    );
  }

  let referrerId = current.referred_by_user_id;
  const rawRef = params.referralCode?.trim().toUpperCase();
  if (rawRef && !referrerId) {
    const referrer = await queryOne<UserRow>(
      db,
      'SELECT * FROM users WHERE UPPER(referral_code) = ?',
      [rawRef]
    );
    if (!referrer) {
      throw new ServiceError('Referral code not found.', 404, 'INVALID_REFERRAL_CODE');
    }
    if (referrer.id === params.userId) {
      throw new ServiceError('You cannot use your own referral code.', 400, 'SELF_REFERRAL');
    }
    referrerId = referrer.id;
  }

  const myRefCode = current.referral_code?.trim() || buildReferralCode(cleanName);

  await runSql(
    db,
    `UPDATE users
     SET name = ?, phone = ?, referral_code = ?, referred_by_user_id = ?, profile_completed = 1
     WHERE id = ?`,
    [cleanName, normalizedPhone, myRefCode, referrerId, params.userId]
  );

  const updated = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
    params.userId,
  ]);
  if (!updated) {
    throw new ServiceError('Profile update failed.', 500);
  }
  return updated;
}

export async function canCustomerCollectOffer(params: {
  customerUserId: number;
  offerId: number;
}): Promise<{
  allowed: boolean;
  reason?: 'PAYMENT_REQUIRED' | 'PROFILE_INCOMPLETE';
  offerPrice: number;
}> {
  const db = await getDb();
  const user = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
    params.customerUserId,
  ]);
  if (!user) {
    throw new ServiceError('Customer account not found.', 404, 'USER_NOT_FOUND');
  }

  const offer = await queryOne<OfferRow>(db, 'SELECT * FROM offers WHERE id = ?', [
    params.offerId,
  ]);
  if (!offer) {
    throw new ServiceError('Offer not found.', 404, 'OFFER_NOT_FOUND');
  }

  if (!hasCustomerCompletedProfile(user)) {
    return {
      allowed: false,
      reason: 'PROFILE_INCOMPLETE',
      offerPrice: typeof offer.price === 'number' ? offer.price : 29,
    };
  }

  const existingCoupon = await queryOne<{ id: number }>(
    db,
    'SELECT id FROM coupons WHERE offer_id = ? AND customer_user_id = ?',
    [params.offerId, params.customerUserId]
  );
  if (existingCoupon) {
    return { allowed: true, offerPrice: offer.price };
  }

  const offerPrice = typeof offer.price === 'number' ? offer.price : 29;
  if (offerPrice <= 0 || isPlanCurrentlyActive(user)) {
    return { allowed: true, offerPrice };
  }

  const paidOrder = await queryOne<{ id: number }>(
    db,
    `SELECT id FROM payment_orders
     WHERE user_id = ? AND order_type = 'SINGLE_COUPON' AND offer_id = ? AND status = 'PAID'
     LIMIT 1`,
    [params.customerUserId, params.offerId]
  );
  if (paidOrder) {
    return { allowed: true, offerPrice };
  }

  return { allowed: false, reason: 'PAYMENT_REQUIRED', offerPrice };
}

export async function createPaymentCheckoutOrder(params: {
  userId: number;
  orderType: OrderType;
  offerId?: number;
  referralCode?: string;
  origin: string;
}): Promise<{
  order: PaymentOrderRow;
  paymentSessionId: string;
  sdkMode: 'sandbox' | 'production';
  gatewayMode: 'CASHFREE_LIVE' | 'CASHFREE_SANDBOX' | 'TEST_MODE';
  cashfreeConfigured: boolean;
}> {
  const db = await getDb();
  const user = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
    params.userId,
  ]);
  if (!user) {
    throw new ServiceError('Please sign in first.', 401, 'UNAUTHORIZED');
  }
  if (!hasCustomerCompletedProfile(user)) {
    throw new ServiceError(
      'Please enter your name and mobile number before purchasing.',
      400,
      'PROFILE_INCOMPLETE'
    );
  }

  const pricing = await getPlatformPricing();
  let amount = 0;
  let resolvedOfferId: number | null = null;
  let orderNote = '';

  if (params.orderType === 'SINGLE_COUPON') {
    if (!params.offerId || !Number.isInteger(params.offerId)) {
      throw new ServiceError('Offer ID is required for single coupon purchase.', 400);
    }
    const offer = await queryOne<OfferRow>(db, 'SELECT * FROM offers WHERE id = ?', [
      params.offerId,
    ]);
    if (!offer) {
      throw new ServiceError('Offer not found.', 404, 'OFFER_NOT_FOUND');
    }
    if (offer.status !== 'ACTIVE' || isIsoExpired(offer.valid_until)) {
      throw new ServiceError('This offer is no longer available.', 400, 'OFFER_UNAVAILABLE');
    }
    if (offer.issued_count >= offer.max_coupons) {
      throw new ServiceError('All coupons for this offer are sold out.', 409, 'OFFER_EXHAUSTED');
    }
    const existing = await queryOne<{ id: number }>(
      db,
      'SELECT id FROM coupons WHERE offer_id = ? AND customer_user_id = ?',
      [offer.id, user.id]
    );
    if (existing) {
      throw new ServiceError('You already own this coupon pass.', 409, 'ALREADY_COLLECTED');
    }
    amount = typeof offer.price === 'number' && offer.price > 0 ? offer.price : pricing.defaultCouponPrice;
    resolvedOfferId = offer.id;
    orderNote = `Single Coupon: ${offer.title}`;
  } else if (params.orderType === 'MONTHLY_PLAN') {
    amount = pricing.monthlyPlanPrice;
    orderNote = 'SlicePerk Monthly Membership (30 Days)';
  } else if (params.orderType === 'YEARLY_PLAN') {
    amount = pricing.yearlyPlanPrice;
    orderNote = 'SlicePerk 1-Year Membership (365 Days)';
  } else {
    throw new ServiceError('Invalid purchase type.', 400);
  }

  if (amount <= 0) {
    amount = 1;
  }

  let referrerId: number | null = user.referred_by_user_id;
  let referralCodeUsed: string | null = null;

  const cleanRef = params.referralCode?.trim().toUpperCase();
  if (cleanRef) {
    const referrer = await queryOne<UserRow>(
      db,
      'SELECT * FROM users WHERE UPPER(referral_code) = ?',
      [cleanRef]
    );
    if (!referrer) {
      throw new ServiceError('Invalid referral code.', 400, 'INVALID_REFERRAL_CODE');
    }
    if (referrer.id === user.id) {
      throw new ServiceError('You cannot apply your own referral code.', 400, 'SELF_REFERRAL');
    }
    referrerId = referrer.id;
    referralCodeUsed = referrer.referral_code;
    if (!user.referred_by_user_id) {
      await runSql(db, 'UPDATE users SET referred_by_user_id = ? WHERE id = ?', [
        referrer.id,
        user.id,
      ]);
    }
  } else if (referrerId) {
    const existingRef = await queryOne<{ referral_code: string | null }>(
      db,
      'SELECT referral_code FROM users WHERE id = ?',
      [referrerId]
    );
    referralCodeUsed = existingRef?.referral_code ?? null;
  }

  const orderId = `SP_${Date.now()}_${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const now = new Date().toISOString();

  const cf = await createCashfreeOrder({
    orderId,
    amount,
    customerId: `cust_${user.id}`,
    customerName: user.name,
    customerPhone: user.phone ?? '9999999999',
    customerEmail: user.email,
    returnUrl: `${params.origin}/checkout/return?order_id={order_id}`,
    notifyUrl: `${params.origin}/api/payments/cashfree/webhook`,
    orderNote,
  });

  const insertRes = await runSql(
    db,
    `INSERT INTO payment_orders (
      order_id, cf_order_id, payment_session_id, user_id, order_type, offer_id,
      amount, currency, referral_code_used, referrer_user_id, status, gateway_mode,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, ?, 'PENDING', ?, ?, ?)`,
    [
      orderId,
      cf.cfOrderId,
      cf.paymentSessionId,
      user.id,
      params.orderType,
      resolvedOfferId,
      amount,
      referralCodeUsed,
      referrerId,
      cf.gatewayMode,
      now,
      now,
    ]
  );

  const created = await queryOne<PaymentOrderRow>(
    db,
    'SELECT * FROM payment_orders WHERE id = ?',
    [insertRes.lastInsertRowid]
  );
  if (!created) {
    throw new ServiceError('Could not save payment order.', 500);
  }

  return {
    order: created,
    paymentSessionId: cf.paymentSessionId,
    sdkMode: cf.sdkMode,
    gatewayMode: cf.gatewayMode,
    cashfreeConfigured: getCashfreeConfig().configured,
  };
}

export async function verifyAndFulfillPaymentOrder(params: {
  orderId: string;
  userId?: number;
  simulateSuccess?: boolean;
  cfPaymentId?: string;
  skipRemoteLookup?: boolean;
}): Promise<{
  order: PaymentOrderRow;
  paid: boolean;
  coupon?: CustomerCouponView;
  planActivated?: PlanType;
  planExpiresAt?: string;
  commissionCredited?: number;
}> {
  const db = await getDb();
  const initialOrder = await queryOne<PaymentOrderRow>(
    db,
    'SELECT * FROM payment_orders WHERE order_id = ?',
    [params.orderId.trim()]
  );

  if (!initialOrder) {
    throw new ServiceError('Payment order not found.', 404, 'ORDER_NOT_FOUND');
  }
  if (params.userId !== undefined && initialOrder.user_id !== params.userId) {
    throw new ServiceError('You do not own this payment order.', 403, 'FORBIDDEN');
  }

  if (initialOrder.status === 'PAID' && initialOrder.fulfilled_at) {
    let existingCoupon: CustomerCouponView | undefined;
    if (initialOrder.order_type === 'SINGLE_COUPON' && initialOrder.offer_id) {
      const coupons = await listCustomerCoupons(initialOrder.user_id);
      existingCoupon = coupons.find((c) => c.offerId === initialOrder.offer_id);
    }
    const buyer = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
      initialOrder.user_id,
    ]);
    return {
      order: initialOrder,
      paid: true,
      coupon: existingCoupon,
      planActivated: buyer?.active_plan,
      planExpiresAt: buyer?.plan_expires_at ?? undefined,
    };
  }

  let verifiedPaid = false;
  let resolvedCfPaymentId = params.cfPaymentId ?? initialOrder.cf_payment_id ?? null;

  if (params.skipRemoteLookup) {
    verifiedPaid = true;
  } else if (initialOrder.gateway_mode === 'TEST_MODE') {
    verifiedPaid = params.simulateSuccess === true;
    if (verifiedPaid && !resolvedCfPaymentId) {
      resolvedCfPaymentId = `TEST_PAY_${Date.now()}`;
    }
  } else {
    const cfStatus = await fetchCashfreeOrderStatus(initialOrder.order_id);
    verifiedPaid = cfStatus.orderStatus === 'PAID';
    if (cfStatus.cfPaymentId) {
      resolvedCfPaymentId = cfStatus.cfPaymentId;
    }
  }

  if (!verifiedPaid) {
    const nowFail = new Date().toISOString();
    if (params.simulateSuccess === false) {
      await runSql(
        db,
        `UPDATE payment_orders SET status = 'FAILED', updated_at = ? WHERE id = ? AND status = 'PENDING'`,
        [nowFail, initialOrder.id]
      );
    }
    const refreshed =
      (await queryOne<PaymentOrderRow>(
        db,
        'SELECT * FROM payment_orders WHERE id = ?',
        [initialOrder.id]
      )) ?? initialOrder;
    return { order: refreshed, paid: false };
  }

  const pricing = await getPlatformPricing();
  const now = new Date();
  const nowIso = now.toISOString();
  const tx = await db.transaction('write');

  try {
    const order = await queryOne<PaymentOrderRow>(
      tx,
      'SELECT * FROM payment_orders WHERE id = ?',
      [initialOrder.id]
    );
    if (!order) {
      throw new ServiceError('Order disappeared.', 404);
    }

    if (order.status === 'PAID' && order.fulfilled_at) {
      await tx.commit();
      return { order, paid: true };
    }

    const buyer = await queryOne<UserRow>(tx, 'SELECT * FROM users WHERE id = ?', [
      order.user_id,
    ]);
    if (!buyer) {
      throw new ServiceError('Customer not found.', 404);
    }

    let issuedCoupon: CustomerCouponView | undefined;
    let planActivated: PlanType | undefined;
    let planExpiresAt: string | undefined;
    let commissionCredited: number | undefined;

    if (order.order_type === 'SINGLE_COUPON' && order.offer_id) {
      const issued = await issueCouponOnExecutor(tx, {
        customerUserId: order.user_id,
        offerId: order.offer_id,
        now,
      });
      issuedCoupon = issued.coupon;
    } else if (
      order.order_type === 'MONTHLY_PLAN' ||
      order.order_type === 'YEARLY_PLAN'
    ) {
      const days = order.order_type === 'YEARLY_PLAN' ? 365 : 30;
      const baseTime =
        buyer.plan_expires_at && !isIsoExpired(buyer.plan_expires_at, now)
          ? new Date(buyer.plan_expires_at).getTime()
          : now.getTime();
      const nextExpiry = new Date(
        baseTime + days * 24 * 60 * 60 * 1000
      ).toISOString();

      const nextPlan: PlanType =
        order.order_type === 'YEARLY_PLAN'
          ? 'YEARLY'
          : buyer.active_plan === 'YEARLY' &&
              buyer.plan_expires_at &&
              !isIsoExpired(buyer.plan_expires_at, now)
            ? 'YEARLY'
            : 'MONTHLY';

      await runSql(
        tx,
        `UPDATE users SET active_plan = ?, plan_expires_at = ? WHERE id = ?`,
        [nextPlan, nextExpiry, buyer.id]
      );
      planActivated = nextPlan;
      planExpiresAt = nextExpiry;

      // 20% referral commission when a referred user buys the 1-year plan
      const effectiveReferrerId =
        order.referrer_user_id ?? buyer.referred_by_user_id;
      if (
        order.order_type === 'YEARLY_PLAN' &&
        effectiveReferrerId &&
        effectiveReferrerId !== buyer.id
      ) {
        const commPercent = pricing.referralCommissionPercent;
        const commAmount =
          Math.round(order.amount * (commPercent / 100) * 100) / 100;
        if (commAmount > 0) {
          const existingComm = await queryOne<{ id: number }>(
            tx,
            'SELECT id FROM referral_commissions WHERE payment_order_id = ?',
            [order.id]
          );
          if (!existingComm) {
            await runSql(
              tx,
              `INSERT INTO referral_commissions (
                referrer_user_id, referred_user_id, payment_order_id,
                plan_amount, commission_percent, commission_amount, status, created_at
              ) VALUES (?, ?, ?, ?, ?, ?, 'CREDITED', ?)`,
              [
                effectiveReferrerId,
                buyer.id,
                order.id,
                order.amount,
                commPercent,
                commAmount,
                nowIso,
              ]
            );
            await runSql(
              tx,
              `UPDATE users SET commission_balance = commission_balance + ? WHERE id = ?`,
              [commAmount, effectiveReferrerId]
            );
            commissionCredited = commAmount;
          }
        }
      }
    }

    await runSql(
      tx,
      `UPDATE payment_orders
       SET status = 'PAID', cf_payment_id = COALESCE(?, cf_payment_id), fulfilled_at = ?, updated_at = ?
       WHERE id = ?`,
      [resolvedCfPaymentId, nowIso, nowIso, order.id]
    );

    const updatedOrder = await queryOne<PaymentOrderRow>(
      tx,
      'SELECT * FROM payment_orders WHERE id = ?',
      [order.id]
    );

    await tx.commit();

    return {
      order: updatedOrder ?? order,
      paid: true,
      coupon: issuedCoupon,
      planActivated,
      planExpiresAt,
      commissionCredited,
    };
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Ignore rollback error
    }
    throw err;
  }
}

export interface CustomerAccountPanelData {
  user: {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    referralCode: string;
    profileCompleted: boolean;
    activePlan: PlanType;
    planExpiresAt: string | null;
    isPlanActive: boolean;
    commissionBalance: number;
  };
  stats: {
    totalCouponsOwned: number;
    activeCouponsCount: number;
    redeemedCouponsCount: number;
    expiredCouponsCount: number;
    totalMoneySaved: number;
  };
  referral: {
    referralCode: string;
    commissionPercent: number;
    referredUsersCount: number;
    yearlyConversionsCount: number;
    totalCommissionEarned: number;
    commissions: Array<{
      id: number;
      referredUserName: string;
      planAmount: number;
      commissionPercent: number;
      commissionAmount: number;
      status: string;
      createdAt: string;
    }>;
  };
  coupons: CustomerCouponView[];
  orders: PaymentOrderRow[];
  pricing: PlatformPricing;
}

export async function getCustomerAccountPanel(
  userId: number
): Promise<CustomerAccountPanelData> {
  const db = await getDb();
  let user = await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [
    userId,
  ]);
  if (!user) {
    throw new ServiceError('Customer account not found.', 404, 'USER_NOT_FOUND');
  }

  if (!user.referral_code) {
    const code = buildReferralCode(user.name);
    await runSql(db, 'UPDATE users SET referral_code = ? WHERE id = ?', [
      code,
      user.id,
    ]);
    user = (await queryOne<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [user.id])) ?? user;
  }

  const [coupons, orders, pricing, refCountRow, commRows] = await Promise.all([
    listCustomerCoupons(userId),
    queryAll<PaymentOrderRow>(
      db,
      'SELECT * FROM payment_orders WHERE user_id = ? ORDER BY id DESC LIMIT 30',
      [userId]
    ),
    getPlatformPricing(),
    queryOne<{ count: number }>(
      db,
      'SELECT COUNT(*) AS count FROM users WHERE referred_by_user_id = ?',
      [userId]
    ),
    queryAll<{
      id: number;
      referred_name: string;
      plan_amount: number;
      commission_percent: number;
      commission_amount: number;
      status: string;
      created_at: string;
    }>(
      db,
      `SELECT rc.id, u.name AS referred_name, rc.plan_amount, rc.commission_percent,
              rc.commission_amount, rc.status, rc.created_at
       FROM referral_commissions rc
       JOIN users u ON u.id = rc.referred_user_id
       WHERE rc.referrer_user_id = ?
       ORDER BY rc.id DESC
       LIMIT 30`,
      [userId]
    ),
  ]);

  const activeCouponsCount = coupons.filter((c) => c.status === 'ACTIVE').length;
  const redeemedCoupons = coupons.filter((c) => c.status === 'USED');
  const expiredCouponsCount = coupons.filter((c) => c.status === 'EXPIRED').length;
  const totalMoneySaved =
    Math.round(
      redeemedCoupons.reduce((sum, c) => sum + (c.discountAmount ?? 0), 0) * 100
    ) / 100;
  const totalCommissionEarned =
    Math.round(
      commRows.reduce((sum, r) => sum + r.commission_amount, 0) * 100
    ) / 100;

  return {
    user: {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      referralCode: user.referral_code ?? '',
      profileCompleted: hasCustomerCompletedProfile(user),
      activePlan: user.active_plan,
      planExpiresAt: user.plan_expires_at,
      isPlanActive: isPlanCurrentlyActive(user),
      commissionBalance: user.commission_balance ?? 0,
    },
    stats: {
      totalCouponsOwned: coupons.length,
      activeCouponsCount,
      redeemedCouponsCount: redeemedCoupons.length,
      expiredCouponsCount,
      totalMoneySaved,
    },
    referral: {
      referralCode: user.referral_code ?? '',
      commissionPercent: pricing.referralCommissionPercent,
      referredUsersCount: refCountRow?.count ?? 0,
      yearlyConversionsCount: commRows.length,
      totalCommissionEarned,
      commissions: commRows.map((r) => ({
        id: r.id,
        referredUserName: r.referred_name,
        planAmount: r.plan_amount,
        commissionPercent: r.commission_percent,
        commissionAmount: r.commission_amount,
        status: r.status,
        createdAt: r.created_at,
      })),
    },
    coupons,
    orders,
    pricing,
  };
}

export async function listTopRatedShops(limit = 12): Promise<ShopDirectoryItem[]> {
  const db = await getDb();
  const rows = await queryAll<{
    id: number;
    slug: string;
    name: string;
    category: string;
    tagline: string;
    description: string;
    image_url: string | null;
    address: string;
    maps_url: string | null;
    shop_code: string;
    total_offers: number;
    is_top_rated: number;
    top_rated_rank: number | null;
    rating: number;
  }>(
    db,
    `SELECT id, slug, name, category, tagline, description, image_url, address, maps_url, shop_code, total_offers,
            is_top_rated, top_rated_rank, rating
     FROM shops
     WHERE is_top_rated = 1
     ORDER BY COALESCE(top_rated_rank, 9999) ASC, id ASC
     LIMIT ?`,
    [limit]
  );

  return rows.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    category: s.category,
    tagline: s.tagline,
    description: s.description ?? '',
    imageUrl: s.image_url ?? null,
    address: s.address,
    mapsUrl: s.maps_url ?? null,
    shopCode: s.shop_code,
    totalOffers: s.total_offers,
    isTopRated: true,
    topRatedRank: s.top_rated_rank ?? null,
    rating: typeof s.rating === 'number' ? s.rating : 4.8,
  }));
}

export async function updateTopRatedShops(params: {
  orderedShopIds: number[];
}): Promise<ShopDirectoryItem[]> {
  const uniqueIds: number[] = [];
  const seen = new Set<number>();
  for (const id of params.orderedShopIds) {
    if (Number.isInteger(id) && id > 0 && !seen.has(id)) {
      seen.add(id);
      uniqueIds.push(id);
    }
  }

  const db = await getDb();
  const tx = await db.transaction('write');
  try {
    await runSql(
      tx,
      'UPDATE shops SET is_top_rated = 0, top_rated_rank = NULL'
    );
    for (let i = 0; i < uniqueIds.length; i += 1) {
      await runSql(
        tx,
        'UPDATE shops SET is_top_rated = 1, top_rated_rank = ? WHERE id = ?',
        [i + 1, uniqueIds[i]]
      );
    }
    await tx.commit();
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Ignore rollback error
    }
    throw err;
  }

  return listTopRatedShops(24);
}

export async function loginUnifiedAccount(params: {
  identifier: string;
  password: string;
  ipKey?: string;
}): Promise<{
  user: UserRow;
  shop: ShopRow | null;
  portal: PortalType;
  redirectTo: string;
}> {
  const trimmedId = params.identifier.trim();
  const configuredOwnerEmail = normalizeEmail(process.env.OWNER_EMAIL ?? '');
  if (
    configuredOwnerEmail &&
    trimmedId.includes('@') &&
    normalizeEmail(trimmedId) === configuredOwnerEmail
  ) {
    const { user, shop } = await loginMasterOwner({
      email: trimmedId,
      password: params.password,
      ipKey: params.ipKey,
    });
    return {
      user,
      shop,
      portal: 'OWNER',
      redirectTo: '/owner',
    };
  }

  const idInfo = parseAuthIdentifier(trimmedId);
  if (!params.password) {
    throw new ServiceError('Password is required.', 400, 'PASSWORD_REQUIRED');
  }

  const db = await getDb();
  const user = await queryOne<UserRow>(
    db,
    idInfo.kind === 'email'
      ? 'SELECT * FROM users WHERE email = ?'
      : 'SELECT * FROM users WHERE phone = ?',
    [idInfo.value]
  );

  const valid =
    user?.password_hash
      ? verifyPassword(params.password, user.password_hash)
      : (() => {
          verifyPassword(params.password, DUMMY_PASSWORD_HASH);
          return false;
        })();

  if (!user || !valid) {
    throw new ServiceError(
      'Invalid email/mobile or password.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  if (user.role === 'CASHIER' || (user.role === 'OWNER' && user.shop_id !== null)) {
    let shop: ShopRow | null = null;
    if (user.shop_id !== null) {
      shop =
        (await queryOne<ShopRow>(db, 'SELECT * FROM shops WHERE id = ?', [
          user.shop_id,
        ])) ?? null;
    }
    if (!shop && user.role === 'OWNER') {
      shop =
        (await queryOne<ShopRow>(
          db,
          'SELECT * FROM shops WHERE owner_user_id = ? ORDER BY id ASC LIMIT 1',
          [user.id]
        )) ?? null;
    }
    if (!shop) {
      throw new ServiceError(
        'No restaurant is assigned to this account yet.',
        403,
        'SHOP_NOT_FOUND'
      );
    }
    return {
      user,
      shop,
      portal: user.role === 'OWNER' ? 'OWNER' : 'CASHIER',
      redirectTo: '/restaurant',
    };
  }

  return {
    user,
    shop: null,
    portal: 'CUSTOMER',
    redirectTo: '/account',
  };
}

export interface RestaurantDashboardData {
  shop: {
    id: number;
    slug: string;
    name: string;
    category: string;
    tagline: string;
    description: string;
    imageUrl: string | null;
    address: string;
    shopCode: string;
    rating: number;
    isTopRated: boolean;
  };
  metrics: {
    totalOffers: number;
    activeOffers: number;
    totalMaxCoupons: number;
    totalIssued: number;
    totalRedeemed: number;
    couponsLeft: number;
    pendingRedemption: number;
    totalOriginalBill: number;
    totalDiscountGiven: number;
    totalFinalRevenue: number;
  };
  offers: Array<{
    id: number;
    title: string;
    discountType: DiscountType;
    discountValue: number;
    minBill: number;
    price: number;
    maxCoupons: number;
    issuedCount: number;
    redeemedCount: number;
    leftToClaim: number;
    status: OfferStatus;
    validUntil: string;
    salesVolume: number;
  }>;
  dailySales: Array<{
    date: string;
    redemptions: number;
    originalBill: number;
    discountGiven: number;
    finalSales: number;
  }>;
  recentRedemptions: Array<{
    id: number;
    code: string;
    offerTitle: string;
    customerName: string;
    originalBill: number;
    discountAmount: number;
    finalBill: number;
    redeemedAt: string;
  }>;
}

export async function getRestaurantDashboard(
  shopId: number
): Promise<RestaurantDashboardData> {
  const db = await getDb();
  const shop = await queryOne<ShopRow>(db, 'SELECT * FROM shops WHERE id = ?', [
    shopId,
  ]);
  if (!shop) {
    throw new ServiceError('Restaurant not found.', 404, 'SHOP_NOT_FOUND');
  }

  const [offersRows, offerSalesRows, dailyRows, recentRedRows] = await Promise.all([
    queryAll<OfferRow>(
      db,
      'SELECT * FROM offers WHERE shop_id = ? ORDER BY id DESC',
      [shopId]
    ),
    queryAll<{ offer_id: number; sales_total: number }>(
      db,
      `SELECT offer_id, COALESCE(SUM(final_bill), 0) AS sales_total
       FROM coupons
       WHERE shop_id = ? AND status = 'USED'
       GROUP BY offer_id`,
      [shopId]
    ),
    queryAll<{
      day: string;
      redemptions: number;
      original_bill: number;
      discount_given: number;
      final_sales: number;
    }>(
      db,
      `SELECT SUBSTR(redeemed_at, 1, 10) AS day,
              COUNT(*) AS redemptions,
              COALESCE(SUM(original_bill), 0) AS original_bill,
              COALESCE(SUM(discount_amount), 0) AS discount_given,
              COALESCE(SUM(final_bill), 0) AS final_sales
       FROM coupons
       WHERE shop_id = ? AND status = 'USED' AND redeemed_at IS NOT NULL
       GROUP BY SUBSTR(redeemed_at, 1, 10)
       ORDER BY day DESC
       LIMIT 14`,
      [shopId]
    ),
    queryAll<{
      id: number;
      code: string;
      offer_title: string;
      customer_name: string;
      original_bill: number;
      discount_amount: number;
      final_bill: number;
      redeemed_at: string;
    }>(
      db,
      `SELECT c.id, c.code, o.title AS offer_title, u.name AS customer_name,
              c.original_bill, c.discount_amount, c.final_bill, c.redeemed_at
       FROM coupons c
       JOIN offers o ON o.id = c.offer_id
       JOIN users u ON u.id = c.customer_user_id
       WHERE c.shop_id = ? AND c.status = 'USED'
       ORDER BY c.redeemed_at DESC, c.id DESC
       LIMIT 25`,
      [shopId]
    ),
  ]);

  const salesByOffer = new Map(offerSalesRows.map((r) => [r.offer_id, r.sales_total]));
  const totalMaxCoupons = offersRows.reduce((s, o) => s + o.max_coupons, 0);
  const totalIssued = offersRows.reduce((s, o) => s + o.issued_count, 0);
  const totalRedeemed = offersRows.reduce((s, o) => s + o.redeemed_count, 0);

  return {
    shop: {
      id: shop.id,
      slug: shop.slug,
      name: shop.name,
      category: shop.category,
      tagline: shop.tagline,
      description: shop.description ?? '',
      imageUrl: shop.image_url ?? null,
      address: shop.address,
      shopCode: shop.shop_code,
      rating: typeof shop.rating === 'number' ? shop.rating : 4.8,
      isTopRated: shop.is_top_rated === 1,
    },
    metrics: {
      totalOffers: offersRows.length,
      activeOffers: offersRows.filter((o) => o.status === 'ACTIVE').length,
      totalMaxCoupons,
      totalIssued,
      totalRedeemed,
      couponsLeft: Math.max(0, totalMaxCoupons - totalIssued),
      pendingRedemption: Math.max(0, totalIssued - totalRedeemed),
      totalOriginalBill: Math.round((shop.total_original_bill ?? 0) * 100) / 100,
      totalDiscountGiven: Math.round((shop.total_discount_given ?? 0) * 100) / 100,
      totalFinalRevenue: Math.round((shop.total_final_revenue ?? 0) * 100) / 100,
    },
    offers: offersRows.map((o) => ({
      id: o.id,
      title: o.title,
      discountType: o.discount_type,
      discountValue: o.discount_value,
      minBill: o.min_bill,
      price: typeof o.price === 'number' ? o.price : 29,
      maxCoupons: o.max_coupons,
      issuedCount: o.issued_count,
      redeemedCount: o.redeemed_count,
      leftToClaim: Math.max(0, o.max_coupons - o.issued_count),
      status: o.status,
      validUntil: o.valid_until,
      salesVolume: Math.round((salesByOffer.get(o.id) ?? 0) * 100) / 100,
    })),
    dailySales: dailyRows.map((d) => ({
      date: d.day,
      redemptions: d.redemptions,
      originalBill: Math.round(d.original_bill * 100) / 100,
      discountGiven: Math.round(d.discount_given * 100) / 100,
      finalSales: Math.round(d.final_sales * 100) / 100,
    })),
    recentRedemptions: recentRedRows.map((r) => ({
      id: r.id,
      code: r.code,
      offerTitle: r.offer_title,
      customerName: r.customer_name,
      originalBill: r.original_bill,
      discountAmount: r.discount_amount,
      finalBill: r.final_bill,
      redeemedAt: r.redeemed_at,
    })),
  };
}

export interface OwnerAdminExtrasData {
  pricing: PlatformPricing;
  topRatedShops: ShopDirectoryItem[];
  allShopsList: ShopDirectoryItem[];
  users: Array<{
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    role: string;
    referralCode: string | null;
    referredByName: string | null;
    activePlan: PlanType;
    planExpiresAt: string | null;
    commissionBalance: number;
    couponsOwned: number;
    couponsRedeemed: number;
    totalSaved: number;
    createdAt: string;
  }>;
  orders: Array<{
    id: number;
    orderId: string;
    userName: string;
    userPhone: string | null;
    orderType: OrderType;
    amount: number;
    status: string;
    gatewayMode: string;
    referralCodeUsed: string | null;
    createdAt: string;
  }>;
  commissions: Array<{
    id: number;
    referrerName: string;
    referredName: string;
    planAmount: number;
    commissionPercent: number;
    commissionAmount: number;
    status: string;
    createdAt: string;
  }>;
  dailySubscribers: Array<{
    id: number;
    phone: string;
    name: string | null;
    createdAt: string;
  }>;
  contactMessages: ContactMessageRow[];
  cashfreeStatus: {
    configured: boolean;
    env: 'sandbox' | 'production';
    webhookConfigured: boolean;
    modeLabel: string;
  };
}

export async function getOwnerAdminExtras(): Promise<OwnerAdminExtrasData> {
  const db = await getDb();
  const [
    pricing,
    topRatedShops,
    directory,
    usersRows,
    ordersRows,
    commRows,
    subRows,
    msgRows,
  ] = await Promise.all([
    getPlatformPricing(),
    listTopRatedShops(24),
    listShopsDirectory({ page: 1, pageSize: 50 }),
    queryAll<{
      id: number;
      name: string;
      phone: string | null;
      email: string | null;
      role: string;
      referral_code: string | null;
      referred_by_name: string | null;
      active_plan: PlanType;
      plan_expires_at: string | null;
      commission_balance: number;
      coupons_owned: number;
      coupons_redeemed: number;
      total_saved: number;
      created_at: string;
    }>(
      db,
      `SELECT u.id, u.name, u.phone, u.email, u.role, u.referral_code,
              ref.name AS referred_by_name, u.active_plan, u.plan_expires_at,
              u.commission_balance, u.created_at,
              COUNT(c.id) AS coupons_owned,
              COALESCE(SUM(CASE WHEN c.status = 'USED' THEN 1 ELSE 0 END), 0) AS coupons_redeemed,
              COALESCE(SUM(CASE WHEN c.status = 'USED' THEN COALESCE(c.discount_amount, 0) ELSE 0 END), 0) AS total_saved
       FROM users u
       LEFT JOIN users ref ON ref.id = u.referred_by_user_id
       LEFT JOIN coupons c ON c.customer_user_id = u.id
       GROUP BY u.id
       ORDER BY u.id DESC
       LIMIT 200`
    ),
    queryAll<{
      id: number;
      order_id: string;
      user_name: string;
      user_phone: string | null;
      order_type: OrderType;
      amount: number;
      status: string;
      gateway_mode: string;
      referral_code_used: string | null;
      created_at: string;
    }>(
      db,
      `SELECT po.id, po.order_id, u.name AS user_name, u.phone AS user_phone,
              po.order_type, po.amount, po.status, po.gateway_mode, po.referral_code_used, po.created_at
       FROM payment_orders po
       JOIN users u ON u.id = po.user_id
       ORDER BY po.id DESC
       LIMIT 100`
    ),
    queryAll<{
      id: number;
      referrer_name: string;
      referred_name: string;
      plan_amount: number;
      commission_percent: number;
      commission_amount: number;
      status: string;
      created_at: string;
    }>(
      db,
      `SELECT rc.id, r1.name AS referrer_name, r2.name AS referred_name,
              rc.plan_amount, rc.commission_percent, rc.commission_amount, rc.status, rc.created_at
       FROM referral_commissions rc
       JOIN users r1 ON r1.id = rc.referrer_user_id
       JOIN users r2 ON r2.id = rc.referred_user_id
       ORDER BY rc.id DESC
       LIMIT 100`
    ),
    queryAll<{ id: number; phone: string; name: string | null; created_at: string }>(
      db,
      'SELECT id, phone, name, created_at FROM daily_deal_subscribers ORDER BY id DESC LIMIT 100'
    ),
    queryAll<ContactMessageRow>(
      db,
      'SELECT * FROM contact_messages ORDER BY id DESC LIMIT 100'
    ),
  ]);

  return {
    pricing,
    topRatedShops,
    allShopsList: directory.shops,
    users: usersRows.map((u) => ({
      id: u.id,
      name: u.name,
      phone: u.phone,
      email: u.email,
      role: u.role,
      referralCode: u.referral_code,
      referredByName: u.referred_by_name,
      activePlan: u.active_plan,
      planExpiresAt: u.plan_expires_at,
      commissionBalance: u.commission_balance ?? 0,
      couponsOwned: u.coupons_owned,
      couponsRedeemed: u.coupons_redeemed,
      totalSaved: Math.round((u.total_saved ?? 0) * 100) / 100,
      createdAt: u.created_at,
    })),
    orders: ordersRows.map((o) => ({
      id: o.id,
      orderId: o.order_id,
      userName: o.user_name,
      userPhone: o.user_phone,
      orderType: o.order_type,
      amount: o.amount,
      status: o.status,
      gatewayMode: o.gateway_mode,
      referralCodeUsed: o.referral_code_used,
      createdAt: o.created_at,
    })),
    commissions: commRows.map((c) => ({
      id: c.id,
      referrerName: c.referrer_name,
      referredName: c.referred_name,
      planAmount: c.plan_amount,
      commissionPercent: c.commission_percent,
      commissionAmount: c.commission_amount,
      status: c.status,
      createdAt: c.created_at,
    })),
    dailySubscribers: subRows.map((s) => ({
      id: s.id,
      phone: s.phone,
      name: s.name,
      createdAt: s.created_at,
    })),
    contactMessages: msgRows,
    cashfreeStatus: (() => {
      const cfg = getCashfreeConfig();
      const modeLabel = !cfg.configured
        ? 'Built-in Sandbox Simulator (TEST_MODE)'
        : cfg.env === 'production'
          ? 'Cashfree Live PG (Production)'
          : 'Cashfree Sandbox PG';
      return {
        configured: cfg.configured,
        env: cfg.env,
        webhookConfigured: Boolean(cfg.webhookSecret),
        modeLabel,
      };
    })(),
  };
}

export async function subscribeDailyDealPhone(params: {
  phone: string;
  name?: string;
}): Promise<{ phone: string; alreadySubscribed: boolean }> {
  const normalizedPhone = normalizePhone(params.phone);
  if (!normalizedPhone) {
    throw new ServiceError(
      'Enter a valid 10 to 15 digit mobile number.',
      400,
      'INVALID_PHONE'
    );
  }
  const db = await getDb();
  const existing = await queryOne<{ id: number }>(
    db,
    'SELECT id FROM daily_deal_subscribers WHERE phone = ?',
    [normalizedPhone]
  );
  if (existing) {
    return { phone: normalizedPhone, alreadySubscribed: true };
  }
  await runSql(
    db,
    'INSERT INTO daily_deal_subscribers (phone, name, created_at) VALUES (?, ?, ?)',
    [normalizedPhone, params.name?.trim() || null, new Date().toISOString()]
  );
  return { phone: normalizedPhone, alreadySubscribed: false };
}

export async function submitContactMessage(params: {
  name: string;
  phone?: string;
  email?: string;
  topic?: string;
  message: string;
}): Promise<ContactMessageRow> {
  const name = params.name.trim();
  const message = params.message.trim();
  const topic = params.topic?.trim() || 'General Inquiry';
  if (name.length < 2 || name.length > 80) {
    throw new ServiceError('Please enter your name (2–80 characters).', 400);
  }
  if (message.length < 5 || message.length > 1500) {
    throw new ServiceError('Please enter a message (5–1500 characters).', 400);
  }

  const phone = params.phone?.trim()
    ? normalizePhone(params.phone) ?? params.phone.trim().slice(0, 20)
    : null;
  const email = params.email?.trim()
    ? normalizeEmail(params.email) ?? params.email.trim().slice(0, 120)
    : null;
  if (!phone && !email) {
    throw new ServiceError('Please provide a phone number or email address.', 400);
  }

  const db = await getDb();
  const now = new Date().toISOString();
  const res = await runSql(
    db,
    `INSERT INTO contact_messages (name, phone, email, topic, message, status, created_at)
     VALUES (?, ?, ?, ?, ?, 'NEW', ?)`,
    [name, phone, email, topic, message, now]
  );

  const created = await queryOne<ContactMessageRow>(
    db,
    'SELECT * FROM contact_messages WHERE id = ?',
    [res.lastInsertRowid]
  );
  if (!created) {
    throw new ServiceError('Failed to save contact message.', 500);
  }
  return created;
}
