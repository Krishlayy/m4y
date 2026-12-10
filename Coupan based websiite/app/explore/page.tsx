import { getPortalSession } from '@/lib/auth';
import {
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
  searchParams: Promise<{ authError?: string }>;
}) {
  const sp = await searchParams;
  const session = await getPortalSession('CUSTOMER');
  const offersPage = await listPublicOffersPaginated({
    customerUserId: session?.user.id,
    page: 1,
    pageSize: 12,
  });
  const directory = await listShopsDirectory({ page: 1, pageSize: 50 });
  const coupons = session ? await listCustomerCoupons(session.user.id) : [];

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
          initialShops={directory.shops}
          initialCoupons={coupons}
          googleEnabled={googleEnabled}
          initialAuthError={formatGoogleAuthError(sp.authError)}
        />
      </div>
    </>
  );
}
