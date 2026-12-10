import { NextResponse } from 'next/server';
import { clearPortalSessionCookie } from '@/lib/auth';
import { handleApiError, parsePortalType } from '@/lib/api-response';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { portal?: unknown };
    const portal = parsePortalType(body.portal ?? 'CUSTOMER');
    await clearPortalSessionCookie(portal);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
