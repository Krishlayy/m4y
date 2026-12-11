import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import { ServiceError } from '@/lib/coupon-service';
import { getDb, runSql } from '@/lib/db';

export async function PATCH(request: Request) {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { id?: unknown; status?: unknown };
    const id = Number(body.id);
    const status = body.status === 'RESOLVED' ? 'RESOLVED' : body.status === 'NEW' ? 'NEW' : null;
    if (!Number.isInteger(id) || id <= 0 || !status) {
      throw new ServiceError('Valid message id and status are required.', 400);
    }

    const db = await getDb();
    await runSql(db, 'UPDATE contact_messages SET status = ? WHERE id = ?', [
      status,
      id,
    ]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
