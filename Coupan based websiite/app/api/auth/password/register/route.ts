import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error: 'Customer signup uses Google Sign-In only.',
      code: 'AUTH_METHOD_DISABLED',
    },
    { status: 403 }
  );
}
