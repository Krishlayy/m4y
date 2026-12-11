import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  createShopForOwner,
  listOwnerShops,
  ServiceError,
  updateShopForOwner,
} from '@/lib/coupon-service';

export async function GET() {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const shops = await listOwnerShops(session.user.id);
    return NextResponse.json({ ok: true, shops });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      name?: unknown;
      category?: unknown;
      tagline?: unknown;
      description?: unknown;
      imageUrl?: unknown;
      address?: unknown;
      mapsUrl?: unknown;
      shopCode?: unknown;
    };

    const shop = await createShopForOwner({
      ownerUserId: session.user.id,
      name: typeof body.name === 'string' ? body.name : '',
      category: typeof body.category === 'string' ? body.category : 'Restaurant',
      tagline:
        typeof body.tagline === 'string'
          ? body.tagline
          : 'Neighborhood dining & counter offers',
      description:
        typeof body.description === 'string' ? body.description : '',
      imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl : null,
      address: typeof body.address === 'string' ? body.address : '',
      mapsUrl: typeof body.mapsUrl === 'string' ? body.mapsUrl : null,
      shopCode: typeof body.shopCode === 'string' ? body.shopCode : undefined,
    });

    return NextResponse.json({ ok: true, shop }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      shopId?: unknown;
      name?: unknown;
      category?: unknown;
      tagline?: unknown;
      description?: unknown;
      imageUrl?: unknown;
      address?: unknown;
      mapsUrl?: unknown;
    };

    const shopId = Number(body.shopId);
    if (!Number.isInteger(shopId) || shopId <= 0) {
      throw new ServiceError('Valid shopId is required.', 400);
    }

    const shop = await updateShopForOwner({
      ownerUserId: session.user.id,
      shopId,
      name: typeof body.name === 'string' ? body.name : '',
      category: typeof body.category === 'string' ? body.category : 'Restaurant',
      tagline:
        typeof body.tagline === 'string'
          ? body.tagline
          : 'Neighborhood dining & counter offers',
      description:
        typeof body.description === 'string' ? body.description : undefined,
      imageUrl:
        body.imageUrl === null
          ? null
          : typeof body.imageUrl === 'string'
            ? body.imageUrl
            : undefined,
      address: typeof body.address === 'string' ? body.address : '',
      mapsUrl:
        body.mapsUrl === null
          ? null
          : typeof body.mapsUrl === 'string'
            ? body.mapsUrl
            : undefined,
    });

    return NextResponse.json({ ok: true, shop });
  } catch (err) {
    return handleApiError(err);
  }
}
