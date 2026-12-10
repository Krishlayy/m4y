import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { redeemCouponAtCounter } from '@/lib/coupon-service';

export async function POST(request: Request) {
  try {
    const session = await getPortalSession('CASHIER');
    if (!session || !session.shop) {
      return NextResponse.json(
        { error: 'Cashier shop login required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      codeOrQr?: unknown;
      billAmount?: unknown;
    };

    const rawInput = typeof body.codeOrQr === 'string' ? body.codeOrQr : '';
    const billAmount = Number(body.billAmount);

    const result = await redeemCouponAtCounter({
      rawInput,
      shopId: session.shop.id,
      cashierUserId: session.user.id,
      billAmount,
    });

    if (!result.redeemed) {
      const status =
        result.outcome === 'REJECTED_NOT_FOUND'
          ? 404
          : result.outcome === 'REJECTED_INVALID_BILL'
            ? 400
            : 409;
      return NextResponse.json({ ok: false, ...result }, { status });
    }

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return handleApiError(err);
  }
}
