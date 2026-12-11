import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  ServiceError,
  verifyAndFulfillPaymentOrder,
} from '@/lib/coupon-service';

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
      orderId?: unknown;
      simulateSuccess?: unknown;
    };

    const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
    if (!orderId) {
      throw new ServiceError('orderId is required.', 400);
    }

    const result = await verifyAndFulfillPaymentOrder({
      orderId,
      userId: session.user.id,
      simulateSuccess:
        typeof body.simulateSuccess === 'boolean'
          ? body.simulateSuccess
          : undefined,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return handleApiError(err);
  }
}
