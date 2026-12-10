import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error:
        'Use /api/owner/login for Operator Console or /api/pos/[slug]/login for Business Counter Verification.',
      code: 'AUTH_METHOD_DISABLED',
    },
    { status: 403 }
  );
}
