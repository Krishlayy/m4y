import { CheckoutReturnClient } from '@/components/CheckoutReturnClient';

export const dynamic = 'force-dynamic';

export default async function CheckoutReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const sp = await searchParams;
  return <CheckoutReturnClient orderId={sp.order_id ?? ''} />;
}
