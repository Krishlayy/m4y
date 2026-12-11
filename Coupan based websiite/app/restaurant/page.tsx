import { redirect } from 'next/navigation';
import { getPortalSession } from '@/lib/auth';
import { getRestaurantDashboard } from '@/lib/coupon-service';
import { RestaurantDashboardClient } from '@/components/RestaurantDashboardClient';

export const dynamic = 'force-dynamic';

export default async function RestaurantPage() {
  const cashierSession = await getPortalSession('CASHIER');
  const ownerSession = cashierSession ? null : await getPortalSession('OWNER');
  const session = cashierSession ?? ownerSession;

  if (!session || !session.shop) {
    redirect('/login?role=restaurant');
  }

  const dashboard = await getRestaurantDashboard(session.shop.id);

  return (
    <RestaurantDashboardClient
      initialUser={{
        id: session.user.id,
        phone: session.user.phone,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role,
        shopId: session.shop.id,
      }}
      initialShop={{
        id: session.shop.id,
        slug: session.shop.slug,
        name: session.shop.name,
        shopCode: session.shop.shop_code,
      }}
      initialDashboard={dashboard}
    />
  );
}
