import { NextResponse } from 'next/server';
import { setPortalSessionCookie } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  hasCustomerCompletedProfile,
  isPlanCurrentlyActive,
  loginUnifiedAccount,
} from '@/lib/coupon-service';

function extractIpKey(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) {
    const first = fwd.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'local';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: unknown;
      password?: unknown;
    };

    const result = await loginUnifiedAccount({
      identifier: typeof body.identifier === 'string' ? body.identifier : '',
      password: typeof body.password === 'string' ? body.password : '',
      ipKey: extractIpKey(request),
    });

    await setPortalSessionCookie(
      result.portal,
      result.user,
      result.shop?.id ?? null
    );

    return NextResponse.json({
      ok: true,
      portal: result.portal,
      redirectTo: result.redirectTo,
      user: {
        id: result.user.id,
        phone: result.user.phone,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        shopId: result.user.shop_id,
        referralCode: result.user.referral_code,
        profileCompleted: hasCustomerCompletedProfile(result.user),
        activePlan: result.user.active_plan,
        planExpiresAt: result.user.plan_expires_at,
        isPlanActive: isPlanCurrentlyActive(result.user),
      },
      shop: result.shop
        ? {
            id: result.shop.id,
            slug: result.shop.slug,
            name: result.shop.name,
            shopCode: result.shop.shop_code,
          }
        : null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
