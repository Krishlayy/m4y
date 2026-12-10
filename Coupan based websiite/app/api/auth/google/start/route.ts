import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { signEphemeralPayload } from '@/lib/otp-crypto';
import { resolvePublicOrigin } from '@/lib/request-origin';

export async function GET(request: NextRequest) {
  const portalParam = request.nextUrl.searchParams.get('portal');
  if (portalParam && portalParam !== 'CUSTOMER') {
    return NextResponse.json(
      {
        error: 'Google Sign-In is enabled for customers only.',
        code: 'OWNER_GOOGLE_DISABLED',
      },
      { status: 403 }
    );
  }
  const portal = 'CUSTOMER' as const;
  const fallbackPath = '/';
  const nextRaw = request.nextUrl.searchParams.get('next') ?? fallbackPath;
  const safeNext =
    nextRaw.startsWith('/') && !nextRaw.startsWith('//')
      ? nextRaw
      : fallbackPath;

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const origin = resolvePublicOrigin(request);

  if (!clientId || !clientSecret) {
    const errUrl = new URL(safeNext, origin);
    errUrl.searchParams.set('authError', 'google_not_configured');
    return NextResponse.redirect(errUrl);
  }

  const nonce = crypto.randomBytes(16).toString('hex');
  const stateToken = signEphemeralPayload(
    { nonce, portal, next: safeNext },
    600
  );

  const cookieStore = await cookies();
  cookieStore.set('sp_google_oauth', stateToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 600,
  });

  const redirectUri = `${origin}/api/auth/google/callback`;
  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', nonce);
  authUrl.searchParams.set('prompt', 'select_account');

  return NextResponse.redirect(authUrl);
}
