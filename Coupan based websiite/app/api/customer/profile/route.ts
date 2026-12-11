import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  completeCustomerProfile,
  getCustomerAccountPanel,
  hasCustomerCompletedProfile,
  isPlanCurrentlyActive,
} from '@/lib/coupon-service';

export async function GET() {
  try {
    const session = await getPortalSession('CUSTOMER');
    if (!session) {
      return NextResponse.json(
        { error: 'Please sign in first.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const panel = await getCustomerAccountPanel(session.user.id);
    return NextResponse.json({ ok: true, ...panel });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getPortalSession('CUSTOMER');
    if (!session) {
      return NextResponse.json(
        { error: 'Please sign in first.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      name?: unknown;
      phone?: unknown;
      referralCode?: unknown;
    };

    const updated = await completeCustomerProfile({
      userId: session.user.id,
      name: typeof body.name === 'string' ? body.name : '',
      phone: typeof body.phone === 'string' ? body.phone : '',
      referralCode:
        typeof body.referralCode === 'string' ? body.referralCode : undefined,
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: updated.id,
        phone: updated.phone,
        email: updated.email,
        name: updated.name,
        role: updated.role,
        shopId: updated.shop_id,
        referralCode: updated.referral_code,
        profileCompleted: hasCustomerCompletedProfile(updated),
        activePlan: updated.active_plan,
        planExpiresAt: updated.plan_expires_at,
        isPlanActive: isPlanCurrentlyActive(updated),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
