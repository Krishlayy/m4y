import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { listCustomerCoupons } from '@/lib/coupon-service';

export async function GET() {
  try {
    const session = await getPortalSession('CUSTOMER');
    if (!session) {
      return NextResponse.json(
        { error: 'Sign in with your phone number to view your coupons.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const coupons = await listCustomerCoupons(session.user.id);
    return NextResponse.json({ ok: true, coupons });
  } catch (err) {
    return handleApiError(err);
  }
}
