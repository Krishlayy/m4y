import { getPortalSession } from '@/lib/auth';
import {
  listCustomerCoupons,
  listPublicOffersPaginated,
  listShopsDirectory,
} from '@/lib/coupon-service';
import { formatGoogleAuthError } from '@/lib/coupon-utils';
import { LandingPage } from '@/components/LandingPage';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string }>;
}) {
  const sp = await searchParams;
  const session = await getPortalSession('CUSTOMER');
  const [offersPage, directory, coupons] = await Promise.all([
    listPublicOffersPaginated({
      customerUserId: session?.user.id,
      page: 1,
      pageSize: 12,
    }),
    listShopsDirectory({ page: 1, pageSize: 50 }),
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
      }
    : null;

  return (
    <LandingPage
      initialUser={initialUser}
      initialOffersPage={offersPage}
      initialCategories={directory.categories}
      initialShops={directory.shops}
      initialCoupons={coupons}
      googleEnabled={googleEnabled}
      initialAuthError={formatGoogleAuthError(sp.authError)}
    />
  );
}
