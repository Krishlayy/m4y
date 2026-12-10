import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getDb, resetDbForTests, runSql } from '../lib/db.ts';
import { hashPassword } from '../lib/otp-crypto.ts';
import {
  addCashierForShop,
  assertOwnerOwnsShop,
  authenticateGoogleCustomer,
  checkCouponAtCounter,
  collectCouponForCustomer,
  createOfferForShop,
  createShopForOwner,
  exportOwnerRedemptionsCsv,
  findOrLinkGoogleOwner,
  getOwnerDashboardData,
  getOwnerPortfolioDashboard,
  getPublicShopBySlug,
  listCustomerCoupons,
  listCustomerCouponsForShop,
  listPublicOffersForShop,
  loginMasterOwner,
  loginShopCashierBySlug,
  loginWithPassword,
  redeemCouponAtCounter,
  registerCustomerWithPassword,
  registerNewShopWithGoogle,
  registerNewShopWithOtp,
  registerNewShopWithPassword,
  removeCashierFromShop,
  requestOtpChallenge,
  ServiceError,
  updateCashierPasswordForShop,
  updateOfferForShop,
  updateShopForOwner,
  verifyOtpChallenge,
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
    // Windows libSQL native file handles may release on process exit
  }
}

async function setupTempDb(): Promise<string> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sliceperk-test-'));
  const dbPath = path.join(tmpDir, 'test.db');
  delete process.env.TURSO_DATABASE_URL;
  delete process.env.TURSO_AUTH_TOKEN;
  process.env.DATABASE_PATH = dbPath;
  process.env.SESSION_SECRET = 'test-session-secret-with-enough-length-12345';
  resetDbForTests();
  await getDb();
  return tmpDir;
}

test('full flowchart end-to-end: owner offer -> customer OTP & collect -> cashier scan & 20% off -> block reuse -> owner dashboard', async () => {
  const tmpDir = await setupTempDb();

  try {
    // 1. Owner logs in via Phone + OTP
    const ownerChallenge = await requestOtpChallenge({
      phone: '+919876543210',
      portal: 'OWNER',
    });
    assert.ok(ownerChallenge.demoOtp);

    const ownerAuth = await verifyOtpChallenge({
      phone: '+919876543210',
      code: ownerChallenge.demoOtp,
      portal: 'OWNER',
    });
    assert.equal(ownerAuth.user.role, 'OWNER');
    assert.ok(ownerAuth.shop);

    // Owner creates an offer (20% off, valid till 31 Dec 2026, 500 coupons)
    const offer = await createOfferForShop({
      shopId: ownerAuth.shop.id,
      ownerUserId: ownerAuth.user.id,
      title: 'Flowchart 20% Off Special',
      description: '20% off pizza bill at counter',
      discountType: 'PERCENT',
      discountValue: 20,
      minBill: 0,
      codePrefix: 'PZ',
      validUntil: '2026-12-31',
      maxCoupons: 500,
    });
    assert.equal(offer.discount_value, 20);
    assert.equal(offer.max_coupons, 500);

    // 2. Customer Rahul logs in with Phone + OTP
    const custChallenge = await requestOtpChallenge({
      phone: '9988776655',
      portal: 'CUSTOMER',
    });
    assert.equal(custChallenge.phone, '+919988776655');
    assert.ok(custChallenge.demoOtp);

    // Wrong OTP should fail
    await assert.rejects(
      () =>
        verifyOtpChallenge({
          phone: '+919988776655',
          code: '000000',
          portal: 'CUSTOMER',
        }),
      ServiceError
    );

    const custAuth = await verifyOtpChallenge({
      phone: '+919988776655',
      code: custChallenge.demoOtp,
      name: 'Rahul',
      portal: 'CUSTOMER',
    });
    assert.equal(custAuth.user.role, 'CUSTOMER');

    // 3. Rahul collects coupon
    const collected = await collectCouponForCustomer({
      customerUserId: custAuth.user.id,
      offerId: offer.id,
    });
    assert.equal(collected.alreadyCollected, false);
    assert.match(collected.coupon.code, /^PZ-[A-Z0-9]{5}$/);
    assert.equal(collected.coupon.status, 'ACTIVE');

    // Collecting again is idempotent
    const collectedAgain = await collectCouponForCustomer({
      customerUserId: custAuth.user.id,
      offerId: offer.id,
    });
    assert.equal(collectedAgain.alreadyCollected, true);
    assert.equal(collectedAgain.coupon.code, collected.coupon.code);

    // 4. Cashier logs into Shop App for MARIO-PIZZA-01
    const cashierChallenge = await requestOtpChallenge({
      phone: '+919876543211',
      portal: 'CASHIER',
      shopCode: 'MARIO-PIZZA-01',
    });
    assert.ok(cashierChallenge.demoOtp);

    const cashierAuth = await verifyOtpChallenge({
      phone: '+919876543211',
      code: cashierChallenge.demoOtp,
      portal: 'CASHIER',
      shopCode: 'MARIO-PIZZA-01',
    });
    assert.equal(cashierAuth.user.role, 'CASHIER');
    assert.ok(cashierAuth.shop);

    // 5. Server checks fake code -> rejected
    const fakeCheck = await checkCouponAtCounter({
      rawInput: 'PZ-FAKE9',
      shopId: cashierAuth.shop.id,
      billAmount: 500,
    });
    assert.equal(fakeCheck.valid, false);
    assert.equal(fakeCheck.outcome, 'REJECTED_NOT_FOUND');

    // 6. Server checks Rahul's QR payload on bill 500 -> valid, 500 becomes 400
    const validCheck = await checkCouponAtCounter({
      rawInput: collected.coupon.qrPayload,
      shopId: cashierAuth.shop.id,
      billAmount: 500,
    });
    assert.equal(validCheck.valid, true);
    assert.equal(validCheck.billPreview?.originalBill, 500);
    assert.equal(validCheck.billPreview?.discountAmount, 100);
    assert.equal(validCheck.billPreview?.finalBill, 400);

    // 7. Cashier redeems coupon -> 20% off applied, bill 500 -> 400, marked USED
    const redeemed = await redeemCouponAtCounter({
      rawInput: collected.coupon.qrPayload,
      shopId: cashierAuth.shop.id,
      cashierUserId: cashierAuth.user.id,
      billAmount: 500,
    });
    assert.equal(redeemed.redeemed, true);
    assert.equal(redeemed.receipt?.originalBill, 500);
    assert.equal(redeemed.receipt?.discountAmount, 100);
    assert.equal(redeemed.receipt?.finalBill, 400);

    // 8. Reuse attempt -> rejected ("Can never be reused")
    const reuseAttempt = await redeemCouponAtCounter({
      rawInput: collected.coupon.code,
      shopId: cashierAuth.shop.id,
      cashierUserId: cashierAuth.user.id,
      billAmount: 500,
    });
    assert.equal(reuseAttempt.redeemed, false);
    assert.equal(reuseAttempt.outcome, 'REJECTED_ALREADY_USED');

    // Wallet reflects USED status
    const wallet = await listCustomerCoupons(custAuth.user.id);
    assert.equal(wallet.length, 1);
    assert.equal(wallet[0].status, 'USED');
    assert.equal(wallet[0].finalBill, 400);

    // 9. Owner dashboard sees 1 coupon redeemed (and returns plain RSC-serializable objects)
    const dashboard = await getOwnerDashboardData(ownerAuth.shop.id);
    assert.equal(Object.getPrototypeOf(dashboard.shop), Object.prototype);
    assert.equal(Object.getPrototypeOf(dashboard.offers[0]), Object.prototype);
    assert.equal(Object.getPrototypeOf(dashboard.staff[0]), Object.prototype);
    assert.equal(dashboard.metrics.totalRedeemed, 1);
    assert.equal(dashboard.metrics.totalFinalRevenue, 400);
    assert.equal(dashboard.metrics.totalDiscountGiven, 100);
    assert.equal(dashboard.metrics.blockedAttemptsCount, 1);
    assert.equal(dashboard.recentRedemptions[0].code, collected.coupon.code);
  } finally {
    cleanupTempDir(tmpDir);
  }
});

test('enforces max_coupons limit, expiry, and wrong-shop rejection', async () => {
  const tmpDir = await setupTempDb();

  try {
    const db = await getDb();
    const now = new Date().toISOString();

    // Create a second shop to test cross-shop rejection
    const otherShopRes = await runSql(
      db,
      `INSERT INTO shops (slug, name, tagline, address, shop_code, created_at)
       VALUES ('other-shop', 'Other Burger Joint', 'Burgers', '1st Main', 'OTHER-01', ?)`,
      [now]
    );
    const otherShopId = otherShopRes.lastInsertRowid;

    // Owner creates 1-coupon offer
    const ownerOffer = await createOfferForShop({
      shopId: 1,
      ownerUserId: 1,
      title: 'Limited 1 Coupon',
      description: 'Only 1 coupon available',
      discountType: 'FLAT',
      discountValue: 50,
      minBill: 0,
      codePrefix: 'LM',
      validUntil: '2026-12-31',
      maxCoupons: 1,
    });

    // Customer 1 collects
    const c1 = await requestOtpChallenge({
      phone: '+919000000001',
      portal: 'CUSTOMER',
    });
    const u1 = await verifyOtpChallenge({
      phone: '+919000000001',
      code: c1.demoOtp!,
      portal: 'CUSTOMER',
    });
    const coupon1 = await collectCouponForCustomer({
      customerUserId: u1.user.id,
      offerId: ownerOffer.id,
    });

    // Customer 2 cannot collect -> exhausted
    const c2 = await requestOtpChallenge({
      phone: '+919000000002',
      portal: 'CUSTOMER',
    });
    const u2 = await verifyOtpChallenge({
      phone: '+919000000002',
      code: c2.demoOtp!,
      portal: 'CUSTOMER',
    });
    await assert.rejects(
      () =>
        collectCouponForCustomer({
          customerUserId: u2.user.id,
          offerId: ownerOffer.id,
        }),
      (err: unknown) => err instanceof ServiceError && err.code === 'OFFER_EXHAUSTED'
    );

    // Cross-shop check rejects coupon1 at otherShopId
    const wrongShop = await checkCouponAtCounter({
      rawInput: coupon1.coupon.code,
      shopId: otherShopId,
      billAmount: 300,
    });
    assert.equal(wrongShop.valid, false);
    assert.equal(wrongShop.outcome, 'REJECTED_WRONG_SHOP');

    // Backdate coupon expiry -> rejected as EXPIRED
    await runSql(
      db,
      `UPDATE coupons SET expires_at = '2020-01-01T00:00:00.000Z' WHERE code = ?`,
      [coupon1.coupon.code]
    );
    const expiredCheck = await checkCouponAtCounter({
      rawInput: coupon1.coupon.code,
      shopId: 1,
      billAmount: 300,
    });
    assert.equal(expiredCheck.valid, false);
    assert.equal(expiredCheck.outcome, 'REJECTED_EXPIRED');
  } finally {
    cleanupTempDir(tmpDir);
  }
});

test('owner can create multiple restaurants, publish shop-specific offers, and coupons redeem strictly at that restaurant', async () => {
  const tmpDir = await setupTempDb();

  try {
    const ownerChallenge = await requestOtpChallenge({
      phone: '+919876543210',
      portal: 'OWNER',
    });
    const ownerAuth = await verifyOtpChallenge({
      phone: '+919876543210',
      code: ownerChallenge.demoOtp!,
      portal: 'OWNER',
    });

    const napoli = await createShopForOwner({
      ownerUserId: ownerAuth.user.id,
      name: 'Napoli Woodfire',
      category: 'Artisan Pizza',
      tagline: 'Woodfired Neapolitan kitchen',
      address: '100 Feet Road, Indiranagar',
      shopCode: 'NAPOLI-04',
    });
    assert.equal(napoli.shop_code, 'NAPOLI-04');
    assert.equal(napoli.owner_user_id, ownerAuth.user.id);

    const napoliOffer = await createOfferForShop({
      shopId: napoli.id,
      ownerUserId: ownerAuth.user.id,
      title: '25% Off Napoli Woodfire',
      description: 'Valid only at Napoli Woodfire',
      discountType: 'PERCENT',
      discountValue: 25,
      minBill: 0,
      codePrefix: 'NP',
      validUntil: '2026-12-31',
      maxCoupons: 100,
    });

    const custChallenge = await requestOtpChallenge({
      phone: '+919988776655',
      portal: 'CUSTOMER',
    });
    const custAuth = await verifyOtpChallenge({
      phone: '+919988776655',
      code: custChallenge.demoOtp!,
      portal: 'CUSTOMER',
    });
    const collected = await collectCouponForCustomer({
      customerUserId: custAuth.user.id,
      offerId: napoliOffer.id,
    });
    assert.equal(collected.coupon.shopId, napoli.id);

    const wrongOutletAttempt = await redeemCouponAtCounter({
      rawInput: collected.coupon.code,
      shopId: ownerAuth.shop!.id,
      cashierUserId: ownerAuth.user.id,
      billAmount: 800,
    });
    assert.equal(wrongOutletAttempt.redeemed, false);
    assert.equal(wrongOutletAttempt.outcome, 'REJECTED_WRONG_SHOP');

    const posChallenge = await requestOtpChallenge({
      phone: '+919876543210',
      portal: 'CASHIER',
      shopCode: 'NAPOLI-04',
    });
    const posAuth = await verifyOtpChallenge({
      phone: '+919876543210',
      code: posChallenge.demoOtp!,
      portal: 'CASHIER',
      shopCode: 'NAPOLI-04',
    });
    assert.equal(posAuth.shop?.id, napoli.id);

    const napoliRedeem = await redeemCouponAtCounter({
      rawInput: collected.coupon.code,
      shopId: napoli.id,
      cashierUserId: posAuth.user.id,
      billAmount: 800,
    });
    assert.equal(napoliRedeem.redeemed, true);
    assert.equal(napoliRedeem.receipt?.finalBill, 600);

    const portfolio = await getOwnerPortfolioDashboard(ownerAuth.user.id);
    assert.equal(portfolio.ownedShops.length, 2);
    assert.equal(portfolio.metrics.totalRedeemed, 1);
    assert.equal(portfolio.metrics.blockedAttemptsCount, 1);

    const napoliOnly = await getOwnerPortfolioDashboard(ownerAuth.user.id, {
      shopId: napoli.id,
    });
    assert.equal(napoliOnly.shop.id, napoli.id);
    assert.equal(napoliOnly.metrics.totalRedeemed, 1);
    assert.equal(napoliOnly.metrics.totalFinalRevenue, 600);

    await assert.rejects(
      () => assertOwnerOwnsShop(custAuth.user.id, napoli.id),
      (err: unknown) => err instanceof ServiceError && err.code === 'SHOP_FORBIDDEN'
    );
  } finally {
    cleanupTempDir(tmpDir);
  }
});

test('public merchant onboarding with OTP, edit shop/offer, revoke cashier, and CSV export', async () => {
  const tmpDir = await setupTempDb();

  try {
    const onboardOtp = await requestOtpChallenge({
      phone: '+919811122334',
      portal: 'ONBOARD',
    });
    assert.ok(onboardOtp.demoOtp);

    const registered = await registerNewShopWithOtp({
      phone: '+919811122334',
      code: onboardOtp.demoOtp,
      ownerName: 'Aarav Mehta',
      shopName: 'Solstice Sourdough',
      category: 'Artisan Bakery',
      tagline: 'Naturally leavened loaves',
      address: '22 Residency Road',
      shopCode: 'SOLSTICE-01',
    });
    assert.equal(registered.user.role, 'OWNER');
    assert.equal(registered.shop.shop_code, 'SOLSTICE-01');

    const updatedShop = await updateShopForOwner({
      ownerUserId: registered.user.id,
      shopId: registered.shop.id,
      name: 'Solstice Sourdough & Cafe',
      category: 'Bakery & Cafe',
      tagline: 'Loaves and espresso',
      address: '24 Residency Road',
    });
    assert.equal(updatedShop.name, 'Solstice Sourdough & Cafe');

    const offer = await createOfferForShop({
      shopId: registered.shop.id,
      ownerUserId: registered.user.id,
      title: '15% Off Morning Loaf',
      description: 'Valid before noon',
      discountType: 'PERCENT',
      discountValue: 15,
      minBill: 0,
      codePrefix: 'SL',
      validUntil: '2026-12-31',
      maxCoupons: 50,
    });
    const editedOffer = await updateOfferForShop({
      offerId: offer.id,
      shopId: registered.shop.id,
      title: '15% Off All Loaves',
      description: 'Valid all day',
      minBill: 200,
      validUntil: '2026-12-31',
      maxCoupons: 75,
    });
    assert.equal(editedOffer.title, '15% Off All Loaves');
    assert.equal(editedOffer.max_coupons, 75);

    const cashier = await addCashierForShop({
      shopId: registered.shop.id,
      phone: '+919811100001',
      name: 'Vikram',
    });

    const custOtp = await requestOtpChallenge({
      phone: '+919811199999',
      portal: 'CUSTOMER',
    });
    const cust = await verifyOtpChallenge({
      phone: '+919811199999',
      code: custOtp.demoOtp!,
      name: '=SUM(1+1)',
      portal: 'CUSTOMER',
    });
    const coupon = await collectCouponForCustomer({
      customerUserId: cust.user.id,
      offerId: offer.id,
    });

    const redeemed = await redeemCouponAtCounter({
      rawInput: coupon.coupon.code,
      shopId: registered.shop.id,
      cashierUserId: cashier.id,
      billAmount: 400,
    });
    assert.equal(redeemed.redeemed, true);
    assert.equal(redeemed.receipt?.finalBill, 340);

    const csv = await exportOwnerRedemptionsCsv({
      ownerUserId: registered.user.id,
      shopId: registered.shop.id,
    });
    assert.match(csv, /Coupon Code,Restaurant,Outlet Code/);
    assert.ok(csv.includes(coupon.coupon.code));
    assert.ok(csv.includes("'=SUM(1+1)"));

    await removeCashierFromShop({
      ownerUserId: registered.user.id,
      staffUserId: cashier.id,
    });
    await assert.rejects(
      () =>
        requestOtpChallenge({
          phone: '+919811100001',
          portal: 'CASHIER',
          shopCode: 'SOLSTICE-01',
        }),
      (err: unknown) => err instanceof ServiceError && err.code === 'STAFF_UNAUTHORIZED'
    );
    await assert.rejects(
      () =>
        removeCashierFromShop({
          ownerUserId: registered.user.id,
          staffUserId: registered.user.id,
        }),
      (err: unknown) => err instanceof ServiceError && err.code === 'CANNOT_REVOKE_OWNER'
    );
  } finally {
    cleanupTempDir(tmpDir);
  }
});

test('zero-SMS auth: email/password signup & login, cashier password POS isolation, and Google customer & owner flows', async () => {
  const tmpDir = await setupTempDb();

  try {
    const customer = await registerCustomerWithPassword({
      identifier: 'Maya.Patel@example.com',
      password: 'Password!2026',
      name: 'Maya Patel',
    });
    assert.equal(customer.email, 'maya.patel@example.com');
    assert.equal(customer.phone, null);
    assert.equal(customer.role, 'CUSTOMER');

    await assert.rejects(
      () =>
        registerCustomerWithPassword({
          identifier: 'maya.patel@example.com',
          password: 'Password!2026',
          name: 'Maya Again',
        }),
      (err: unknown) => err instanceof ServiceError
    );

    await assert.rejects(
      () =>
        loginWithPassword({
          identifier: 'maya.patel@example.com',
          password: 'WrongPassword!',
          portal: 'CUSTOMER',
        }),
      (err: unknown) => err instanceof ServiceError && err.code === 'INVALID_CREDENTIALS'
    );

    await assert.rejects(
      () =>
        loginWithPassword({
          identifier: 'maya.patel@example.com',
          password: 'Password!2026',
          portal: 'OWNER',
        }),
      (err: unknown) => err instanceof ServiceError && err.code === 'OWNER_UNAUTHORIZED'
    );

    const custSession = await loginWithPassword({
      identifier: 'MAYA.PATEL@EXAMPLE.COM',
      password: 'Password!2026',
      portal: 'CUSTOMER',
    });
    assert.equal(custSession.user.id, customer.id);

    const registered = await registerNewShopWithPassword({
      identifier: 'chef.rohan@bistro.test',
      password: 'ChefSecret!99',
      ownerName: 'Rohan Kapoor',
      shopName: 'Saffron Oven',
      category: 'Woodfire & Grill',
      tagline: 'Woodfire classics & seasonal bowls',
      address: '14 Lavelle Road',
      shopCode: 'SAFFRON-01',
    });
    assert.equal(registered.shop.shop_code, 'SAFFRON-01');
    assert.equal(registered.user.email, 'chef.rohan@bistro.test');

    const ownerLogin = await loginWithPassword({
      identifier: 'chef.rohan@bistro.test',
      password: 'ChefSecret!99',
      portal: 'OWNER',
    });
    assert.equal(ownerLogin.shop?.id, registered.shop.id);

    const offer = await createOfferForShop({
      shopId: registered.shop.id,
      ownerUserId: registered.user.id,
      title: 'Flat ₹200 Off',
      description: 'Valid on orders above ₹800.',
      discountType: 'FLAT',
      discountValue: 200,
      minBill: 800,
      codePrefix: 'SF',
      validUntil: '2026-12-31',
      maxCoupons: 50,
    });

    const cashier = await addCashierForShop({
      shopId: registered.shop.id,
      phone: 'counter.saffron@bistro.test',
      name: 'Anita',
      password: 'CounterPass!22',
    });
    assert.equal(cashier.email, 'counter.saffron@bistro.test');
    assert.equal(cashier.phone, null);

    const cashierLogin = await loginWithPassword({
      identifier: 'counter.saffron@bistro.test',
      password: 'CounterPass!22',
      portal: 'CASHIER',
      shopCode: 'SAFFRON-01',
    });
    assert.equal(cashierLogin.shop?.id, registered.shop.id);

    await assert.rejects(
      () =>
        loginWithPassword({
          identifier: 'counter.saffron@bistro.test',
          password: 'CounterPass!22',
          portal: 'CASHIER',
          shopCode: 'MARIO-PIZZA-01',
        }),
      (err: unknown) => err instanceof ServiceError
    );

    const collected = await collectCouponForCustomer({
      customerUserId: customer.id,
      offerId: offer.id,
    });
    const redeemed = await redeemCouponAtCounter({
      rawInput: collected.coupon.code,
      shopId: registered.shop.id,
      cashierUserId: cashier.id,
      billAmount: 1000,
    });
    assert.equal(redeemed.redeemed, true);
    assert.equal(redeemed.receipt?.finalBill, 800);

    const googleCustomer = await authenticateGoogleCustomer({
      googleSub: 'google-sub-cust-101',
      email: 'kiran.g@gmail.com',
      name: 'Kiran G',
      avatarUrl: 'https://example.com/kiran.png',
    });
    assert.equal(googleCustomer.google_sub, 'google-sub-cust-101');
    assert.equal(googleCustomer.phone, null);

    const googleCustomerRepeat = await authenticateGoogleCustomer({
      googleSub: 'google-sub-cust-101',
      email: 'kiran.g@gmail.com',
      name: 'Kiran G',
    });
    assert.equal(googleCustomerRepeat.id, googleCustomer.id);

    const unknownGoogleOwner = await findOrLinkGoogleOwner({
      googleSub: 'google-sub-owner-202',
      email: 'new.owner@gmail.com',
    });
    assert.equal(unknownGoogleOwner, null);

    const googleRegistered = await registerNewShopWithGoogle({
      googleSub: 'google-sub-owner-202',
      email: 'new.owner@gmail.com',
      ownerName: 'Neha Singh',
      shopName: 'Matcha Loft',
      category: 'Tea & Matcha',
      tagline: 'Ceremonial matcha bar',
      address: '99 Church Street',
      shopCode: 'MATCHA-01',
    });
    assert.equal(googleRegistered.shop.shop_code, 'MATCHA-01');

    const returningGoogleOwner = await findOrLinkGoogleOwner({
      googleSub: 'google-sub-owner-202',
      email: 'new.owner@gmail.com',
    });
    assert.equal(returningGoogleOwner?.user.id, googleRegistered.user.id);
    assert.equal(returningGoogleOwner?.shop.id, googleRegistered.shop.id);

    const linkedExistingOwner = await findOrLinkGoogleOwner({
      googleSub: 'google-sub-rohan-303',
      email: 'chef.rohan@bistro.test',
    });
    assert.equal(linkedExistingOwner?.user.id, registered.user.id);
  } finally {
    cleanupTempDir(tmpDir);
  }
});

test('master owner lockout security, shop image & description, and white-label /pos/[slug] & /offers/[slug] isolation', async () => {
  const tmpDir = await setupTempDb();
  const prevEmail = process.env.OWNER_EMAIL;
  const prevHash = process.env.OWNER_PASSWORD_HASH;
  const prevPlain = process.env.OWNER_PASSWORD;

  try {
    delete process.env.OWNER_EMAIL;
    delete process.env.OWNER_PASSWORD_HASH;
    delete process.env.OWNER_PASSWORD;
    await assert.rejects(
      () =>
        loginMasterOwner({
          email: 'admin@sliceperk.local',
          password: 'MasterPassword!99',
          ipKey: '10.0.0.1',
        }),
      (err: unknown) =>
        err instanceof ServiceError && err.code === 'OWNER_AUTH_NOT_CONFIGURED'
    );

    process.env.OWNER_EMAIL = 'admin@sliceperk.local';
    process.env.OWNER_PASSWORD_HASH = hashPassword('MasterPassword!99');

    for (let i = 0; i < 5; i += 1) {
      await assert.rejects(
        () =>
          loginMasterOwner({
            email: 'admin@sliceperk.local',
            password: `Wrong-${i}`,
            ipKey: '10.0.0.2',
          }),
        (err: unknown) =>
          err instanceof ServiceError && err.code === 'INVALID_CREDENTIALS'
      );
    }
    await assert.rejects(
      () =>
        loginMasterOwner({
          email: 'admin@sliceperk.local',
          password: 'MasterPassword!99',
          ipKey: '10.0.0.2',
        }),
      (err: unknown) => err instanceof ServiceError && err.code === 'ACCOUNT_LOCKED'
    );

    const masterSession = await loginMasterOwner({
      email: 'admin@sliceperk.local',
      password: 'MasterPassword!99',
      ipKey: '10.0.0.3',
    });
    assert.equal(masterSession.user.role, 'OWNER');
    assert.equal(masterSession.user.email, 'admin@sliceperk.local');

    const sampleImg = '/api/uploads/123e4567-e89b-12d3-a456-426614174000.png';
    await assert.rejects(
      () =>
        createShopForOwner({
          ownerUserId: masterSession.user.id,
          name: 'Unsafe Shop',
          category: 'Pizza',
          tagline: 'Woodfire',
          imageUrl: 'javascript:alert(1)',
          address: '10 Main St',
        }),
      (err: unknown) =>
        err instanceof ServiceError && err.code === 'INVALID_IMAGE_URL'
    );

    const pizzaMania = await createShopForOwner({
      ownerUserId: masterSession.user.id,
      name: 'Pizza Mania',
      category: 'Woodfire Pizza',
      tagline: 'Neapolitan pies baked in 90 seconds',
      description: 'Hand-stretched sourdough crust topped with San Marzano tomatoes.',
      imageUrl: sampleImg,
      address: '21 Brigade Road',
      shopCode: 'PIZZA-MANIA-01',
    });
    assert.equal(pizzaMania.image_url, sampleImg);
    assert.match(pizzaMania.description, /San Marzano tomatoes/);

    const updatedPizza = await updateShopForOwner({
      ownerUserId: masterSession.user.id,
      shopId: pizzaMania.id,
      name: 'Pizza Mania',
      category: 'Woodfire Pizza',
      tagline: 'Neapolitan pies baked in 90 seconds',
      description: 'Updated description for Pizza Mania counter & offers page.',
      address: '21 Brigade Road',
    });
    assert.equal(updatedPizza.image_url, sampleImg);
    assert.match(updatedPizza.description, /Updated description/);

    const tacoTown = await createShopForOwner({
      ownerUserId: masterSession.user.id,
      name: 'Taco Town',
      category: 'Mexican',
      tagline: 'Street tacos & salsa bar',
      description: 'Fresh corn tortillas pressed daily.',
      address: '88 Church Street',
      shopCode: 'TACO-TOWN-01',
    });

    const pmOffer = await createOfferForShop({
      shopId: pizzaMania.id,
      ownerUserId: masterSession.user.id,
      title: '30% Off Margherita',
      description: 'Dine-in and counter takeaway.',
      discountType: 'PERCENT',
      discountValue: 30,
      minBill: 300,
      codePrefix: 'PM',
      validUntil: '2026-12-31',
      maxCoupons: 100,
    });
    const ttOffer = await createOfferForShop({
      shopId: tacoTown.id,
      ownerUserId: masterSession.user.id,
      title: '₹100 Off Taco Combo',
      description: 'Valid on 3-taco platter.',
      discountType: 'FLAT',
      discountValue: 100,
      minBill: 400,
      codePrefix: 'TT',
      validUntil: '2026-12-31',
      maxCoupons: 100,
    });

    const loadedPm = await getPublicShopBySlug(pizzaMania.slug);
    assert.equal(loadedPm?.id, pizzaMania.id);

    const googleCust = await authenticateGoogleCustomer({
      googleSub: 'google-sub-pm-900',
      email: 'alex.google@gmail.com',
      name: 'Alex Google',
    });
    const pmCoupon = await collectCouponForCustomer({
      customerUserId: googleCust.id,
      offerId: pmOffer.id,
    });
    await collectCouponForCustomer({
      customerUserId: googleCust.id,
      offerId: ttOffer.id,
    });

    const pmOffersOnly = await listPublicOffersForShop(pizzaMania.slug, googleCust.id);
    assert.equal(pmOffersOnly.length, 1);
    assert.equal(pmOffersOnly[0].shopSlug, pizzaMania.slug);

    const pmPassesOnly = await listCustomerCouponsForShop(googleCust.id, pizzaMania.id);
    assert.equal(pmPassesOnly.length, 1);
    assert.equal(pmPassesOnly[0].code, pmCoupon.coupon.code);

    const pmCashier = await addCashierForShop({
      shopId: pizzaMania.id,
      phone: 'cashier@pizzamania.local',
      name: 'Sam Cashier',
      password: 'PizzaStaff!22',
    });
    const ttCashier = await addCashierForShop({
      shopId: tacoTown.id,
      phone: 'cashier@tacotown.local',
      name: 'Tina Taco',
      password: 'TacoStaff!22',
    });

    await assert.rejects(
      () =>
        loginShopCashierBySlug({
          slug: pizzaMania.slug,
          identifier: 'cashier@tacotown.local',
          password: 'TacoStaff!22',
          ipKey: '10.0.0.5',
        }),
      (err: unknown) => err instanceof ServiceError && err.code === 'STAFF_UNAUTHORIZED'
    );

    await updateCashierPasswordForShop({
      ownerUserId: masterSession.user.id,
      staffUserId: pmCashier.id,
      password: 'NewPizzaPass!88',
    });

    const pmPosSession = await loginShopCashierBySlug({
      slug: pizzaMania.slug,
      identifier: 'cashier@pizzamania.local',
      password: 'NewPizzaPass!88',
      ipKey: '10.0.0.6',
    });
    assert.equal(pmPosSession.shop.id, pizzaMania.id);
    assert.equal(pmPosSession.user.id, pmCashier.id);
    assert.ok(ttCashier.id !== pmCashier.id);
  } finally {
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
    if (prevHash === undefined) delete process.env.OWNER_PASSWORD_HASH;
    else process.env.OWNER_PASSWORD_HASH = prevHash;
    if (prevPlain === undefined) delete process.env.OWNER_PASSWORD;
    else process.env.OWNER_PASSWORD = prevPlain;

    cleanupTempDir(tmpDir);
  }
});
