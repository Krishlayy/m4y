import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  createPaymentCheckoutOrder,
  ServiceError,
} from '@/lib/coupon-service';
import { resolvePublicOrigin } from '@/lib/request-origin';

export async function POST(request: NextRequest) {
  try {
    const session = await getPortalSession('CUSTOMER');
    if (!session) {
      return NextResponse.json(
        { error: 'Please sign in first to buy a coupon or plan.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      orderType?: unknown;
      offerId?: unknown;
      referralCode?: unknown;
    };

    const orderType =
      body.orderType === 'SINGLE_COUPON' ||
      body.orderType === 'MONTHLY_PLAN' ||
      body.orderType === 'YEARLY_PLAN'
        ? body.orderType
        : null;

    if (!orderType) {
      throw new ServiceError('Valid orderType is required.', 400);
    }

    const origin = resolvePublicOrigin(request);
    const result = await createPaymentCheckoutOrder({
      userId: session.user.id,
      orderType,
      offerId: body.offerId !== undefined ? Number(body.offerId) : undefined,
      referralCode:
        typeof body.referralCode === 'string' ? body.referralCode : undefined,
      origin,
    });

    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
