import { NextResponse } from 'next/server';
import { getDb, queryOne } from '@/lib/db';

export async function GET() {
  const db = await getDb();
  const row = await queryOne<{ shops: number }>(
    db,
    'SELECT COUNT(*) AS shops FROM shops'
  );
  return NextResponse.json({ ok: true, shops: row?.shops ?? 0 });
}
