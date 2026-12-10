import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error: 'Public merchant registration is disabled.',
      code: 'PUBLIC_SIGNUP_DISABLED',
    },
    { status: 403 }
  );
}
