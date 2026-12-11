import { NextResponse } from 'next/server';
import { setPortalSessionCookie } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  completeCustomerProfile,
  hasCustomerCompletedProfile,
  isPlanCurrentlyActive,
  registerCustomerWithPassword,
} from '@/lib/coupon-service';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: unknown;
      password?: unknown;
      name?: unknown;
      phone?: unknown;
      referralCode?: unknown;
    };

    const identifier = typeof body.identifier === 'string' ? body.identifier : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const rawName = typeof body.name === 'string' ? body.name.trim() : '';

    let user = await registerCustomerWithPassword({
      identifier,
      password,
      name: rawName || 'Guest Customer',
    });

    const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const rawReferral =
      typeof body.referralCode === 'string' ? body.referralCode.trim() : '';

    if (rawName && rawName !== 'Guest Customer' && (rawPhone || user.phone)) {
      user = await completeCustomerProfile({
        userId: user.id,
        name: rawName,
        phone: rawPhone || user.phone || '',
        referralCode: rawReferral || undefined,
      });
    }

    await setPortalSessionCookie('CUSTOMER', user, null);

    return NextResponse.json(
      {
        ok: true,
        portal: 'CUSTOMER',
        redirectTo: '/account',
        user: {
          id: user.id,
          phone: user.phone,
          email: user.email,
          name: user.name,
          role: user.role,
          shopId: user.shop_id,
          referralCode: user.referral_code,
          profileCompleted: hasCustomerCompletedProfile(user),
          activePlan: user.active_plan,
          planExpiresAt: user.plan_expires_at,
          isPlanActive: isPlanCurrentlyActive(user),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
