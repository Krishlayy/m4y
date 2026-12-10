import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { exportOwnerRedemptionsCsv } from '@/lib/coupon-service';

export async function GET(request: NextRequest) {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const rawShopId = request.nextUrl.searchParams.get('shopId');
    let shopId: number | null | undefined = undefined;
    if (rawShopId && rawShopId !== 'ALL') {
      const parsed = Number(rawShopId);
      if (Number.isInteger(parsed) && parsed > 0) {
        shopId = parsed;
      }
    }

    const csv = await exportOwnerRedemptionsCsv({
      ownerUserId: session.user.id,
      shopId,
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="sliceperk-redemptions.csv"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
