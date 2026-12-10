import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError, parsePortalType } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    const portalParam = request.nextUrl.searchParams.get('portal') ?? 'CUSTOMER';
    const portal = parsePortalType(portalParam);
    const session = await getPortalSession(portal);

    if (!session) {
      return NextResponse.json({ authenticated: false, user: null, shop: null });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: session.user.id,
        phone: session.user.phone,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role,
        shopId: session.user.shop_id,
      },
      shop: session.shop
        ? {
            id: session.shop.id,
            slug: session.shop.slug,
            name: session.shop.name,
            shopCode: session.shop.shop_code,
          }
        : null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
