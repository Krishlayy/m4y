import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { getDb, runSql } from '@/lib/db';

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB (fits Vercel serverless payload limits cleanly)

function detectImageType(
  buf: Buffer
): { ext: 'png' | 'jpg' | 'webp'; mime: string } | null {
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (
    buf.length >= 3 &&
    buf[0] === 0xff &&
    buf[1] === 0xd8 &&
    buf[2] === 0xff
  ) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

export async function POST(request: Request) {
  const session = await getPortalSession('OWNER');
  if (!session) {
    return NextResponse.json(
      { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please select an image file.', code: 'MISSING_FILE' },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Image must be under 3 MB.', code: 'FILE_SIZE' },
        { status: 400 }
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const detected = detectImageType(buf);
    if (!detected) {
      return NextResponse.json(
        {
          error: 'Only PNG, JPG, and WEBP images are supported.',
          code: 'INVALID_IMAGE_FORMAT',
        },
        { status: 400 }
      );
    }

    const db = await getDb();
    const filename = `${crypto.randomUUID()}.${detected.ext}`;
    await runSql(
      db,
      `INSERT INTO uploaded_images (filename, mime_type, data, created_at)
       VALUES (?, ?, ?, ?)`,
      [filename, detected.mime, new Uint8Array(buf), new Date().toISOString()]
    );

    return NextResponse.json(
      { ok: true, imageUrl: `/api/uploads/${filename}` },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Could not upload image.', code: 'UPLOAD_FAILED' },
      { status: 500 }
    );
  }
}
