import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-response';
import { getCashfreeConfig } from '@/lib/cashfree';
import { getPlatformPricing } from '@/lib/coupon-service';

export async function GET() {
  try {
    const pricing = await getPlatformPricing();
    const cf = getCashfreeConfig();
    return NextResponse.json({
      ok: true,
      pricing,
      cashfreeConfigured: cf.configured,
      cashfreeEnv: cf.env,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
