import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPortalSession } from '@/lib/auth';
import {
  getPublicShopBySlug,
  listCustomerCouponsForShop,
  listPublicOffersForShop,
} from '@/lib/coupon-service';
import { formatGoogleAuthError } from '@/lib/coupon-utils';
import { ShopOffersPortal } from '@/components/ShopOffersPortal';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const shop = await getPublicShopBySlug(slug);
  if (!shop) {
    return { title: 'Offers' };
  }
  return {
    title: `${shop.name} — Exclusive Counter Passes`,
    description: shop.description || shop.tagline,
  };
}

export default async function DedicatedShopOffersPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ authError?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const shop = await getPublicShopBySlug(slug);
  if (!shop) {
    notFound();
  }

  const session = await getPortalSession('CUSTOMER');
  const offers = await listPublicOffersForShop(shop.slug, session?.user.id);
  const coupons = session
    ? await listCustomerCouponsForShop(session.user.id, shop.id)
    : [];

  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return (
    <ShopOffersPortal
      shop={{
        id: shop.id,
        slug: shop.slug,
        name: shop.name,
        category: shop.category,
        tagline: shop.tagline,
        description: shop.description,
        imageUrl: shop.image_url,
        address: shop.address,
        mapsUrl: shop.maps_url ?? null,
        shopCode: shop.shop_code,
      }}
      initialUser={
        session
          ? {
              id: session.user.id,
              phone: session.user.phone,
              email: session.user.email,
              name: session.user.name,
              role: session.user.role,
              shopId: session.user.shop_id,
            }
          : null
      }
      initialOffers={offers}
      initialCoupons={coupons}
      googleEnabled={googleEnabled}
      initialAuthError={formatGoogleAuthError(sp.authError)}
    />
  );
}
