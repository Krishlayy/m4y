import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-response';
import { listShopsDirectory } from '@/lib/coupon-service';

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const q = sp.get('q') ?? undefined;
    const category = sp.get('category') ?? undefined;
    const page = sp.get('page') ? Number(sp.get('page')) : 1;
    const pageSize = sp.get('pageSize') ? Number(sp.get('pageSize')) : 24;

    const result = await listShopsDirectory({
      q,
      category,
      page: Number.isFinite(page) ? page : 1,
      pageSize: Number.isFinite(pageSize) ? pageSize : 24,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return handleApiError(err);
  }
}
