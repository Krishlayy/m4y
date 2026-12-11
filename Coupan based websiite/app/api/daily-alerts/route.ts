import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-response';
import { subscribeDailyDealPhone } from '@/lib/coupon-service';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { phone?: unknown; name?: unknown };
    const result = await subscribeDailyDealPhone({
      phone: typeof body.phone === 'string' ? body.phone : '',
      name: typeof body.name === 'string' ? body.name : undefined,
    });
    return NextResponse.json({ ok: true, ...result }, { status: result.alreadySubscribed ? 200 : 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
