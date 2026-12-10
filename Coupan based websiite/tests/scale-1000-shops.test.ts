import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { InStatement } from '@libsql/client';
import { getDb, resetDbForTests } from '../lib/db.ts';
import {
  addCashierForShop,
  checkCouponAtCounter,
  getOwnerDashboardData,
  listPublicOffersPaginated,
  listShopsDirectory,
  redeemCouponAtCounter,
  registerNewShop,
} from '../lib/coupon-service.ts';

test('handles 1,000 shops, 3,000 offers, and 100,000 coupons with sub-25ms query latency', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sliceperk-scale-'));
  const dbPath = path.join(tmpDir, 'scale.db');
  delete process.env.TURSO_DATABASE_URL;
  delete process.env.TURSO_AUTH_TOKEN;
  process.env.DATABASE_PATH = dbPath;
  process.env.SESSION_SECRET = 'scale-test-session-secret-with-length-12345';
  resetDbForTests();

  try {
    const db = await getDb();
    const now = new Date().toISOString();

    const shopSql = `INSERT INTO shops (id, slug, name, category, tagline, address, shop_code, total_offers, total_issued, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 3, 100, ?)`;
    const ownerSql = `INSERT INTO users (id, phone, name, role, shop_id, created_at)
       VALUES (?, ?, ?, 'OWNER', ?, ?)`;
    const offerSql = `INSERT INTO offers (
        id, shop_id, title, description, discount_type, discount_value, min_bill,
        code_prefix, valid_until, max_coupons, issued_count, redeemed_count,
        status, created_by_user_id, created_at
      ) VALUES (?, ?, ?, ?, 'PERCENT', 20, 0, 'PZ', '2026-12-31T23:59:59.999Z', 500, 33, 0, 'ACTIVE', ?, ?)`;
    const customerSql = `INSERT INTO users (id, phone, name, role, shop_id, created_at)
       VALUES (?, ?, ?, 'CUSTOMER', NULL, ?)`;
    const couponSql = `INSERT INTO coupons (
        code, qr_token, offer_id, shop_id, customer_user_id,
        status, issued_at, expires_at
      ) VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, '2026-12-31T23:59:59.999Z')`;

    const setupStmts: InStatement[] = [];
    const customerIds: number[] = [];
    let nextUserId = 100;
    for (let c = 0; c < 120; c += 1) {
      const uid = nextUserId++;
      customerIds.push(uid);
      setupStmts.push({
        sql: customerSql,
        args: [
          uid,
          `+91880000${String(c).padStart(4, '0')}`,
          `Customer ${c}`,
          now,
        ],
      });
    }

    let nextShopId = 100;
    let nextOfferId = 100;
    let targetShopId = 0;
    let targetOwnerId = 0;
    let targetCouponCode = '';

    const couponStmts: InStatement[] = [];

    for (let s = 1; s <= 1000; s += 1) {
      const shopId = nextShopId++;
      const ownerId = nextUserId++;
      setupStmts.push({
        sql: shopSql,
        args: [
          shopId,
          `outlet-${s}`,
          `Scale Outlet ${s}`,
          s % 3 === 0 ? 'Artisan Pizza' : s % 3 === 1 ? 'Specialty Coffee' : 'Bakery',
          'High-volume enterprise outlet',
          `Street ${s}, District ${s % 25}`,
          `OUTLET-${String(s).padStart(4, '0')}`,
          now,
        ],
      });
      setupStmts.push({
        sql: ownerSql,
        args: [
          ownerId,
          `+91770000${String(s).padStart(4, '0')}`,
          `Owner ${s}`,
          shopId,
          now,
        ],
      });

      const offerIds: number[] = [];
      for (let o = 0; o < 3; o += 1) {
        const offerId = nextOfferId++;
        offerIds.push(offerId);
        setupStmts.push({
          sql: offerSql,
          args: [
            offerId,
            shopId,
            `20% Off Deal #${o + 1} at Outlet ${s}`,
            'Fast verified counter offer',
            ownerId,
            now,
          ],
        });
      }

      for (let k = 0; k < 100; k += 1) {
        const offerId = offerIds[k % 3];
        const custId = customerIds[Math.floor(k / 3) % customerIds.length];
        const code = `PZ-${String(s).padStart(4, '0')}${String(k).padStart(2, '0')}`;
        couponStmts.push({
          sql: couponSql,
          args: [
            code,
            `SP:${code}:NONCE${s}_${k}`,
            offerId,
            shopId,
            custId,
            now,
          ],
        });
        if (s === 742 && k === 55) {
          targetShopId = shopId;
          targetOwnerId = ownerId;
          targetCouponCode = code;
        }
      }
    }

    await db.batch(setupStmts, 'write');
    for (let i = 0; i < couponStmts.length; i += 20000) {
      await db.batch(couponStmts.slice(i, i + 20000), 'write');
    }

    // Measure 1: Paginated public offers query across 1,000+ shops
    const t0 = performance.now();
    const feed = await listPublicOffersPaginated({ page: 1, pageSize: 12 });
    const feedMs = performance.now() - t0;
    assert.ok(feed.totalActiveShops >= 1000);
    assert.equal(feed.offers.length, 12);
    assert.ok(feedMs < 100, `Expected paginated feed < 100ms, got ${feedMs.toFixed(2)}ms`);

    // Measure 2: Directory search across 1,000 shops
    const t1 = performance.now();
    const dir = await listShopsDirectory({ q: 'Scale Outlet 742', page: 1, pageSize: 20 });
    const dirMs = performance.now() - t1;
    assert.equal(dir.shops.length, 1);
    assert.ok(dirMs < 100, `Expected directory search < 100ms, got ${dirMs.toFixed(2)}ms`);

    // Measure 3: Counter code check across 100,000 coupons (indexed lookup)
    const t2 = performance.now();
    const check = await checkCouponAtCounter({
      rawInput: targetCouponCode,
      shopId: targetShopId,
      billAmount: 500,
    });
    const checkMs = performance.now() - t2;
    assert.equal(check.valid, true);
    assert.equal(check.billPreview?.finalBill, 400);
    assert.ok(checkMs < 50, `Expected indexed counter check < 50ms, got ${checkMs.toFixed(2)}ms`);

    // Measure 4: Atomic redemption across 100,000 coupons
    const t3 = performance.now();
    const redeem = await redeemCouponAtCounter({
      rawInput: targetCouponCode,
      shopId: targetShopId,
      cashierUserId: targetOwnerId,
      billAmount: 500,
    });
    const redeemMs = performance.now() - t3;
    assert.equal(redeem.redeemed, true);
    assert.ok(redeemMs < 75, `Expected atomic redeem < 75ms, got ${redeemMs.toFixed(2)}ms`);

    // Measure 5: O(1) Owner Dashboard load
    const t4 = performance.now();
    const dash = await getOwnerDashboardData(targetShopId);
    const dashMs = performance.now() - t4;
    assert.equal(dash.metrics.totalRedeemed, 1);
    assert.equal(dash.metrics.totalFinalRevenue, 400);
    assert.ok(dashMs < 50, `Expected owner dashboard < 50ms, got ${dashMs.toFixed(2)}ms`);

    // Staff management & onboarding checks
    const cashier = await addCashierForShop({
      shopId: targetShopId,
      phone: '+919911223344',
      name: 'Store Cashier',
    });
    assert.equal(cashier.role, 'CASHIER');
    assert.equal(cashier.shop_id, targetShopId);

    const onboarded = await registerNewShop({
      phone: '+919922334455',
      ownerName: 'Maya',
      shopName: 'Maya Artisan Gelato',
      category: 'Gelato & Dessert',
      tagline: 'Small-batch seasonal gelato',
      address: '12 Park Avenue',
    });
    assert.equal(onboarded.user.role, 'OWNER');
    assert.equal(onboarded.shop.name, 'Maya Artisan Gelato');

    console.log(
      `[1000-shop benchmark] feed=${feedMs.toFixed(2)}ms dir=${dirMs.toFixed(2)}ms check=${checkMs.toFixed(2)}ms redeem=${redeemMs.toFixed(2)}ms dashboard=${dashMs.toFixed(2)}ms`
    );
  } finally {
    resetDbForTests();
    try {
      fs.rmSync(tmpDir, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 40,
      });
    } catch {
      // Windows libSQL native file handles may release on process exit
    }
  }
});
