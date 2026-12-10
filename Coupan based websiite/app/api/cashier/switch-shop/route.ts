import { NextResponse } from 'next/server';
import { getPortalSession, setPortalSessionCookie } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { assertOwnerOwnsShop, ServiceError } from '@/lib/coupon-service';

export async function POST(request: Request) {
  try {
    const ownerSession = await getPortalSession('OWNER');
    const cashierSession = await getPortalSession('CASHIER');

    const actingOwner =
      ownerSession?.user ??
      (cashierSession?.user.role === 'OWNER' ? cashierSession.user : null);

    if (!actingOwner) {
      return NextResponse.json(
        {
          error:
            'Only an authenticated shop owner can switch outlets on Counter POS.',
          code: 'FORBIDDEN',
        },
        { status: 403 }
      );
    }

    const body = (await request.json()) as { shopId?: unknown };
    const shopId = Number(body.shopId);
    if (!Number.isInteger(shopId) || shopId <= 0) {
      throw new ServiceError('Valid shopId is required.', 400);
    }

    const targetShop = await assertOwnerOwnsShop(actingOwner.id, shopId);
    await setPortalSessionCookie('CASHIER', actingOwner, targetShop.id);

    return NextResponse.json({
      ok: true,
      user: {
        id: actingOwner.id,
        phone: actingOwner.phone,
        name: actingOwner.name,
        role: actingOwner.role,
        shopId: targetShop.id,
      },
      shop: {
        id: targetShop.id,
        slug: targetShop.slug,
        name: targetShop.name,
        shopCode: targetShop.shop_code,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
