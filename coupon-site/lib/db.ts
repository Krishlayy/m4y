import {
  createClient,
  type Client,
  type InValue,
  type Row,
  type Transaction,
} from '@libsql/client';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export type DbExecutor = Client | Transaction;
export type { Client, InValue, Transaction };

export type UserRole = 'CUSTOMER' | 'OWNER' | 'CASHIER';
export type PlanType = 'NONE' | 'MONTHLY' | 'YEARLY';
export type OrderType = 'SINGLE_COUPON' | 'MONTHLY_PLAN' | 'YEARLY_PLAN';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';
export type DiscountType = 'PERCENT' | 'FLAT';
export type OfferStatus = 'ACTIVE' | 'PAUSED';
export type CouponStatus = 'ACTIVE' | 'USED' | 'EXPIRED';
export type RedemptionOutcome =
  | 'REDEEMED'
  | 'REJECTED_NOT_FOUND'
  | 'REJECTED_WRONG_SHOP'
  | 'REJECTED_EXPIRED'
  | 'REJECTED_ALREADY_USED'
  | 'REJECTED_INVALID_BILL';

export interface ShopRow {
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
  owner_user_id: number | null;
  is_top_rated: number;
  top_rated_rank: number | null;
  rating: number;
  total_offers: number;
  total_issued: number;
  total_redeemed: number;
  total_original_bill: number;
  total_discount_given: number;
  total_final_revenue: number;
  total_blocked_attempts: number;
  created_at: string;
}

export interface UserRow {
  id: number;
  phone: string | null;
  email: string | null;
  password_hash: string | null;
  google_sub: string | null;
  avatar_url: string | null;
  name: string;
  role: UserRole;
  shop_id: number | null;
  referral_code: string | null;
  referred_by_user_id: number | null;
  profile_completed: number;
  active_plan: PlanType;
  plan_expires_at: string | null;
  commission_balance: number;
  created_at: string;
}

export interface OfferRow {
  id: number;
  shop_id: number;
  title: string;
  description: string;
  discount_type: DiscountType;
  discount_value: number;
  min_bill: number;
  price: number;
  code_prefix: string;
  valid_until: string;
  max_coupons: number;
  issued_count: number;
  redeemed_count: number;
  status: OfferStatus;
  created_by_user_id: number;
  created_at: string;
}

export interface PaymentOrderRow {
  id: number;
  order_id: string;
  cf_order_id: string | null;
  payment_session_id: string | null;
  user_id: number;
  order_type: OrderType;
  offer_id: number | null;
  amount: number;
  currency: string;
  referral_code_used: string | null;
  referrer_user_id: number | null;
  status: PaymentStatus;
  gateway_mode: 'CASHFREE_LIVE' | 'CASHFREE_SANDBOX' | 'TEST_MODE';
  cf_payment_id: string | null;
  fulfilled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReferralCommissionRow {
  id: number;
  referrer_user_id: number;
  referred_user_id: number;
  payment_order_id: number;
  plan_amount: number;
  commission_percent: number;
  commission_amount: number;
  status: 'CREDITED' | 'PAID_OUT';
  created_at: string;
}

export interface ContactMessageRow {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  topic: string;
  message: string;
  status: 'NEW' | 'RESOLVED';
  created_at: string;
}

export interface CouponRow {
  id: number;
  code: string;
  qr_token: string;
  offer_id: number;
  shop_id: number;
  customer_user_id: number;
  status: CouponStatus;
  issued_at: string;
  expires_at: string;
  redeemed_at: string | null;
  redeemed_by_user_id: number | null;
  original_bill: number | null;
  discount_amount: number | null;
  final_bill: number | null;
}

const globalForDb = globalThis as unknown as {
  __slicePerkClient?: Client;
  __slicePerkDbKey?: string;
  __slicePerkReadyPromise?: Promise<Client>;
};

function resolveDbConnection(): {
  key: string;
  url: string;
  authToken?: string;
  isLocalFile: boolean;
  localFilePath: string | null;
} {
  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
  if (tursoUrl) {
    const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
    return {
      key: `turso:${tursoUrl}`,
      url: tursoUrl,
      authToken,
      isLocalFile: false,
      localFilePath: null,
    };
  }

  const configured = process.env.DATABASE_PATH?.trim();
  if (configured === ':memory:') {
    return {
      key: ':memory:',
      url: ':memory:',
      isLocalFile: true,
      localFilePath: null,
    };
  }

  const localPath = configured
    ? path.isAbsolute(configured)
      ? configured
      : path.join(/*turbopackIgnore: true*/ process.cwd(), configured)
    : path.join(/*turbopackIgnore: true*/ process.cwd(), '.data', 'sliceperk.db');

  return {
    key: `file:${localPath}`,
    url: pathToFileURL(localPath).href,
    isLocalFile: true,
    localFilePath: localPath,
  };
}

export function resolveUploadsDir(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured && configured !== ':memory:') {
    const resolved = path.isAbsolute(configured)
      ? configured
      : path.join(/*turbopackIgnore: true*/ process.cwd(), configured);
    return path.join(path.dirname(resolved), 'uploads');
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), '.data', 'uploads');
}

function rowToObject<T>(columns: string[], row: Row): T {
  const obj: Record<string, unknown> = {};
  for (let i = 0; i < columns.length; i += 1) {
    obj[columns[i]] = row[i];
  }
  return obj as T;
}

export async function queryOne<T>(
  db: DbExecutor,
  sql: string,
  args: InValue[] = []
): Promise<T | undefined> {
  const res = await db.execute({ sql, args });
  if (res.rows.length === 0) {
    return undefined;
  }
  return rowToObject<T>(res.columns, res.rows[0]);
}

export async function queryAll<T>(
  db: DbExecutor,
  sql: string,
  args: InValue[] = []
): Promise<T[]> {
  const res = await db.execute({ sql, args });
  return res.rows.map((r) => rowToObject<T>(res.columns, r));
}

export async function runSql(
  db: DbExecutor,
  sql: string,
  args: InValue[] = []
): Promise<{ lastInsertRowid: number; rowsAffected: number }> {
  const res = await db.execute({ sql, args });
  return {
    lastInsertRowid: Number(res.lastInsertRowid ?? 0),
    rowsAffected: res.rowsAffected,
  };
}

export async function withTransaction<T>(
  fn: (tx: Transaction) => Promise<T>
): Promise<T> {
  const db = await getDb();
  const tx = await db.transaction('write');
  try {
    const result = await fn(tx);
    await tx.commit();
    return result;
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // Ignore rollback errors
    }
    throw err;
  }
}

async function ensureShopColumns(db: Client): Promise<void> {
  const cols = await queryAll<{ name: string }>(
    db,
    'PRAGMA table_info(shops)'
  );
  const names = new Set(cols.map((c) => c.name));

  const additions: Array<[string, string]> = [
    ['category', `TEXT NOT NULL DEFAULT 'Dining & Retail'`],
    ['description', `TEXT NOT NULL DEFAULT ''`],
    ['image_url', `TEXT`],
    ['maps_url', `TEXT`],
    ['owner_user_id', `INTEGER`],
    ['is_top_rated', `INTEGER NOT NULL DEFAULT 0`],
    ['top_rated_rank', `INTEGER`],
    ['rating', `REAL NOT NULL DEFAULT 4.8`],
    ['total_offers', `INTEGER NOT NULL DEFAULT 0`],
    ['total_issued', `INTEGER NOT NULL DEFAULT 0`],
    ['total_redeemed', `INTEGER NOT NULL DEFAULT 0`],
    ['total_original_bill', `REAL NOT NULL DEFAULT 0`],
    ['total_discount_given', `REAL NOT NULL DEFAULT 0`],
    ['total_final_revenue', `REAL NOT NULL DEFAULT 0`],
    ['total_blocked_attempts', `INTEGER NOT NULL DEFAULT 0`],
  ];

  for (const [colName, colDef] of additions) {
    if (!names.has(colName)) {
      await db.execute(`ALTER TABLE shops ADD COLUMN ${colName} ${colDef};`);
    }
  }

  await db.execute(`
    UPDATE shops
    SET owner_user_id = (
      SELECT id FROM users
      WHERE users.shop_id = shops.id AND users.role = 'OWNER'
      LIMIT 1
    )
    WHERE owner_user_id IS NULL;
  `);
}

async function ensureUserColumns(db: Client): Promise<void> {
  const cols = await queryAll<{ name: string; notnull: number }>(
    db,
    'PRAGMA table_info(users)'
  );
  const phoneCol = cols.find((c) => c.name === 'phone');
  const names = new Set(cols.map((c) => c.name));

  if (
    (phoneCol && phoneCol.notnull === 1) ||
    !names.has('email') ||
    !names.has('password_hash') ||
    !names.has('google_sub')
  ) {
    await db.execute('PRAGMA foreign_keys = OFF;');
    const tx = await db.transaction('write');
    try {
      await tx.execute(`
        CREATE TABLE users_migrated (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          phone TEXT UNIQUE,
          email TEXT,
          password_hash TEXT,
          google_sub TEXT,
          avatar_url TEXT,
          name TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('CUSTOMER', 'OWNER', 'CASHIER')),
          shop_id INTEGER REFERENCES shops(id),
          created_at TEXT NOT NULL
        );
      `);
      const emailSel = names.has('email') ? 'email' : 'NULL';
      const pwdSel = names.has('password_hash') ? 'password_hash' : 'NULL';
      const gSel = names.has('google_sub') ? 'google_sub' : 'NULL';
      const avSel = names.has('avatar_url') ? 'avatar_url' : 'NULL';

      await tx.execute(`
        INSERT INTO users_migrated (
          id, phone, email, password_hash, google_sub, avatar_url, name, role, shop_id, created_at
        )
        SELECT id, phone, ${emailSel}, ${pwdSel}, ${gSel}, ${avSel}, name, role, shop_id, created_at
        FROM users;
      `);
      await tx.execute('DROP TABLE users;');
      await tx.execute('ALTER TABLE users_migrated RENAME TO users;');
      await tx.commit();
    } catch (err) {
      try {
        await tx.rollback();
      } catch {
        // Ignore rollback failure
      }
      throw err;
    } finally {
      await db.execute('PRAGMA foreign_keys = ON;');
    }
  }

  const latestCols = await queryAll<{ name: string }>(
    db,
    'PRAGMA table_info(users)'
  );
  const latestNames = new Set(latestCols.map((c) => c.name));
  const userAdditions: Array<[string, string]> = [
    ['referral_code', `TEXT`],
    ['referred_by_user_id', `INTEGER`],
    ['profile_completed', `INTEGER NOT NULL DEFAULT 0`],
    ['active_plan', `TEXT NOT NULL DEFAULT 'NONE'`],
    ['plan_expires_at', `TEXT`],
    ['commission_balance', `REAL NOT NULL DEFAULT 0`],
  ];

  for (const [colName, colDef] of userAdditions) {
    if (!latestNames.has(colName)) {
      await db.execute(`ALTER TABLE users ADD COLUMN ${colName} ${colDef};`);
    }
  }

  await db.execute(`
    UPDATE users
    SET referral_code = 'SP' || UPPER(PRINTF('%05X', (id * 7919) % 1048575)) || CAST(id AS TEXT)
    WHERE referral_code IS NULL OR TRIM(referral_code) = '';
  `);

  await db.execute(`
    UPDATE users
    SET profile_completed = 1
    WHERE profile_completed = 0
      AND phone IS NOT NULL
      AND TRIM(phone) != ''
      AND TRIM(name) != ''
      AND name != 'Guest Customer';
  `);
}

async function ensureOfferColumns(db: Client): Promise<void> {
  const cols = await queryAll<{ name: string }>(
    db,
    'PRAGMA table_info(offers)'
  );
  const names = new Set(cols.map((c) => c.name));
  if (!names.has('price')) {
    await db.execute(`ALTER TABLE offers ADD COLUMN price REAL NOT NULL DEFAULT 29;`);
  }
}

async function initSchema(db: Client, isLocalFile: boolean): Promise<void> {
  if (isLocalFile) {
    await db.executeMultiple(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA temp_store = MEMORY;
      PRAGMA cache_size = -64000;
      PRAGMA mmap_size = 268435456;
      PRAGMA busy_timeout = 5000;
    `);
  }

  await db.executeMultiple(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS shops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Dining & Retail',
      tagline TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT,
      address TEXT NOT NULL,
      shop_code TEXT NOT NULL UNIQUE,
      owner_user_id INTEGER,
      is_top_rated INTEGER NOT NULL DEFAULT 0,
      top_rated_rank INTEGER,
      rating REAL NOT NULL DEFAULT 4.8,
      total_offers INTEGER NOT NULL DEFAULT 0,
      total_issued INTEGER NOT NULL DEFAULT 0,
      total_redeemed INTEGER NOT NULL DEFAULT 0,
      total_original_bill REAL NOT NULL DEFAULT 0,
      total_discount_given REAL NOT NULL DEFAULT 0,
      total_final_revenue REAL NOT NULL DEFAULT 0,
      total_blocked_attempts INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS auth_lockouts (
      lock_key TEXT PRIMARY KEY,
      failures INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS uploaded_images (
      filename TEXT PRIMARY KEY,
      mime_type TEXT NOT NULL,
      data BLOB NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT UNIQUE,
      email TEXT,
      password_hash TEXT,
      google_sub TEXT,
      avatar_url TEXT,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('CUSTOMER', 'OWNER', 'CASHIER')),
      shop_id INTEGER REFERENCES shops(id),
      referral_code TEXT,
      referred_by_user_id INTEGER,
      profile_completed INTEGER NOT NULL DEFAULT 0,
      active_plan TEXT NOT NULL DEFAULT 'NONE',
      plan_expires_at TEXT,
      commission_balance REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS otp_challenges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      consumed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS offers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shop_id INTEGER NOT NULL REFERENCES shops(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      discount_type TEXT NOT NULL CHECK (discount_type IN ('PERCENT', 'FLAT')),
      discount_value INTEGER NOT NULL CHECK (discount_value > 0),
      min_bill INTEGER NOT NULL DEFAULT 0,
      price REAL NOT NULL DEFAULT 29,
      code_prefix TEXT NOT NULL DEFAULT 'PZ',
      valid_until TEXT NOT NULL,
      max_coupons INTEGER NOT NULL CHECK (max_coupons > 0),
      issued_count INTEGER NOT NULL DEFAULT 0,
      redeemed_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED')),
      created_by_user_id INTEGER NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      qr_token TEXT NOT NULL UNIQUE,
      offer_id INTEGER NOT NULL REFERENCES offers(id),
      shop_id INTEGER NOT NULL REFERENCES shops(id),
      customer_user_id INTEGER NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'USED', 'EXPIRED')),
      issued_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      redeemed_at TEXT,
      redeemed_by_user_id INTEGER REFERENCES users(id),
      original_bill REAL,
      discount_amount REAL,
      final_bill REAL,
      UNIQUE (offer_id, customer_user_id)
    );

    CREATE TABLE IF NOT EXISTS redemption_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code_entered TEXT NOT NULL,
      shop_id INTEGER NOT NULL REFERENCES shops(id),
      cashier_user_id INTEGER NOT NULL REFERENCES users(id),
      coupon_id INTEGER REFERENCES coupons(id),
      outcome TEXT NOT NULL CHECK (
        outcome IN (
          'REDEEMED',
          'REJECTED_NOT_FOUND',
          'REJECTED_WRONG_SHOP',
          'REJECTED_EXPIRED',
          'REJECTED_ALREADY_USED',
          'REJECTED_INVALID_BILL'
        )
      ),
      reason TEXT NOT NULL,
      original_bill REAL,
      discount_amount REAL,
      final_bill REAL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      email TEXT PRIMARY KEY COLLATE NOCASE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL UNIQUE,
      cf_order_id TEXT,
      payment_session_id TEXT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      order_type TEXT NOT NULL CHECK (order_type IN ('SINGLE_COUPON', 'MONTHLY_PLAN', 'YEARLY_PLAN')),
      offer_id INTEGER REFERENCES offers(id),
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      referral_code_used TEXT,
      referrer_user_id INTEGER REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'FAILED')),
      gateway_mode TEXT NOT NULL DEFAULT 'CASHFREE_SANDBOX' CHECK (gateway_mode IN ('CASHFREE_LIVE', 'CASHFREE_SANDBOX', 'TEST_MODE')),
      cf_payment_id TEXT,
      fulfilled_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS referral_commissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      referrer_user_id INTEGER NOT NULL REFERENCES users(id),
      referred_user_id INTEGER NOT NULL REFERENCES users(id),
      payment_order_id INTEGER NOT NULL UNIQUE REFERENCES payment_orders(id),
      plan_amount REAL NOT NULL,
      commission_percent REAL NOT NULL DEFAULT 20,
      commission_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'CREDITED' CHECK (status IN ('CREDITED', 'PAID_OUT')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_deal_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL UNIQUE,
      name TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'RESOLVED')),
      created_at TEXT NOT NULL
    );
  `);

  await ensureShopColumns(db);
  await ensureUserColumns(db);
  await ensureOfferColumns(db);

  await db.executeMultiple(`
    CREATE INDEX IF NOT EXISTS idx_shops_name ON shops(name COLLATE NOCASE);
    CREATE INDEX IF NOT EXISTS idx_shops_category ON shops(category);
    CREATE INDEX IF NOT EXISTS idx_shops_owner ON shops(owner_user_id, id ASC);
    CREATE INDEX IF NOT EXISTS idx_shops_top_rated ON shops(is_top_rated, top_rated_rank ASC, id ASC);
    CREATE INDEX IF NOT EXISTS idx_users_shop_role ON users(shop_id, role);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code) WHERE referral_code IS NOT NULL;
    CREATE INDEX IF NOT EXISTS idx_otp_phone ON otp_challenges(phone, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_offers_active_feed ON offers(status, valid_until, shop_id, id DESC);
    CREATE INDEX IF NOT EXISTS idx_offers_shop_created ON offers(shop_id, id DESC);
    CREATE INDEX IF NOT EXISTS idx_coupons_customer ON coupons(customer_user_id, issued_at DESC, id DESC);
    CREATE INDEX IF NOT EXISTS idx_coupons_shop_status_redeemed ON coupons(shop_id, status, redeemed_at DESC, id DESC);
    CREATE INDEX IF NOT EXISTS idx_coupons_offer ON coupons(offer_id);
    CREATE INDEX IF NOT EXISTS idx_attempts_shop ON redemption_attempts(shop_id, id DESC);
    CREATE INDEX IF NOT EXISTS idx_payment_orders_user ON payment_orders(user_id, id DESC);
    CREATE INDEX IF NOT EXISTS idx_referral_commissions_referrer ON referral_commissions(referrer_user_id, id DESC);
  `);

  const nowSettings = new Date().toISOString();
  const defaults: Array<[string, string]> = [
    ['monthly_plan_price', '199'],
    ['yearly_plan_price', '999'],
    ['default_coupon_price', '29'],
    ['referral_commission_percent', '20'],
  ];
  for (const [k, v] of defaults) {
    await runSql(
      db,
      `INSERT OR IGNORE INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)`,
      [k, v, nowSettings]
    );
  }
}

async function seedInitialData(db: Client): Promise<void> {
  const countRow = await queryOne<{ count: number }>(
    db,
    'SELECT COUNT(*) AS count FROM shops'
  );
  if ((countRow?.count ?? 0) > 0) {
    return;
  }

  const now = new Date().toISOString();
  const tx = await db.transaction('write');

  try {
    // Flagship Shop #1: Mario's Pizza Shop
    const shop1 = await runSql(
      tx,
      `INSERT INTO shops (
        slug, name, category, tagline, description, address, shop_code, is_top_rated, top_rated_rank, rating, total_offers, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1, 4.9, 2, ?)`,
      [
        'marios-pizza',
        "Mario's Pizza Shop",
        'Artisan Pizza',
        'Wood-fired sourdough pizzas & neighborhood counter offers',
        'Authentic 48-hour fermented sourdough crusts baked in our brick oven with San Marzano tomatoes and fresh fior di latte.',
        '42 Brick Oven Lane, Indiranagar',
        'MARIO-PIZZA-01',
        now,
      ]
    );
    const shop1Id = shop1.lastInsertRowid;

    const owner1 = await runSql(
      tx,
      `INSERT INTO users (phone, name, role, shop_id, created_at)
       VALUES (?, ?, 'OWNER', ?, ?)`,
      ['+919876543210', 'Mario Rossi', shop1Id, now]
    );
    const owner1Id = owner1.lastInsertRowid;
    await runSql(tx, 'UPDATE shops SET owner_user_id = ? WHERE id = ?', [
      owner1Id,
      shop1Id,
    ]);

    await runSql(
      tx,
      `INSERT INTO users (phone, name, role, shop_id, created_at)
       VALUES (?, ?, 'CASHIER', ?, ?)`,
      ['+919876543211', 'Counter Cashier', shop1Id, now]
    );

    await runSql(
      tx,
      `INSERT INTO users (phone, name, role, shop_id, created_at)
       VALUES (?, ?, 'CUSTOMER', NULL, ?)`,
      ['+919988776655', 'Rahul', now]
    );

    await runSql(
      tx,
      `INSERT INTO offers (
        shop_id, title, description, discount_type, discount_value, min_bill,
        code_prefix, valid_until, max_coupons, issued_count, redeemed_count,
        status, created_by_user_id, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'ACTIVE', ?, ?)`,
      [
        shop1Id,
        '20% Off All Pizzas',
        "Present your single-use QR pass at Mario's Pizza Shop counter to save 20% on your entire bill.",
        'PERCENT',
        20,
        0,
        'PZ',
        '2026-12-31T23:59:59.999Z',
        500,
        owner1Id,
        now,
      ]
    );

    await runSql(
      tx,
      `INSERT INTO offers (
        shop_id, title, description, discount_type, discount_value, min_bill,
        code_prefix, valid_until, max_coupons, issued_count, redeemed_count,
        status, created_by_user_id, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'ACTIVE', ?, ?)`,
      [
        shop1Id,
        '₹150 Off Family Feast',
        'Flat ₹150 off dine-in or takeaway orders above ₹750.',
        'FLAT',
        150,
        750,
        'FM',
        '2026-12-31T23:59:59.999Z',
        200,
        owner1Id,
        now,
      ]
    );

    // Additional curated outlets so multi-outlet search & filtering feel alive immediately
    const shop2 = await runSql(
      tx,
      `INSERT INTO shops (
        slug, name, category, tagline, description, address, shop_code, is_top_rated, top_rated_rank, rating, total_offers, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 2, 4.8, 1, ?)`,
      [
        'kora-coffee-roasters',
        'Kora Coffee Roasters',
        'Specialty Coffee',
        'Single-origin pour-overs & morning viennoiserie',
        'Small-batch Indian estates roasted fresh each week with laminated croissants baked every morning.',
        '18 Church Street, Central',
        'KORA-CAFE-02',
        now,
      ]
    );
    const shop2Id = shop2.lastInsertRowid;
    const owner2 = await runSql(
      tx,
      `INSERT INTO users (phone, name, role, shop_id, created_at)
       VALUES (?, ?, 'OWNER', ?, ?)`,
      ['+919876543220', 'Ananya Rao', shop2Id, now]
    );
    const owner2Id = owner2.lastInsertRowid;
    await runSql(tx, 'UPDATE shops SET owner_user_id = ? WHERE id = ?', [
      owner2Id,
      shop2Id,
    ]);

    await runSql(
      tx,
      `INSERT INTO offers (
        shop_id, title, description, discount_type, discount_value, min_bill,
        code_prefix, valid_until, max_coupons, issued_count, redeemed_count,
        status, created_by_user_id, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'ACTIVE', ?, ?)`,
      [
        shop2Id,
        '15% Off Morning Pour-Over & Pastry',
        'Valid across all single-origin brews and sourdough croissants.',
        'PERCENT',
        15,
        0,
        'KR',
        '2026-12-31T23:59:59.999Z',
        300,
        owner2Id,
        now,
      ]
    );

    const shop3 = await runSql(
      tx,
      `INSERT INTO shops (
        slug, name, category, tagline, description, address, shop_code, is_top_rated, top_rated_rank, rating, total_offers, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 3, 4.8, 1, ?)`,
      [
        'nori-ramen-house',
        'Nori Ramen House',
        'Japanese Kitchen',
        '18-hour tonkotsu broths & hand-pulled noodles',
        'Slow-simmered broths, crisp gyoza, and house-fermented tare prepared daily.',
        '9th Main, Koramangala 4th Block',
        'NORI-RAMEN-03',
        now,
      ]
    );
    const shop3Id = shop3.lastInsertRowid;
    const owner3 = await runSql(
      tx,
      `INSERT INTO users (phone, name, role, shop_id, created_at)
       VALUES (?, ?, 'OWNER', ?, ?)`,
      ['+919876543230', 'Kenji Takahashi', shop3Id, now]
    );
    const owner3Id = owner3.lastInsertRowid;
    await runSql(tx, 'UPDATE shops SET owner_user_id = ? WHERE id = ?', [
      owner3Id,
      shop3Id,
    ]);

    await runSql(
      tx,
      `INSERT INTO offers (
        shop_id, title, description, discount_type, discount_value, min_bill,
        code_prefix, valid_until, max_coupons, issued_count, redeemed_count,
        status, created_by_user_id, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'ACTIVE', ?, ?)`,
      [
        shop3Id,
        '₹100 Off Signature Ramen Bowl',
        'Applicable on dine-in counter orders of ₹500 or more.',
        'FLAT',
        100,
        500,
        'NR',
        '2026-12-31T23:59:59.999Z',
        250,
        owner3Id,
        now,
      ]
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
}

export async function getDb(): Promise<Client> {
  const conn = resolveDbConnection();

  if (
    globalForDb.__slicePerkReadyPromise &&
    globalForDb.__slicePerkDbKey === conn.key
  ) {
    return globalForDb.__slicePerkReadyPromise;
  }

  if (globalForDb.__slicePerkClient && globalForDb.__slicePerkDbKey !== conn.key) {
    globalForDb.__slicePerkClient.close();
    globalForDb.__slicePerkClient = undefined;
    globalForDb.__slicePerkReadyPromise = undefined;
  }

  const readyPromise = (async () => {
    if (conn.localFilePath) {
      fs.mkdirSync(path.dirname(conn.localFilePath), { recursive: true });
    }
    const client = createClient({
      url: conn.url,
      authToken: conn.authToken,
    });
    await initSchema(client, conn.isLocalFile);
    await seedInitialData(client);
    globalForDb.__slicePerkClient = client;
    return client;
  })();

  globalForDb.__slicePerkDbKey = conn.key;
  globalForDb.__slicePerkReadyPromise = readyPromise;

  try {
    return await readyPromise;
  } catch (err) {
    globalForDb.__slicePerkReadyPromise = undefined;
    globalForDb.__slicePerkDbKey = undefined;
    throw err;
  }
}

export function resetDbForTests(): void {
  if (globalForDb.__slicePerkClient) {
    globalForDb.__slicePerkClient.close();
  }
  globalForDb.__slicePerkClient = undefined;
  globalForDb.__slicePerkDbKey = undefined;
  globalForDb.__slicePerkReadyPromise = undefined;
}
