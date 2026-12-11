import { getPortalSession } from '@/lib/auth';
import {
  getCustomerAccountPanel,
  getPlatformPricing,
  hasCustomerCompletedProfile,
  isPlanCurrentlyActive,
  listCustomerCoupons,
  listPublicOffersPaginated,
  listShopsDirectory,
  listTopRatedShops,
} from '@/lib/coupon-service';
import { formatGoogleAuthError } from '@/lib/coupon-utils';
import { LandingPage } from '@/components/LandingPage';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string; ref?: string }>;
}) {
  const sp = await searchParams;
  const session = await getPortalSession('CUSTOMER');
  const [offersPage, directory, topRatedShops, pricing, coupons, accountPanel] =
    await Promise.all([
      listPublicOffersPaginated({
        customerUserId: session?.user.id,
        page: 1,
        pageSize: 12,
      }),
      listShopsDirectory({ page: 1, pageSize: 50 }),
      listTopRatedShops(12),
      getPlatformPricing(),
      session ? listCustomerCoupons(session.user.id) : Promise.resolve([]),
      session
        ? getCustomerAccountPanel(session.user.id).catch(() => null)
        : Promise.resolve(null),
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

  const initialReferralStats = accountPanel
    ? {
        yearlyConversionsCount: accountPanel.referral.yearlyConversionsCount,
        commissionBalance: accountPanel.user.commissionBalance,
        totalMoneySaved: accountPanel.stats.totalMoneySaved,
      }
    : null;

  return (
    <LandingPage
      initialUser={initialUser}
      initialOffersPage={offersPage}
      initialCategories={directory.categories}
      initialShops={directory.shops}
      initialTopRatedShops={topRatedShops}
      initialPricing={pricing}
      initialCoupons={coupons}
      initialReferralStats={initialReferralStats}
      googleEnabled={googleEnabled}
      initialAuthError={formatGoogleAuthError(sp.authError)}
      initialRefCode={sp.ref ?? null}
    />
  );
}
