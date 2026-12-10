import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { getDb, queryOne, resolveUploadsDir } from '@/lib/db';

const SAFE_FILENAME_RE = /^[a-f0-9-]{36}\.(png|jpg|jpeg|webp)$/i;

const MIME_BY_EXT: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  if (!SAFE_FILENAME_RE.test(filename)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const db = await getDb();
  const row = await queryOne<{
    mime_type: string;
    data: ArrayBuffer | Uint8Array;
  }>(db, 'SELECT mime_type, data FROM uploaded_images WHERE filename = ?', [
    filename,
  ]);

  if (row?.data) {
    const bytes =
      row.data instanceof Uint8Array ? row.data : new Uint8Array(row.data);
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        'Content-Type': row.mime_type || 'image/png',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  // Fallback for locally stored images created prior to DB blob storage
  const filePath = path.join(resolveUploadsDir(), filename);
  if (!fs.existsSync(filePath)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const ext = filename.split('.').pop()?.toLowerCase() ?? 'png';
  const contentType = MIME_BY_EXT[ext] ?? 'application/octet-stream';
  const bytes = fs.readFileSync(filePath);

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
