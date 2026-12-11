import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  getOwnerAdminExtras,
  getOwnerPortfolioDashboard,
} from '@/lib/coupon-service';

export async function GET(request: NextRequest) {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const sp = request.nextUrl.searchParams;
    const rawShopId = sp.get('shopId');
    let shopId: number | null | undefined = undefined;
    if (rawShopId === 'ALL') {
      shopId = null;
    } else if (rawShopId) {
      const parsed = Number(rawShopId);
      if (Number.isInteger(parsed) && parsed > 0) {
        shopId = parsed;
      }
    }

    const offersPage = sp.get('offersPage') ? Number(sp.get('offersPage')) : 1;
    const redemptionsPage = sp.get('redemptionsPage')
      ? Number(sp.get('redemptionsPage'))
      : 1;
    const pageSize = sp.get('pageSize') ? Number(sp.get('pageSize')) : 12;
    const q = sp.get('q') ?? undefined;

    const [dashboard, adminExtras] = await Promise.all([
      getOwnerPortfolioDashboard(session.user.id, {
        shopId,
        offersPage: Number.isFinite(offersPage) ? offersPage : 1,
        redemptionsPage: Number.isFinite(redemptionsPage) ? redemptionsPage : 1,
        pageSize: Number.isFinite(pageSize) ? pageSize : 12,
        q,
      }),
      getOwnerAdminExtras(),
    ]);
    return NextResponse.json({ ok: true, ...dashboard, adminExtras });
  } catch (err) {
    return handleApiError(err);
  }
}
