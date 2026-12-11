import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { updatePlatformPricing } from '@/lib/coupon-service';

export async function PUT(request: Request) {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      monthlyPlanPrice?: unknown;
      yearlyPlanPrice?: unknown;
      defaultCouponPrice?: unknown;
      referralCommissionPercent?: unknown;
    };

    const pricing = await updatePlatformPricing({
      monthlyPlanPrice: Number(body.monthlyPlanPrice),
      yearlyPlanPrice: Number(body.yearlyPlanPrice),
      defaultCouponPrice: Number(body.defaultCouponPrice),
      referralCommissionPercent: Number(body.referralCommissionPercent),
    });

    return NextResponse.json({ ok: true, pricing });
  } catch (err) {
    return handleApiError(err);
  }
}
