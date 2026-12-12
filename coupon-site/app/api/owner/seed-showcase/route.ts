import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { resetAndSeedShowcase } from '@/lib/showcase-seed';

export async function POST(request: Request) {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized: Master Owner session required.' },
        { status: 401 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      confirmReset?: unknown;
    };
    if (body.confirmReset !== 'RESET_SHOWCASE_DATA') {
      return NextResponse.json(
        { error: 'Confirmation token required.' },
        { status: 400 }
      );
    }

    const result = await resetAndSeedShowcase();
    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
