import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { listPublicOffersPaginated } from '@/lib/coupon-service';

export async function GET(request: NextRequest) {
  try {
    const customerSession = await getPortalSession('CUSTOMER');
    const sp = request.nextUrl.searchParams;
    const q = sp.get('q') ?? undefined;
    const shopSlug = sp.get('shopSlug') ?? undefined;
    const category = sp.get('category') ?? undefined;
    const page = sp.get('page') ? Number(sp.get('page')) : 1;
    const pageSize = sp.get('pageSize') ? Number(sp.get('pageSize')) : 12;

    const result = await listPublicOffersPaginated({
      customerUserId: customerSession?.user.id,
      q,
      shopSlug,
      category,
      page: Number.isFinite(page) ? page : 1,
      pageSize: Number.isFinite(pageSize) ? pageSize : 12,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return handleApiError(err);
  }
}
