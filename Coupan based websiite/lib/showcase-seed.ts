import crypto from 'node:crypto';
import { getDb, queryOne, resetDbForTests, runSql } from './db.ts';
import { hashPassword } from './otp-crypto.ts';

interface ShopSeed {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  imageUrl: string;
  address: string;
  mapsUrl: string;
  shopCode: string;
  rating: number;
  topRatedRank: number | null;
  cashierName: string;
  cashierEmail: string;
  cashierPhone: string;
  offers: Array<{
    title: string;
    description: string;
    discountType: 'PERCENT' | 'FLAT';
    discountValue: number;
    minBill: number;
    price: number;
    codePrefix: string;
    maxCoupons: number;
  }>;
}

const SHOWCASE_SHOPS: ShopSeed[] = [
  {
    slug: 'bikanervala-hl-city',
    name: 'Bikanervala',
    category: 'Food & Dining',
    tagline: 'Pure-veg family restaurant, North Indian thalis & mithai counter',
    description:
      'Popular family dining destination in HL City offering authentic North Indian thalis, South Indian platters, traditional sweets, and chaat.',
    imageUrl: '/images/shops/bikanervala.jpg',
    address:
      'Shop 01–10, Ground Floor, Avenue 37 Mall, HL City, Sector 37, Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bikanervala+Avenue+37+Mall+HL+City+Sector+37+Bahadurgarh+Haryana+124507',
    shopCode: 'BIKA-01',
    rating: 4.9,
    topRatedRank: 1,
    cashierName: 'Rohit Sharma',
    cashierEmail: 'cashier@bikanervala-bg.in',
    cashierPhone: '+919800100001',
    offers: [
      {
        title: '₹200 Off Family Dining & Mithai ₹900+',
        description:
          'Show your QR pass at the counter for ₹200 off pure-veg North Indian meals, thalis, or packed sweets.',
        discountType: 'FLAT',
        discountValue: 200,
        minBill: 900,
        price: 49,
        codePrefix: 'BK',
        maxCoupons: 500,
      },
      {
        title: '15% Off Chaat & Evening Snacks Counter',
        description:
          'Instant 15% counter discount across chaat, samosas, chole bhature, and beverages.',
        discountType: 'PERCENT',
        discountValue: 15,
        minBill: 0,
        price: 29,
        codePrefix: 'BC',
        maxCoupons: 350,
      },
    ],
  },
  {
    slug: 'nathus-sweets-sector-6',
    name: "Nathu's Sweets & Restaurant",
    category: 'Sweets & Bakery',
    tagline: 'Iconic Indian mithai, desi ghee sweets & quick family dining',
    description:
      'Well-known Bahadurgarh landmark near City Park Metro serving fresh kaju katli, milk cake, breakfast puri-bhaji, and snacks.',
    imageUrl: '/images/shops/nathus-sweets.jpg',
    address:
      'Near Metro Pillar No. 909, City Park Metro Station, Delhi-Rohtak Road, Sector 6, Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Nathus+Sweets+Metro+Pillar+909+City+Park+Sector+6+Bahadurgarh+Haryana+124507',
    shopCode: 'NATHU-02',
    rating: 4.8,
    topRatedRank: 2,
    cashierName: 'Sandeep Gupta',
    cashierEmail: 'cashier@nathus-bg.in',
    cashierPhone: '+919800100002',
    offers: [
      {
        title: '₹120 Off Fresh Sweets & Chaat Box ₹500+',
        description:
          'Redeem at the sweets counter for ₹120 off festive gift packs, namkeens, and hot jalebi.',
        discountType: 'FLAT',
        discountValue: 120,
        minBill: 500,
        price: 29,
        codePrefix: 'NS',
        maxCoupons: 400,
      },
      {
        title: '20% Off Dosa & Thali Dine-In',
        description: 'Valid on masala dosa, pav bhaji, and executive thalis.',
        discountType: 'PERCENT',
        discountValue: 20,
        minBill: 0,
        price: 29,
        codePrefix: 'ND',
        maxCoupons: 300,
      },
    ],
  },
  {
    slug: 'dominos-pizza-mahavir-park',
    name: "Domino's Pizza",
    category: 'Pizza',
    tagline: 'Fresh hand-tossed pizzas, stuffed garlic bread & lava cakes',
    description:
      'Neighbourhood Domino’s dine-in and takeaway outlet on Delhi-Rohtak Road serving hot cheese-burst pizzas and combos.',
    imageUrl: '/images/shops/dominos-pizza.jpg',
    address:
      'Ground Floor, Plot No. 4, Gali No. 4, Mahavir Park, Delhi-Rohtak Road, Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Dominos+Pizza+Plot+4+Mahavir+Park+Delhi+Rohtak+Road+Bahadurgarh+Haryana+124507',
    shopCode: 'DOM-03',
    rating: 4.8,
    topRatedRank: 3,
    cashierName: 'Aman Verma',
    cashierEmail: 'cashier@dominos-bg.in',
    cashierPhone: '+919800100003',
    offers: [
      {
        title: '₹150 Off Dine-In Pizza Bills ₹600+',
        description:
          'Scan QR at billing for flat ₹150 off medium/large pizzas, garlic bread, and desserts.',
        discountType: 'FLAT',
        discountValue: 150,
        minBill: 600,
        price: 39,
        codePrefix: 'DP',
        maxCoupons: 450,
      },
    ],
  },
  {
    slug: 'singhs-restro-and-cafe',
    name: "Singh's Restro & Cafe",
    category: 'Cafés',
    tagline: 'Thick shakes, steamed momos, wraps & Sector 6 hangout spot',
    description:
      'Cozy Sector 6 cafe loved by college students and families for loaded fries, tandoori momos, pasta, and cold coffee.',
    imageUrl: '/images/shops/singhs-cafe.jpg',
    address: 'Shop No. 106, HUDA Market, Sector 6, Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Singhs+Restro+and+Cafe+Shop+106+Sector+6+Bahadurgarh+Haryana+124507',
    shopCode: 'SINGH-04',
    rating: 4.7,
    topRatedRank: 4,
    cashierName: 'Harpreet Singh',
    cashierEmail: 'cashier@singhscafe-bg.in',
    cashierPhone: '+919800100004',
    offers: [
      {
        title: '25% Off Shakes, Momos & Cafe Bowls',
        description:
          'No minimum bill. Valid across oreo shakes, kurkure momos, burgers, and wraps.',
        discountType: 'PERCENT',
        discountValue: 25,
        minBill: 0,
        price: 29,
        codePrefix: 'SR',
        maxCoupons: 400,
      },
    ],
  },
  {
    slug: 'habib-one-salon-sector-6',
    name: 'Habib One Salon & Makeup Studio',
    category: 'Salon & Beauty',
    tagline: 'Precision haircuts, keratin spa & bridal makeup studio',
    description:
      'Flagship unisex salon in Sector 6 Main Market offering hair transformations, skin rituals, beard grooming, and bridal packages.',
    imageUrl: '/images/shops/habib-one-salon.jpg',
    address:
      'SCF 41, Ground Floor, Sector 6 Main Market (Near Converse Coffee Point), Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Habib+One+Salon+SCF+41+Sector+6+Main+Market+Bahadurgarh+Haryana+124507',
    shopCode: 'HABIB-05',
    rating: 4.9,
    topRatedRank: 5,
    cashierName: 'Nitin Malik',
    cashierEmail: 'cashier@habibone-bg.in',
    cashierPhone: '+919800100005',
    offers: [
      {
        title: '30% Off Haircut, Keratin & Grooming',
        description:
          'Present QR at reception for 30% off haircuts, hair spa, and styling services (no minimum bill).',
        discountType: 'PERCENT',
        discountValue: 30,
        minBill: 0,
        price: 39,
        codePrefix: 'HB',
        maxCoupons: 350,
      },
      {
        title: '₹500 Off Party Makeup & Skin Facial ₹2,500+',
        description:
          'Flat ₹500 discount on bridal trials, party makeovers, and luxury facials.',
        discountType: 'FLAT',
        discountValue: 500,
        minBill: 2500,
        price: 49,
        codePrefix: 'HM',
        maxCoupons: 200,
      },
    ],
  },
  {
    slug: 'deore-salon-model-town',
    name: 'Deoré Salon',
    category: 'Salon & Beauty',
    tagline: 'Hair & makeup studio, colour transformations & skin care',
    description:
      'Popular Model Town unisex hair and makeup salon opposite Metro Pillar 839 specialising in hair colour, smoothening, and bridal makeovers.',
    imageUrl: '/images/shops/deore-salon.jpg',
    address:
      'Radhey Krishna Plaza, Saini Market, Rohtak-Delhi Road (NH-10), Opp. Metro Pillar 839, Model Town, Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Deore+Salon+Radhey+Krishna+Plaza+Metro+Pillar+839+Model+Town+Bahadurgarh+Haryana+124507',
    shopCode: 'DEORE-06',
    rating: 4.8,
    topRatedRank: 6,
    cashierName: 'Riya Chhikara',
    cashierEmail: 'cashier@deoresalon-bg.in',
    cashierPhone: '+919306266151',
    offers: [
      {
        title: '25% Off Hair Colour & Global Highlights',
        description:
          'Show pass at reception before billing for 25% off colour & botanical hair treatments.',
        discountType: 'PERCENT',
        discountValue: 25,
        minBill: 800,
        price: 39,
        codePrefix: 'DR',
        maxCoupons: 300,
      },
    ],
  },
  {
    slug: 'rana-real-estate-sector-13',
    name: 'Rana Real Estate Bahadurgarh',
    category: 'Property Dealers',
    tagline: 'HSVP/HUDA residential plots, floors & property investment advisory',
    description:
      'Established Bahadurgarh property consultancy on 24 Meter Road Sector 13 assisting buyers with verified HUDA/HSVP plots, construction, and documentation.',
    imageUrl: '/images/shops/rana-real-estate.jpg',
    address:
      '754 GP, 24 Meter Road, Sector 13, Krishna Nagar, Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Rana+Real+Estate+754+GP+Sector+13+Bahadurgarh+Haryana+124507',
    shopCode: 'RANA-07',
    rating: 4.9,
    topRatedRank: null,
    cashierName: 'Vikas Rana',
    cashierEmail: 'cashier@ranarealestate-bg.in',
    cashierPhone: '+918398989865',
    offers: [
      {
        title: '₹5,000 Off Brokerage & Documentation Fee',
        description:
          'Present this verified deal at the Rana Real Estate Sector 13 desk to save ₹5,000 on plot or floor closing paperwork.',
        discountType: 'FLAT',
        discountValue: 5000,
        minBill: 15000,
        price: 49,
        codePrefix: 'RR',
        maxCoupons: 200,
      },
      {
        title: '50% Off Property Valuation & Site-Visit Advisory',
        description:
          'Priority site tour across Sector 13, 9, and 9A with legal paper check at half consultation fee.',
        discountType: 'PERCENT',
        discountValue: 50,
        minBill: 0,
        price: 29,
        codePrefix: 'RV',
        maxCoupons: 250,
      },
    ],
  },
  {
    slug: 'malhotra-properties-sector-9a',
    name: 'Malhotra Properties',
    category: 'Property Dealers',
    tagline: 'Builder floors, HUDA market shops & rental advisory',
    description:
      'Established property consultants in Sector 9A HUDA Market near HDFC Bank helping families buy and rent verified Bahadurgarh plots and floors.',
    imageUrl: '/images/shops/malhotra-properties.jpg',
    address:
      'Shop No. 57, Shopping Centre, HUDA Market, Sector 9A (Near HDFC Bank SCO-22), Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Malhotra+Properties+Shop+57+Sector+9A+HUDA+Market+Bahadurgarh+Haryana+124507',
    shopCode: 'MALH-08',
    rating: 4.8,
    topRatedRank: null,
    cashierName: 'Leeladhar Malhotra',
    cashierEmail: 'cashier@malhotraproperties-bg.in',
    cashierPhone: '+919812112034',
    offers: [
      {
        title: '₹3,000 Off Agreement & Registry Desk Charges',
        description:
          'Redeem at the Sector 9A office for ₹3,000 instant rebate on sale agreement & registry coordination.',
        discountType: 'FLAT',
        discountValue: 3000,
        minBill: 10000,
        price: 39,
        codePrefix: 'MP',
        maxCoupons: 200,
      },
    ],
  },
  {
    slug: 'gym-box-sector-6',
    name: 'Gym Box',
    category: 'Gyms & Fitness',
    tagline: 'Strength zone, cardio deck & certified personal training',
    description:
      'Modern fitness centre in Sector 6 Main Market equipped with power racks, free weights, turf conditioning, and dedicated trainers.',
    imageUrl: '/images/shops/gym-box.jpg',
    address:
      'SCF 8, Main Market, Sector 6 (Near Bank of Maharashtra), Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Gym+Box+SCF+8+Main+Market+Sector+6+Bahadurgarh+Haryana+124507',
    shopCode: 'GYM-09',
    rating: 4.9,
    topRatedRank: null,
    cashierName: 'Karan Dalal',
    cashierEmail: 'cashier@gymbox-bg.in',
    cashierPhone: '+919800100009',
    offers: [
      {
        title: '₹800 Off Quarterly Membership Plan',
        description:
          'Show your QR at the front desk to save ₹800 on 3-month transformation & gym memberships.',
        discountType: 'FLAT',
        discountValue: 800,
        minBill: 3000,
        price: 39,
        codePrefix: 'GB',
        maxCoupons: 300,
      },
      {
        title: '20% Off Monthly Pass + Free Body Assessment',
        description: 'Valid for new and returning monthly gym members.',
        discountType: 'PERCENT',
        discountValue: 20,
        minBill: 0,
        price: 29,
        codePrefix: 'GF',
        maxCoupons: 300,
      },
    ],
  },
  {
    slug: 'super-white-dental-sector-7',
    name: 'Super White Dental Clinic & Implant Centre',
    category: 'Clinics & Dental',
    tagline: 'Painless root canal, dental implants & ultrasonic scaling',
    description:
      'Trusted Bahadurgarh dental & implant clinic led by Dr. Neha Chhikara offering digital X-rays, painless RCT, braces, and smile care.',
    imageUrl: '/images/shops/super-white-dental.jpg',
    address:
      '1342, Mandi Road, Near HPCL Housing Complex, Housing Board Colony, Sector 7, Bahadurgarh, Haryana 124507',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Super+White+Dental+Clinic+1342+Housing+Board+Colony+Sector+7+Bahadurgarh+Haryana+124507',
    shopCode: 'SWDC-10',
    rating: 4.9,
    topRatedRank: null,
    cashierName: 'Dr. Neha Chhikara',
    cashierEmail: 'cashier@superwhitedental-bg.in',
    cashierPhone: '+911276357166',
    offers: [
      {
        title: '40% Off Teeth Scaling, Polishing & Checkup',
        description:
          'Show at clinic reception for 40% off ultrasonic cleaning, stain removal, and consultation.',
        discountType: 'PERCENT',
        discountValue: 40,
        minBill: 0,
        price: 29,
        codePrefix: 'SW',
        maxCoupons: 300,
      },
    ],
  },
];

export interface ShowcaseSeedResult {
  restaurantsCreated: number;
  ownerEmail: string;
  demoCustomerEmail: string;
  vipCustomerEmail: string;
  sampleCashierEmail: string;
}

/** Reset transactional tables and seed the 10 curated Bahadurgarh businesses & demo accounts. */
export async function resetAndSeedShowcase(options?: {
  resetDbCache?: boolean;
}): Promise<ShowcaseSeedResult> {
  if (options?.resetDbCache) {
    resetDbForTests();
  }
  const db = await getDb();

  const now = new Date().toISOString();
  const oneYearLater = new Date(
    Date.now() + 365 * 24 * 60 * 60 * 1000
  ).toISOString();
  const ownerEmail = (
    process.env.OWNER_EMAIL?.trim() || 'owner@sliceperk.local'
  ).toLowerCase();
  const ownerName = process.env.OWNER_NAME?.trim() || 'Platform Operator';
  const ownerPassword = process.env.OWNER_PASSWORD?.trim();
  const ownerPwdHash = ownerPassword
    ? hashPassword(ownerPassword)
    : process.env.OWNER_PASSWORD_HASH?.trim() || hashPassword('Owner@123');
  const cashierPwdHash = hashPassword('Cashier@123');
  const customerPwdHash = hashPassword('Customer@123');

  const tx = await db.transaction('write');
  try {
    // 1. Delete old sample/test data cleanly in foreign-key order
    await tx.execute('DELETE FROM redemption_attempts');
    await tx.execute('DELETE FROM coupons');
    await tx.execute('DELETE FROM referral_commissions');
    await tx.execute('DELETE FROM payment_orders');
    await tx.execute('DELETE FROM offers');
    await tx.execute('DELETE FROM daily_deal_subscribers');
    await tx.execute('DELETE FROM contact_messages');
    await tx.execute('DELETE FROM otp_challenges');
    await tx.execute('DELETE FROM newsletter_subscribers');
    await tx.execute('DELETE FROM uploaded_images');
    await tx.execute('UPDATE shops SET owner_user_id = NULL');
    await tx.execute('UPDATE users SET shop_id = NULL');
    await tx.execute('DELETE FROM shops');
    await tx.execute('DELETE FROM users');
    try {
      await tx.execute(
        "DELETE FROM sqlite_sequence WHERE name IN ('shops','users','offers','coupons','redemption_attempts','payment_orders','referral_commissions','daily_deal_subscribers','contact_messages')"
      );
    } catch {
      // sqlite_sequence may not exist yet or be restricted on managed libSQL
    }

    // 2. Ensure realistic pricing defaults
    const settings: Array<[string, string]> = [
      ['monthly_plan_price', '199'],
      ['yearly_plan_price', '999'],
      ['default_coupon_price', '29'],
      ['referral_commission_percent', '20'],
    ];
    for (const [key, value] of settings) {
      await runSql(
        tx,
        `INSERT INTO app_settings (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        [key, value, now]
      );
    }

    // 3. Create Master Platform Owner
    const ownerRes = await runSql(
      tx,
      `INSERT INTO users (
        phone, email, password_hash, name, role, shop_id, referral_code,
        profile_completed, active_plan, commission_balance, created_at
      ) VALUES (?, ?, ?, ?, 'OWNER', NULL, 'SPOWNER01', 1, 'NONE', 0, ?)`,
      ['+919876543210', ownerEmail, ownerPwdHash, ownerName, now]
    );
    const masterOwnerId = ownerRes.lastInsertRowid;

    // 4. Insert 10 Real Bahadurgarh Businesses, Offers, Maps Links, and Dedicated Cashiers
    const createdShops: Array<{
      id: number;
      name: string;
      slug: string;
      firstOfferId: number;
      cashierId: number;
      discountType: 'PERCENT' | 'FLAT';
      discountValue: number;
    }> = [];

    for (const r of SHOWCASE_SHOPS) {
      const shopRes = await runSql(
        tx,
        `INSERT INTO shops (
          slug, name, category, tagline, description, image_url, address, maps_url, shop_code,
          owner_user_id, is_top_rated, top_rated_rank, rating, total_offers, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.slug,
          r.name,
          r.category,
          r.tagline,
          r.description,
          r.imageUrl,
          r.address,
          r.mapsUrl,
          r.shopCode,
          masterOwnerId,
          r.topRatedRank !== null ? 1 : 0,
          r.topRatedRank,
          r.rating,
          r.offers.length,
          now,
        ]
      );
      const shopId = shopRes.lastInsertRowid;

      const cashierRes = await runSql(
        tx,
        `INSERT INTO users (
          phone, email, password_hash, name, role, shop_id, referral_code,
          profile_completed, active_plan, created_at
        ) VALUES (?, ?, ?, ?, 'CASHIER', ?, ?, 1, 'NONE', ?)`,
        [
          r.cashierPhone,
          r.cashierEmail,
          cashierPwdHash,
          r.cashierName,
          shopId,
          `SPCASH${shopId}`,
          now,
        ]
      );
      const cashierId = cashierRes.lastInsertRowid;

      let firstOfferId = 0;
      for (const off of r.offers) {
        const offerRes = await runSql(
          tx,
          `INSERT INTO offers (
            shop_id, title, description, discount_type, discount_value, min_bill,
            price, code_prefix, valid_until, max_coupons, issued_count, redeemed_count,
            status, created_by_user_id, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'ACTIVE', ?, ?)`,
          [
            shopId,
            off.title,
            off.description,
            off.discountType,
            off.discountValue,
            off.minBill,
            off.price,
            off.codePrefix,
            '2026-12-31T23:59:59.999Z',
            off.maxCoupons,
            masterOwnerId,
            now,
          ]
        );
        if (!firstOfferId) {
          firstOfferId = offerRes.lastInsertRowid;
        }
      }

      createdShops.push({
        id: shopId,
        name: r.name,
        slug: r.slug,
        firstOfferId,
        cashierId,
        discountType: r.offers[0].discountType,
        discountValue: r.offers[0].discountValue,
      });
    }

    // Link master owner's primary shop_id to Shop #1
    await runSql(tx, 'UPDATE users SET shop_id = ? WHERE id = ?', [
      createdShops[0].id,
      masterOwnerId,
    ]);

    // 5. Create realistic sample customers (for referral stats, live counter feed & testing)
    const rahulRes = await runSql(
      tx,
      `INSERT INTO users (
        phone, email, password_hash, name, role, shop_id, referral_code,
        profile_completed, active_plan, plan_expires_at, commission_balance, created_at
      ) VALUES (?, ?, ?, ?, 'CUSTOMER', NULL, 'RAHUL20', 1, 'YEARLY', ?, 799.2, ?)`,
      [
        '+919988776655',
        'rahul@example.com',
        customerPwdHash,
        'Rahul Sharma',
        oneYearLater,
        now,
      ]
    );
    const rahulId = rahulRes.lastInsertRowid;

    const friends = [
      { name: 'Priya Verma', phone: '+919911220001', email: 'priya@example.com', plan: 'YEARLY' },
      { name: 'Aarav Patel', phone: '+919911220002', email: 'aarav@example.com', plan: 'YEARLY' },
      { name: 'Neha Kulkarni', phone: '+919911220003', email: 'neha@example.com', plan: 'YEARLY' },
      { name: 'Kabir Sen', phone: '+919911220004', email: 'kabir@example.com', plan: 'YEARLY' },
      { name: 'Sanya Kapoor', phone: '+919911220005', email: 'sanya@example.com', plan: 'MONTHLY' },
    ];

    const friendIds: number[] = [];
    for (let i = 0; i < friends.length; i += 1) {
      const f = friends[i];
      const fRes = await runSql(
        tx,
        `INSERT INTO users (
          phone, email, password_hash, name, role, shop_id, referral_code,
          referred_by_user_id, profile_completed, active_plan, plan_expires_at, created_at
        ) VALUES (?, ?, ?, ?, 'CUSTOMER', NULL, ?, ?, 1, ?, ?, ?)`,
        [
          f.phone,
          f.email,
          customerPwdHash,
          f.name,
          `SPFRND0${i + 1}`,
          rahulId,
          f.plan,
          oneYearLater,
          now,
        ]
      );
      const fid = fRes.lastInsertRowid;
      friendIds.push(fid);

      const amount = f.plan === 'YEARLY' ? 999 : 199;
      const orderRes = await runSql(
        tx,
        `INSERT INTO payment_orders (
          order_id, user_id, order_type, offer_id, amount, currency,
          referral_code_used, referrer_user_id, status, gateway_mode,
          fulfilled_at, created_at, updated_at
        ) VALUES (?, ?, ?, NULL, ?, 'INR', 'RAHUL20', ?, 'PAID', 'TEST_MODE', ?, ?, ?)`,
        [
          `CF_SEED_${i + 1}`,
          fid,
          f.plan === 'YEARLY' ? 'YEARLY_PLAN' : 'MONTHLY_PLAN',
          amount,
          rahulId,
          now,
          now,
          now,
        ]
      );

      if (f.plan === 'YEARLY') {
        await runSql(
          tx,
          `INSERT INTO referral_commissions (
            referrer_user_id, referred_user_id, payment_order_id,
            plan_amount, commission_percent, commission_amount, status, created_at
          ) VALUES (?, ?, ?, 999, 20, 199.8, 'CREDITED', ?)`,
          [rahulId, fid, orderRes.lastInsertRowid, now]
        );
      }
    }

    // Fresh Pay-Per-Coupon customer (active_plan = 'NONE') for Cashfree checkout testing
    await runSql(
      tx,
      `INSERT INTO users (
        phone, email, password_hash, name, role, shop_id, referral_code,
        profile_completed, active_plan, plan_expires_at, commission_balance, created_at
      ) VALUES (?, ?, ?, ?, 'CUSTOMER', NULL, 'DEMO20', 1, 'NONE', NULL, 0, ?)`,
      [
        '+919876500100',
        'demo@example.com',
        customerPwdHash,
        'Demo Diner',
        now,
      ]
    );

    // 6. Realistic active + redeemed coupons across Bahadurgarh businesses
    const sampleRedemptions = [
      { shopIdx: 0, userId: rahulId, code: 'BK-7Q4K-21', bill: 1200, discount: 200, hoursAgo: 1 },
      { shopIdx: 4, userId: rahulId, code: 'HB-4M8P-12', bill: 1400, discount: 420, hoursAgo: 2 },
      { shopIdx: 6, userId: friendIds[0], code: 'RR-9W2N-44', bill: 20000, discount: 5000, hoursAgo: 3 },
      { shopIdx: 8, userId: friendIds[1], code: 'GB-6R5T-19', bill: 4500, discount: 800, hoursAgo: 4 },
      { shopIdx: 1, userId: rahulId, code: 'NS-3L9X-08', bill: 750, discount: 120, hoursAgo: 6 },
      { shopIdx: 9, userId: friendIds[2], code: 'SW-8P1V-33', bill: 1500, discount: 600, hoursAgo: 8 },
    ];

    for (let i = 0; i < sampleRedemptions.length; i += 1) {
      const sr = sampleRedemptions[i];
      const shop = createdShops[sr.shopIdx];
      const finalBill = Math.max(0, sr.bill - sr.discount);
      const redeemedAt = new Date(
        Date.now() - sr.hoursAgo * 60 * 60 * 1000
      ).toISOString();
      const qrToken = crypto.randomBytes(12).toString('hex');

      const cRes = await runSql(
        tx,
        `INSERT INTO coupons (
          code, qr_token, offer_id, shop_id, customer_user_id, status,
          issued_at, expires_at, redeemed_at, redeemed_by_user_id,
          original_bill, discount_amount, final_bill
        ) VALUES (?, ?, ?, ?, ?, 'USED', ?, '2026-12-31T23:59:59.999Z', ?, ?, ?, ?, ?)`,
        [
          sr.code,
          qrToken,
          shop.firstOfferId,
          shop.id,
          sr.userId,
          redeemedAt,
          redeemedAt,
          shop.cashierId,
          sr.bill,
          sr.discount,
          finalBill,
        ]
      );

      await runSql(
        tx,
        `INSERT INTO redemption_attempts (
          code_entered, shop_id, cashier_user_id, coupon_id, outcome,
          reason, original_bill, discount_amount, final_bill, created_at
        ) VALUES (?, ?, ?, ?, 'REDEEMED', 'Verified & redeemed at counter', ?, ?, ?, ?)`,
        [
          sr.code,
          shop.id,
          shop.cashierId,
          cRes.lastInsertRowid,
          sr.bill,
          sr.discount,
          finalBill,
          redeemedAt,
        ]
      );

      await runSql(
        tx,
        `UPDATE offers
         SET issued_count = issued_count + 1, redeemed_count = redeemed_count + 1
         WHERE id = ?`,
        [shop.firstOfferId]
      );
      await runSql(
        tx,
        `UPDATE shops
         SET total_issued = total_issued + 1,
             total_redeemed = total_redeemed + 1,
             total_original_bill = total_original_bill + ?,
             total_discount_given = total_discount_given + ?,
             total_final_revenue = total_final_revenue + ?
         WHERE id = ?`,
        [sr.bill, sr.discount, finalBill, shop.id]
      );
    }

    // Give Rahul 2 live ACTIVE passes ready to scan at the counter
    for (const activeShopIdx of [2, 3]) {
      const shop = createdShops[activeShopIdx];
      const code = `${shop.slug.slice(0, 2).toUpperCase()}-LIVE-${activeShopIdx + 10}`;
      const qrToken = crypto.randomBytes(12).toString('hex');
      await runSql(
        tx,
        `INSERT INTO coupons (
          code, qr_token, offer_id, shop_id, customer_user_id, status,
          issued_at, expires_at
        ) VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, '2026-12-31T23:59:59.999Z')`,
        [code, qrToken, shop.firstOfferId, shop.id, rahulId, now]
      );
      await runSql(
        tx,
        'UPDATE offers SET issued_count = issued_count + 1 WHERE id = ?',
        [shop.firstOfferId]
      );
      await runSql(
        tx,
        'UPDATE shops SET total_issued = total_issued + 1 WHERE id = ?',
        [shop.id]
      );
    }

    // 7. Sample WhatsApp lead & partner inquiry for Bahadurgarh Owner Console demo
    await runSql(
      tx,
      'INSERT INTO daily_deal_subscribers (phone, name, created_at) VALUES (?, ?, ?)',
      ['+919876543210', 'Demo Diner', now]
    );
    await runSql(
      tx,
      `INSERT INTO contact_messages (name, phone, email, topic, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'NEW', ?)`,
      [
        'Deepender Rathee',
        '+919812304567',
        'deepender@hlcitypartner.in',
        'Business Partnership',
        'Interested in onboarding our HL City Sector 37 showroom and cafe on SlicePerk Bahadurgarh.',
        now,
      ]
    );

    await tx.commit();

    const finalCount = await queryOne<{ count: number }>(
      db,
      'SELECT COUNT(*) AS count FROM shops'
    );

    return {
      restaurantsCreated: finalCount?.count ?? SHOWCASE_SHOPS.length,
      ownerEmail,
      demoCustomerEmail: 'demo@example.com',
      vipCustomerEmail: 'rahul@example.com',
      sampleCashierEmail: 'cashier@bikanervala-bg.in',
    };
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      // ignore
    }
    throw err;
  }
}
