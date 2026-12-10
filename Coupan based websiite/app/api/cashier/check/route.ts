import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { checkCouponAtCounter } from '@/lib/coupon-service';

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
    const billAmount =
      body.billAmount !== undefined && body.billAmount !== null && body.billAmount !== ''
        ? Number(body.billAmount)
        : undefined;

    const result = await checkCouponAtCounter({
      rawInput,
      shopId: session.shop.id,
      billAmount,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return handleApiError(err);
  }
}
