import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  canCustomerCollectOffer,
  collectCouponForCustomer,
  getPlatformPricing,
  ServiceError,
} from '@/lib/coupon-service';

export async function POST(request: Request) {
  try {
    const session = await getPortalSession('CUSTOMER');
    if (!session) {
      return NextResponse.json(
        { error: 'Please sign in first to claim or buy this coupon.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { offerId?: unknown };
    const offerId = Number(body.offerId);
    if (!Number.isInteger(offerId) || offerId <= 0) {
      throw new ServiceError('Valid offerId is required.', 400, 'INVALID_OFFER_ID');
    }

    const eligibility = await canCustomerCollectOffer({
      customerUserId: session.user.id,
      offerId,
    });

    if (!eligibility.allowed) {
      if (eligibility.reason === 'PROFILE_INCOMPLETE') {
        return NextResponse.json(
          {
            error: 'Please enter your name and mobile number to continue.',
            code: 'PROFILE_INCOMPLETE',
          },
          { status: 400 }
        );
      }
      const pricing = await getPlatformPricing();
      return NextResponse.json(
        {
          error: 'Choose a Single Coupon pass or an unlimited Monthly/Yearly plan to unlock this coupon.',
          code: 'PAYMENT_REQUIRED',
          offerId,
          offerPrice: eligibility.offerPrice,
          pricing,
        },
        { status: 402 }
      );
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
