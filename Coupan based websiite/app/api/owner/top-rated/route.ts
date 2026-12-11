import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { ServiceError, updateTopRatedShops } from '@/lib/coupon-service';

export async function PUT(request: Request) {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { orderedShopIds?: unknown };
    if (!Array.isArray(body.orderedShopIds)) {
      throw new ServiceError('orderedShopIds array is required.', 400);
    }

    const orderedShopIds = body.orderedShopIds
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id > 0);

    const topRatedShops = await updateTopRatedShops({ orderedShopIds });
    return NextResponse.json({ ok: true, topRatedShops });
  } catch (err) {
    return handleApiError(err);
  }
}
