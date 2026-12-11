import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  assertOwnerOwnsShop,
  createOfferForShop,
  ServiceError,
  toggleOfferStatus,
  updateOfferForShop,
} from '@/lib/coupon-service';
import { getDb, queryOne } from '@/lib/db';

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
      shopId?: unknown;
      title?: unknown;
      description?: unknown;
      discountType?: unknown;
      discountValue?: unknown;
      minBill?: unknown;
      price?: unknown;
      codePrefix?: unknown;
      validUntil?: unknown;
      maxCoupons?: unknown;
    };

    const requestedShopId =
      body.shopId !== undefined && body.shopId !== null && body.shopId !== ''
        ? Number(body.shopId)
        : session.shop?.id;

    if (!requestedShopId || !Number.isInteger(requestedShopId) || requestedShopId <= 0) {
      throw new ServiceError('Select a valid restaurant for this offer.', 400);
    }

    await assertOwnerOwnsShop(session.user.id, requestedShopId);

    const discountType = body.discountType === 'FLAT' ? 'FLAT' : 'PERCENT';
    const offer = await createOfferForShop({
      shopId: requestedShopId,
      ownerUserId: session.user.id,
      title: typeof body.title === 'string' ? body.title : '',
      description: typeof body.description === 'string' ? body.description : '',
      discountType,
      discountValue: Number(body.discountValue),
      minBill: body.minBill === undefined ? 0 : Number(body.minBill),
      price: body.price === undefined ? undefined : Number(body.price),
      codePrefix: typeof body.codePrefix === 'string' ? body.codePrefix : 'PZ',
      validUntil: typeof body.validUntil === 'string' ? body.validUntil : '',
      maxCoupons: Number(body.maxCoupons),
    });

    return NextResponse.json({ ok: true, offer }, { status: 201 });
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
      offerId?: unknown;
      status?: unknown;
      title?: unknown;
      description?: unknown;
      minBill?: unknown;
      price?: unknown;
      validUntil?: unknown;
      maxCoupons?: unknown;
    };
    const offerId = Number(body.offerId);
    if (!Number.isInteger(offerId) || offerId <= 0) {
      throw new ServiceError('Invalid offerId.', 400);
    }

    const db = await getDb();
    const offerRow = await queryOne<{ shop_id: number }>(
      db,
      'SELECT shop_id FROM offers WHERE id = ?',
      [offerId]
    );
    if (!offerRow) {
      throw new ServiceError('Offer not found.', 404, 'OFFER_NOT_FOUND');
    }

    await assertOwnerOwnsShop(session.user.id, offerRow.shop_id);

    if (typeof body.title === 'string') {
      const offer = await updateOfferForShop({
        offerId,
        shopId: offerRow.shop_id,
        title: body.title,
        description: typeof body.description === 'string' ? body.description : '',
        minBill: body.minBill === undefined ? 0 : Number(body.minBill),
        price: body.price === undefined ? undefined : Number(body.price),
        validUntil: typeof body.validUntil === 'string' ? body.validUntil : '',
        maxCoupons: Number(body.maxCoupons),
      });
      return NextResponse.json({ ok: true, offer });
    }

    if (body.status !== 'ACTIVE' && body.status !== 'PAUSED') {
      throw new ServiceError('Status must be ACTIVE or PAUSED.', 400);
    }

    const offer = await toggleOfferStatus({
      offerId,
      shopId: offerRow.shop_id,
      status: body.status,
    });

    return NextResponse.json({ ok: true, offer });
  } catch (err) {
    return handleApiError(err);
  }
}
