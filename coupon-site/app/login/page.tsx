import { redirect } from 'next/navigation';
import { getPortalSession } from '@/lib/auth';
import { formatGoogleAuthError } from '@/lib/coupon-utils';
import { UnifiedLoginClient } from '@/components/UnifiedLoginClient';

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string; next?: string; role?: string }>;
}) {
  const sp = await searchParams;
  const [customerSession, cashierSession, ownerSession] = await Promise.all([
    getPortalSession('CUSTOMER'),
    getPortalSession('CASHIER'),
    getPortalSession('OWNER'),
  ]);

  if (sp.role === 'restaurant' && cashierSession?.shop) {
    redirect('/restaurant');
  }
  if (ownerSession && !sp.next && sp.role !== 'customer') {
    redirect('/owner');
  }
  if (cashierSession?.shop && !sp.next && sp.role !== 'customer') {
    redirect('/restaurant');
  }
  if (customerSession && sp.role !== 'restaurant') {
    redirect(sp.next && sp.next.startsWith('/') ? sp.next : '/account');
  }

  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 py-8 sm:px-6 sm:py-12">
      <UnifiedLoginClient
        googleEnabled={googleEnabled}
        initialAuthError={formatGoogleAuthError(sp.authError)}
        nextPath={sp.next && sp.next.startsWith('/') ? sp.next : '/account'}
        initialRoleHint={
          sp.role === 'restaurant'
            ? 'restaurant'
            : sp.role === 'customer'
              ? 'customer'
              : 'all'
        }
      />
    </div>
  );
}
