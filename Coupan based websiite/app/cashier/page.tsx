import { redirect } from 'next/navigation';
import { getPortalSession } from '@/lib/auth';
import { UnifiedLoginClient } from '@/components/UnifiedLoginClient';

export const dynamic = 'force-dynamic';

export default async function CashierPage() {
  const session = await getPortalSession('CASHIER');
  if (session?.shop) {
    redirect('/restaurant');
  }

  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 py-8 sm:px-6 sm:py-12">
      <UnifiedLoginClient
        googleEnabled={googleEnabled}
        initialRoleHint="restaurant"
        nextPath="/restaurant"
      />
    </div>
  );
}
