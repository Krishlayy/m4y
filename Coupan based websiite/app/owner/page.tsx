import { getPortalSession } from '@/lib/auth';
import {
  getOwnerAdminExtras,
  getOwnerPortfolioDashboard,
} from '@/lib/coupon-service';
import { OwnerPortal } from '@/components/OwnerPortal';

export const dynamic = 'force-dynamic';

export default async function OwnerPage() {
  const session = await getPortalSession('OWNER');
  const [dashboard, adminExtras] = session
    ? await Promise.all([
        getOwnerPortfolioDashboard(session.user.id),
        getOwnerAdminExtras(),
      ])
    : [null, null];

  return (
    <OwnerPortal
      initialUser={
        session
          ? {
              id: session.user.id,
              phone: session.user.phone,
              email: session.user.email,
              name: session.user.name,
              role: session.user.role,
              shopId: session.user.shop_id,
            }
          : null
      }
      initialShop={
        session?.shop
          ? {
              id: session.shop.id,
              slug: session.shop.slug,
              name: session.shop.name,
              shopCode: session.shop.shop_code,
            }
          : null
      }
      initialDashboard={dashboard}
      initialAdminExtras={adminExtras}
    />
  );
}
