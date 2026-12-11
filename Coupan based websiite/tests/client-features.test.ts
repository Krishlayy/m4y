import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getDb, resetDbForTests } from '../lib/db.ts';
import { verifyCashfreeWebhookSignature } from '../lib/cashfree.ts';
import {
  addCashierForShop,
  canCustomerCollectOffer,
  completeCustomerProfile,
  createOfferForShop,
  createPaymentCheckoutOrder,
  getCustomerAccountPanel,
  getOwnerAdminExtras,
  getPlatformPricing,
  getRestaurantDashboard,
  listTopRatedShops,
  loginUnifiedAccount,
  redeemCouponAtCounter,
  registerCustomerWithPassword,
  ServiceError,
  submitContactMessage,
  subscribeDailyDealPhone,
  updatePlatformPricing,
  updateTopRatedShops,
  verifyAndFulfillPaymentOrder,
} from '../lib/coupon-service.ts';

function cleanupTempDir(tmpDir: string): void {
  resetDbForTests();
  try {
    fs.rmSync(tmpDir, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 40,
    });
  } catch {
    // Ignore Windows lock cleanup
  }
}

async function setupTempDb(): Promise<string> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sliceperk-new-'));
  const dbPath = path.join(tmpDir, 'test.db');
  delete process.env.TURSO_DATABASE_URL;
  delete process.env.TURSO_AUTH_TOKEN;
  delete process.env.CASHFREE_APP_ID;
  delete process.env.CASHFREE_SECRET_KEY;
  process.env.DATABASE_PATH = dbPath;
  process.env.SESSION_SECRET = 'test-session-secret-with-enough-length-12345';
  resetDbForTests();
  await getDb();
  return tmpDir;
}

test('single coupon, monthly/yearly plans, Cashfree checkout, 20% referral commission, and customer panel', async () => {
  const tmpDir = await setupTempDb();
  try {
    // 1. Register Customer A (Referrer) with email, then complete profile (Name + Number)
    const referrerRaw = await registerCustomerWithPassword({
      identifier: 'alice@example.com',
      password: 'Password123!',
      name: 'Guest Customer',
    });
    assert.equal(referrerRaw.profile_completed, 0);

    const referrer = await completeCustomerProfile({
      userId: referrerRaw.id,
      name: 'Alice Verma',
      phone: '9876500001',
    });
    assert.equal(referrer.profile_completed, 1);
    assert.ok(referrer.referral_code);

    // Self-referral must fail
    await assert.rejects(
      () =>
        completeCustomerProfile({
          userId: referrer.id,
          name: 'Alice Verma',
          phone: '9876500001',
          referralCode: referrer.referral_code!,
        }),
      ServiceError
    );

    // 2. Register Customer B (Referred) with name + number + referral code
    const buyerRaw = await registerCustomerWithPassword({
      identifier: 'bob@example.com',
      password: 'Password123!',
      name: 'Bob Kumar',
    });
    const buyer = await completeCustomerProfile({
      userId: buyerRaw.id,
      name: 'Bob Kumar',
      phone: '9876500002',
      referralCode: referrer.referral_code!,
    });

    // Check offer requires payment before plan/single purchase
    const eligBefore = await canCustomerCollectOffer({
      customerUserId: buyer.id,
      offerId: 1,
    });
    assert.equal(eligBefore.allowed, false);
    assert.equal(eligBefore.reason, 'PAYMENT_REQUIRED');

    // 3. Buy Single Coupon via Cashfree Test Mode
    const singleOrder = await createPaymentCheckoutOrder({
      userId: buyer.id,
      orderType: 'SINGLE_COUPON',
      offerId: 1,
      origin: 'http://localhost:3010',
    });
    assert.equal(singleOrder.gatewayMode, 'TEST_MODE');

    const singleFulfilled = await verifyAndFulfillPaymentOrder({
      orderId: singleOrder.order.order_id,
      userId: buyer.id,
      simulateSuccess: true,
    });
    assert.equal(singleFulfilled.paid, true);
    assert.ok(singleFulfilled.coupon);

    // 4. Buy 1-Year Plan via Cashfree -> Referrer earns 20% commission!
    const pricing = await getPlatformPricing();
    assert.equal(pricing.yearlyPlanPrice, 999);
    assert.equal(pricing.referralCommissionPercent, 20);

    const yearlyOrder = await createPaymentCheckoutOrder({
      userId: buyer.id,
      orderType: 'YEARLY_PLAN',
      origin: 'http://localhost:3010',
    });
    const yearlyFulfilled = await verifyAndFulfillPaymentOrder({
      orderId: yearlyOrder.order.order_id,
      userId: buyer.id,
      simulateSuccess: true,
    });
    assert.equal(yearlyFulfilled.paid, true);
    assert.equal(yearlyFulfilled.planActivated, 'YEARLY');
    assert.equal(yearlyFulfilled.commissionCredited, 199.8); // 20% of 999

    // Idempotent verify must not double-credit commission
    const repeatVerify = await verifyAndFulfillPaymentOrder({
      orderId: yearlyOrder.order.order_id,
      userId: buyer.id,
      simulateSuccess: true,
    });
    assert.equal(repeatVerify.paid, true);

    // Now offer #2 is unlocked without paying again because Yearly Plan is active
    const eligAfterPlan = await canCustomerCollectOffer({
      customerUserId: buyer.id,
      offerId: 2,
    });
    assert.equal(eligAfterPlan.allowed, true);

    // Check Referrer Account Panel shows 20% commission
    const refPanel = await getCustomerAccountPanel(referrer.id);
    assert.equal(refPanel.user.commissionBalance, 199.8);
    assert.equal(refPanel.referral.yearlyConversionsCount, 1);
    assert.equal(refPanel.referral.totalCommissionEarned, 199.8);

    // 5. Redeem Bob's coupon at Shop #1 counter -> check Bob's savings + Restaurant Dashboard
    const redeemRes = await redeemCouponAtCounter({
      rawInput: singleFulfilled.coupon.code,
      billAmount: 1000,
      cashierUserId: 2, // Seeded Counter Cashier for Shop #1
      shopId: 1,
    });
    assert.equal(redeemRes.redeemed, true);
    assert.equal(redeemRes.receipt?.discountAmount, 200); // 20% of 1000

    const buyerPanel = await getCustomerAccountPanel(buyer.id);
    assert.equal(buyerPanel.stats.redeemedCouponsCount, 1);
    assert.equal(buyerPanel.stats.totalMoneySaved, 200);
    assert.equal(buyerPanel.user.isPlanActive, true);

    const restDash = await getRestaurantDashboard(1);
    assert.equal(restDash.metrics.totalRedeemed, 1);
    assert.equal(restDash.metrics.totalFinalRevenue, 800);
    assert.ok(restDash.metrics.couponsLeft > 0);
    assert.equal(restDash.dailySales.length, 1);
  } finally {
    cleanupTempDir(tmpDir);
  }
});

test('unified single-link login, top rated shops curation, pricing, daily alerts, contact & admin directory', async () => {
  const tmpDir = await setupTempDb();
  try {
    process.env.OWNER_EMAIL = 'admin@sliceperk.local';
    process.env.OWNER_PASSWORD = 'MasterPassword123!';

    // 1. Master Owner logs in via unified login
    const ownerAuth = await loginUnifiedAccount({
      identifier: 'admin@sliceperk.local',
      password: 'MasterPassword123!',
    });
    assert.equal(ownerAuth.portal, 'OWNER');
    assert.equal(ownerAuth.redirectTo, '/owner');

    // 2. Owner adds a cashier with password, cashier logs in via same unified login (no slug!)
    await addCashierForShop({
      shopId: 1,
      name: 'SingleLink Cashier',
      phone: 'cashier1@mario.local',
      password: 'CashierPass123!',
    });
    const cashierAuth = await loginUnifiedAccount({
      identifier: 'cashier1@mario.local',
      password: 'CashierPass123!',
    });
    assert.equal(cashierAuth.portal, 'CASHIER');
    assert.equal(cashierAuth.redirectTo, '/restaurant');
    assert.equal(cashierAuth.shop?.id, 1);

    // 3. Customer logs in via same unified login
    await registerCustomerWithPassword({
      identifier: 'cust1@example.com',
      password: 'CustomerPass123!',
      name: 'Cust One',
    });
    const custAuth = await loginUnifiedAccount({
      identifier: 'cust1@example.com',
      password: 'CustomerPass123!',
    });
    assert.equal(custAuth.portal, 'CUSTOMER');
    assert.equal(custAuth.redirectTo, '/account');

    // 4. Top Rated Shops curation: reorder & remove
    const initialTop = await listTopRatedShops(10);
    assert.equal(initialTop.length, 3);
    assert.equal(initialTop[0].id, 1);

    const updatedTop = await updateTopRatedShops({ orderedShopIds: [3, 1] });
    assert.equal(updatedTop.length, 2);
    assert.equal(updatedTop[0].id, 3);
    assert.equal(updatedTop[1].id, 1);

    // 5. Update pricing + create offer with custom price
    const newPricing = await updatePlatformPricing({
      monthlyPlanPrice: 249,
      yearlyPlanPrice: 1199,
      defaultCouponPrice: 49,
      referralCommissionPercent: 20,
    });
    assert.equal(newPricing.monthlyPlanPrice, 249);

    const customOffer = await createOfferForShop({
      shopId: 1,
      ownerUserId: ownerAuth.user.id,
      title: 'Weekend Combo Deal',
      description: '30% off wood-fired combos on weekends.',
      discountType: 'PERCENT',
      discountValue: 30,
      minBill: 300,
      price: 49,
      codePrefix: 'WK',
      validUntil: '2026-12-31',
      maxCoupons: 100,
    });
    assert.equal(customOffer.price, 49);

    // 6. Daily Deal phone subscription & Contact form
    const sub1 = await subscribeDailyDealPhone({ phone: '9911223344' });
    assert.equal(sub1.alreadySubscribed, false);
    const sub2 = await subscribeDailyDealPhone({ phone: '+919911223344' });
    assert.equal(sub2.alreadySubscribed, true);

    const contact = await submitContactMessage({
      name: 'Rohan',
      phone: '9988112233',
      topic: 'Restaurant Partnership',
      message: 'Want to onboard my cafe to SlicePerk.',
    });
    assert.equal(contact.status, 'NEW');

    // 7. Owner Admin Extras shows users, top rated, subscribers, and contact messages
    const extras = await getOwnerAdminExtras();
    assert.ok(extras.users.length >= 4);
    assert.equal(extras.topRatedShops[0].id, 3);
    assert.equal(extras.dailySubscribers.length, 1);
    assert.equal(extras.contactMessages.length, 1);

    // 8. Cashfree webhook HMAC verification sanity check
    process.env.CASHFREE_SECRET_KEY = 'cf_test_secret_key';
    const ts = '1700000000';
    const raw = JSON.stringify({ type: 'PAYMENT_SUCCESS_WEBHOOK' });
    const sig = crypto
      .createHmac('sha256', 'cf_test_secret_key')
      .update(`${ts}${raw}`)
      .digest('base64');
    assert.equal(
      verifyCashfreeWebhookSignature({ rawBody: raw, timestamp: ts, signature: sig }),
      true
    );
    assert.equal(
      verifyCashfreeWebhookSignature({
        rawBody: raw,
        timestamp: ts,
        signature: 'bad-sig',
      }),
      false
    );
  } finally {
    cleanupTempDir(tmpDir);
  }
});
