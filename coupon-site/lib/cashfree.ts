import crypto from 'node:crypto';

export type CashfreeEnv = 'sandbox' | 'production';

export interface CashfreeConfig {
  appId: string;
  secretKey: string;
  webhookSecret: string;
  env: CashfreeEnv;
  apiBaseUrl: string;
  configured: boolean;
}

export function getCashfreeConfig(): CashfreeConfig {
  const appId = process.env.CASHFREE_APP_ID?.trim() ?? '';
  const secretKey = process.env.CASHFREE_SECRET_KEY?.trim() ?? '';
  const webhookSecret =
    process.env.CASHFREE_WEBHOOK_SECRET?.trim() || secretKey;
  const rawEnv = (process.env.CASHFREE_ENV ?? 'sandbox').trim().toLowerCase();
  const env: CashfreeEnv = rawEnv === 'production' ? 'production' : 'sandbox';
  const apiBaseUrl =
    env === 'production'
      ? 'https://api.cashfree.com/pg'
      : 'https://sandbox.cashfree.com/pg';

  return {
    appId,
    secretKey,
    webhookSecret,
    env,
    apiBaseUrl,
    configured: Boolean(appId && secretKey),
  };
}

export interface CreateCashfreeOrderParams {
  orderId: string;
  amount: number;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  returnUrl: string;
  notifyUrl: string;
  orderNote?: string;
}

export interface CreateCashfreeOrderResult {
  orderId: string;
  cfOrderId: string;
  paymentSessionId: string;
  gatewayMode: 'CASHFREE_LIVE' | 'CASHFREE_SANDBOX' | 'TEST_MODE';
  sdkMode: CashfreeEnv;
}

export async function createCashfreeOrder(
  params: CreateCashfreeOrderParams
): Promise<CreateCashfreeOrderResult> {
  const cfg = getCashfreeConfig();
  if (!cfg.configured) {
    return {
      orderId: params.orderId,
      cfOrderId: `TEST_${params.orderId}`,
      paymentSessionId: `test_session_${params.orderId}`,
      gatewayMode: 'TEST_MODE',
      sdkMode: 'sandbox',
    };
  }

  const sanitizedPhone = params.customerPhone.replace(/[^0-9]/g, '').slice(-10);
  const payload = {
    order_id: params.orderId,
    order_amount: Math.round(params.amount * 100) / 100,
    order_currency: 'INR',
    customer_details: {
      customer_id: params.customerId,
      customer_name: params.customerName.slice(0, 80) || 'Customer',
      customer_phone: sanitizedPhone.length === 10 ? sanitizedPhone : '9999999999',
      ...(params.customerEmail ? { customer_email: params.customerEmail } : {}),
    },
    order_meta: {
      return_url: params.returnUrl,
      notify_url: params.notifyUrl,
    },
    ...(params.orderNote ? { order_note: params.orderNote.slice(0, 200) } : {}),
  };

  const res = await fetch(`${cfg.apiBaseUrl}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-version': '2023-08-01',
      'x-client-id': cfg.appId,
      'x-client-secret': cfg.secretKey,
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as {
    cf_order_id?: string | number;
    order_id?: string;
    payment_session_id?: string;
    message?: string;
  };

  if (!res.ok || !data.payment_session_id) {
    throw new Error(
      data.message || `Cashfree order creation failed (HTTP ${res.status}).`
    );
  }

  return {
    orderId: data.order_id ?? params.orderId,
    cfOrderId: String(data.cf_order_id ?? ''),
    paymentSessionId: data.payment_session_id,
    gatewayMode: cfg.env === 'production' ? 'CASHFREE_LIVE' : 'CASHFREE_SANDBOX',
    sdkMode: cfg.env,
  };
}

export async function fetchCashfreeOrderStatus(orderId: string): Promise<{
  orderStatus: 'PAID' | 'ACTIVE' | 'EXPIRED' | 'TERMINATED' | string;
  cfOrderId?: string;
  cfPaymentId?: string;
  orderAmount?: number;
}> {
  const cfg = getCashfreeConfig();
  if (!cfg.configured) {
    throw new Error('Cashfree credentials are not configured.');
  }

  const res = await fetch(
    `${cfg.apiBaseUrl}/orders/${encodeURIComponent(orderId)}`,
    {
      method: 'GET',
      headers: {
        'x-api-version': '2023-08-01',
        'x-client-id': cfg.appId,
        'x-client-secret': cfg.secretKey,
      },
      cache: 'no-store',
    }
  );

  const data = (await res.json().catch(() => ({}))) as {
    order_status?: string;
    cf_order_id?: string | number;
    order_amount?: number;
    message?: string;
  };

  if (!res.ok) {
    throw new Error(
      data.message || `Cashfree order lookup failed (HTTP ${res.status}).`
    );
  }

  let cfPaymentId: string | undefined;
  if (data.order_status === 'PAID') {
    const payRes = await fetch(
      `${cfg.apiBaseUrl}/orders/${encodeURIComponent(orderId)}/payments`,
      {
        method: 'GET',
        headers: {
          'x-api-version': '2023-08-01',
          'x-client-id': cfg.appId,
          'x-client-secret': cfg.secretKey,
        },
        cache: 'no-store',
      }
    );
    if (payRes.ok) {
      const payments = (await payRes.json().catch(() => [])) as Array<{
        cf_payment_id?: string | number;
        payment_status?: string;
      }>;
      const successPayment = payments.find(
        (p) => p.payment_status === 'SUCCESS'
      );
      if (successPayment?.cf_payment_id) {
        cfPaymentId = String(successPayment.cf_payment_id);
      }
    }
  }

  return {
    orderStatus: data.order_status ?? 'ACTIVE',
    cfOrderId: data.cf_order_id ? String(data.cf_order_id) : undefined,
    cfPaymentId,
    orderAmount: data.order_amount,
  };
}

export function verifyCashfreeWebhookSignature(params: {
  rawBody: string;
  timestamp: string;
  signature: string;
}): boolean {
  const cfg = getCashfreeConfig();
  if (!cfg.webhookSecret || !params.signature || !params.timestamp) {
    return false;
  }

  // Cashfree PG v2023-08-01 signs timestamp + rawBody with HMAC-SHA256 base64
  const expectedWithTimestamp = crypto
    .createHmac('sha256', cfg.webhookSecret)
    .update(`${params.timestamp}${params.rawBody}`)
    .digest('base64');

  const expectedRawOnly = crypto
    .createHmac('sha256', cfg.webhookSecret)
    .update(params.rawBody)
    .digest('base64');

  const safeEqual = (a: string, b: string) => {
    const aBuf = Buffer.from(a, 'utf8');
    const bBuf = Buffer.from(b, 'utf8');
    if (aBuf.length !== bBuf.length) return false;
    return crypto.timingSafeEqual(aBuf, bBuf);
  };

  return (
    safeEqual(params.signature, expectedWithTimestamp) ||
    safeEqual(params.signature, expectedRawOnly)
  );
}
