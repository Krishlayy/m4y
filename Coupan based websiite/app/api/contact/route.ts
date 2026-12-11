import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-response';
import { submitContactMessage } from '@/lib/coupon-service';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      phone?: unknown;
      email?: unknown;
      topic?: unknown;
      message?: unknown;
    };

    const contactMessage = await submitContactMessage({
      name: typeof body.name === 'string' ? body.name : '',
      phone: typeof body.phone === 'string' ? body.phone : undefined,
      email: typeof body.email === 'string' ? body.email : undefined,
      topic: typeof body.topic === 'string' ? body.topic : undefined,
      message: typeof body.message === 'string' ? body.message : '',
    });

    return NextResponse.json({ ok: true, contactMessage }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
