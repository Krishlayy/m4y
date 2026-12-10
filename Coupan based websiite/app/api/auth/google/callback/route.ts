import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { setPortalSessionCookie } from '@/lib/auth';
import { authenticateGoogleCustomer } from '@/lib/coupon-service';
import { verifyEphemeralPayload } from '@/lib/otp-crypto';
import { resolvePublicOrigin } from '@/lib/request-origin';

export async function GET(request: NextRequest) {
  const origin = resolvePublicOrigin(request);
  const code = request.nextUrl.searchParams.get('code');
  const stateNonce = request.nextUrl.searchParams.get('state');
  const oauthErr = request.nextUrl.searchParams.get('error');

  const cookieStore = await cookies();
  const stateCookie = cookieStore.get('sp_google_oauth')?.value;
  cookieStore.delete('sp_google_oauth');

  const parsedState = stateCookie
    ? verifyEphemeralPayload<{
        nonce: string;
        portal: 'CUSTOMER' | 'OWNER';
        next: string;
      }>(stateCookie)
    : null;

  const fallbackPath = parsedState?.portal === 'OWNER' ? '/owner' : '/';
  const safeNext = parsedState?.next?.startsWith('/')
    ? parsedState.next
    : fallbackPath;

  const redirectWithError = (msgCode: string) => {
    const url = new URL(safeNext, origin);
    url.searchParams.set('authError', msgCode);
    return NextResponse.redirect(url);
  };

  if (oauthErr || !code || !stateNonce || !parsedState) {
    return redirectWithError('google_cancelled');
  }

  if (parsedState.nonce !== stateNonce) {
    return redirectWithError('google_state_mismatch');
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return redirectWithError('google_not_configured');
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return redirectWithError('google_token_failed');
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return redirectWithError('google_token_failed');
    }

    const userInfoRes = await fetch(
      'https://www.googleapis.com/oauth2/v3/userinfo',
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );

    if (!userInfoRes.ok) {
      return redirectWithError('google_profile_failed');
    }

    const profile = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!profile.sub || !profile.email || !profile.email_verified) {
      return redirectWithError('google_email_unverified');
    }

    if (parsedState.portal !== 'CUSTOMER') {
      return redirectWithError('owner_google_disabled');
    }

    const customer = await authenticateGoogleCustomer({
      googleSub: profile.sub,
      email: profile.email,
      name: profile.name ?? 'Customer',
      avatarUrl: profile.picture ?? null,
    });
    await setPortalSessionCookie('CUSTOMER', customer, null);
    return NextResponse.redirect(new URL(safeNext, origin));
  } catch {
    return redirectWithError('google_callback_error');
  }
}
