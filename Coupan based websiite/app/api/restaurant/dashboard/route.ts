import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { getRestaurantDashboard } from '@/lib/coupon-service';

export async function GET() {
  try {
    const cashierSession = await getPortalSession('CASHIER');
    const ownerSession = cashierSession ? null : await getPortalSession('OWNER');
    const activeShop = cashierSession?.shop ?? ownerSession?.shop ?? null;

    if (!activeShop) {
      return NextResponse.json(
        { error: 'Restaurant staff authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const dashboard = await getRestaurantDashboard(activeShop.id);
    return NextResponse.json({ ok: true, ...dashboard });
  } catch (err) {
    return handleApiError(err);
  }
}
