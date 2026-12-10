import { NextResponse } from 'next/server';
import { setPortalSessionCookie } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { loginShopCashierBySlug } from '@/lib/coupon-service';

function extractIpKey(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) {
    const first = fwd.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'local';
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = (await request.json()) as {
      identifier?: unknown;
      password?: unknown;
    };

    const { user, shop } = await loginShopCashierBySlug({
      slug,
      identifier: typeof body.identifier === 'string' ? body.identifier : '',
      password: typeof body.password === 'string' ? body.password : '',
      ipKey: extractIpKey(request),
    });

    await setPortalSessionCookie('CASHIER', user, shop.id);

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        name: user.name,
        role: user.role,
        shopId: shop.id,
      },
      shop: {
        id: shop.id,
        slug: shop.slug,
        name: shop.name,
        shopCode: shop.shop_code,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
