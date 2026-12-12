export async function dispatchOtpSms(params: {
  phone: string;
  code: string;
  portal: string;
}): Promise<void> {
  const webhookUrl = process.env.SMS_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: params.phone,
        code: params.code,
        portal: params.portal,
        message: `Your SlicePerk verification code is ${params.code}. Valid for 5 minutes.`,
      }),
      signal: controller.signal,
    });
  } catch (err) {
    console.warn('[SMS Webhook] Failed to dispatch OTP:', err);
  } finally {
    clearTimeout(timer);
  }
}
