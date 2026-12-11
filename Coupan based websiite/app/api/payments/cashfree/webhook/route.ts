import { NextResponse } from 'next/server';
import { verifyCashfreeWebhookSignature } from '@/lib/cashfree';
import { verifyAndFulfillPaymentOrder } from '@/lib/coupon-service';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-webhook-signature') ?? '';
    const timestamp = request.headers.get('x-webhook-timestamp') ?? '';

    const valid = verifyCashfreeWebhookSignature({
      rawBody,
      timestamp,
      signature,
    });

    if (!valid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const payload = JSON.parse(rawBody) as {
      type?: string;
      data?: {
        order?: { order_id?: string };
        payment?: { cf_payment_id?: string | number; payment_status?: string };
      };
    };

    const orderId = payload.data?.order?.order_id;
    const isSuccess =
      payload.type === 'PAYMENT_SUCCESS_WEBHOOK' ||
      payload.data?.payment?.payment_status === 'SUCCESS';

    if (orderId && isSuccess) {
      await verifyAndFulfillPaymentOrder({
        orderId,
        cfPaymentId: payload.data?.payment?.cf_payment_id
          ? String(payload.data.payment.cf_payment_id)
          : undefined,
        skipRemoteLookup: true,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Cashfree webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 });
  }
}
