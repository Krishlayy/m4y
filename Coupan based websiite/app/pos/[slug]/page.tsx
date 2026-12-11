import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPortalSession } from '@/lib/auth';
import { getPublicShopBySlug } from '@/lib/coupon-service';
import { CashierPortal } from '@/components/CashierPortal';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const shop = await getPublicShopBySlug(slug);
  if (!shop) {
    return { title: 'Counter Verification' };
  }
  return {
    title: `${shop.name} — Counter Verification`,
    description: shop.description || shop.tagline,
  };
}

export default async function DedicatedPosPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const targetShop = await getPublicShopBySlug(slug);
  if (!targetShop) {
    notFound();
  }

  const session = await getPortalSession('CASHIER');
  const isSameShopSession =
    session && session.shop && session.shop.id === targetShop.id;

  return (
    <CashierPortal
      initialUser={
        isSameShopSession
          ? {
              id: session.user.id,
              phone: session.user.phone,
              email: session.user.email,
              name: session.user.name,
              role: session.user.role,
              shopId: targetShop.id,
            }
          : null
      }
      initialShop={
        isSameShopSession
          ? {
              id: targetShop.id,
              slug: targetShop.slug,
              name: targetShop.name,
              shopCode: targetShop.shop_code,
            }
          : null
      }
      dedicatedShop={{
        id: targetShop.id,
        slug: targetShop.slug,
        name: targetShop.name,
        category: targetShop.category,
        tagline: targetShop.tagline,
        description: targetShop.description,
        imageUrl: targetShop.image_url,
        address: targetShop.address,
        mapsUrl: targetShop.maps_url ?? null,
        shopCode: targetShop.shop_code,
      }}
    />
  );
}
