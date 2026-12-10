import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { collectCouponForCustomer, ServiceError } from '@/lib/coupon-service';

export async function POST(request: Request) {
  try {
    const session = await getPortalSession('CUSTOMER');
    if (!session) {
      return NextResponse.json(
        { error: 'Please log in with your phone number + OTP first.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { offerId?: unknown };
    const offerId = Number(body.offerId);
    if (!Number.isInteger(offerId) || offerId <= 0) {
      throw new ServiceError('Valid offerId is required.', 400, 'INVALID_OFFER_ID');
    }

    const result = await collectCouponForCustomer({
      customerUserId: session.user.id,
      offerId,
    });

    return NextResponse.json({ ok: true, ...result }, { status: result.alreadyCollected ? 200 : 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
