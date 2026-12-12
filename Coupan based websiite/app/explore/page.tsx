import { getPortalSession } from '@/lib/auth';
import {
  getPlatformPricing,
  hasCustomerCompletedProfile,
  isPlanCurrentlyActive,
  listCustomerCoupons,
  listPublicOffersPaginated,
  listShopsDirectory,
} from '@/lib/coupon-service';
import { formatGoogleAuthError } from '@/lib/coupon-utils';
import { CustomerPortal } from '@/components/CustomerPortal';
import { ExploreHero } from '@/components/ExploreHero';

export const dynamic = 'force-dynamic';

export default async function ExploreOffersPage({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const session = await getPortalSession('CUSTOMER');
  const directory = await listShopsDirectory({ page: 1, pageSize: 50 });
  // Only honour a category that really exists (links come from the landing page).
  const initialCategory =
    sp.category && directory.categories.includes(sp.category) ? sp.category : 'ALL';
  const [offersPage, pricing, coupons] = await Promise.all([
    listPublicOffersPaginated({
      customerUserId: session?.user.id,
      category: initialCategory === 'ALL' ? undefined : initialCategory,
      page: 1,
      pageSize: 12,
    }),
    getPlatformPricing(),
    session ? listCustomerCoupons(session.user.id) : Promise.resolve([]),
  ]);
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  const initialUser = session
    ? {
        id: session.user.id,
        phone: session.user.phone,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role,
        shopId: session.user.shop_id,
        referralCode: session.user.referral_code,
        profileCompleted: hasCustomerCompletedProfile(session.user),
        activePlan: session.user.active_plan,
        planExpiresAt: session.user.plan_expires_at,
        isPlanActive: isPlanCurrentlyActive(session.user),
      }
    : null;

  return (
    <>
      <ExploreHero
        totalOffers={offersPage.total}
        totalShops={directory.shops.length}
        totalCategories={directory.categories.length}
      />
      <div className="py-6 sm:py-8">
        <CustomerPortal
          hideHero
          nextPath="/explore"
          initialUser={initialUser}
          initialOffersPage={offersPage}
          initialCategories={directory.categories}
          initialCategory={initialCategory}
          initialShops={directory.shops}
          initialPricing={pricing}
          initialCoupons={coupons}
          googleEnabled={googleEnabled}
          initialAuthError={formatGoogleAuthError(sp.authError)}
        />
      </div>
    </>
  );
}
