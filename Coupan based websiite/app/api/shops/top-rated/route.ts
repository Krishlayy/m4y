import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-response';
import { listTopRatedShops } from '@/lib/coupon-service';

export async function GET() {
  try {
    const shops = await listTopRatedShops(12);
    return NextResponse.json({ ok: true, shops });
  } catch (err) {
    return handleApiError(err);
  }
}
