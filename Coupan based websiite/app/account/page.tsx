import { redirect } from 'next/navigation';
import { getPortalSession } from '@/lib/auth';
import { getCustomerAccountPanel } from '@/lib/coupon-service';
import { AccountPanelClient } from '@/components/AccountPanelClient';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const session = await getPortalSession('CUSTOMER');
  if (!session) {
    redirect('/login?next=/account');
  }

  const panel = await getCustomerAccountPanel(session.user.id);
  return <AccountPanelClient initialPanel={panel} />;
}
