import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error:
        'SMS OTP login is disabled. Customers use Google Sign-In, operators use /owner, and businesses use their dedicated /pos/[slug] link.',
      code: 'AUTH_METHOD_DISABLED',
    },
    { status: 403 }
  );
}
