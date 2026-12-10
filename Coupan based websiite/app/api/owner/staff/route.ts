import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth';
import { handleApiError } from '@/lib/api-response';
import {
  addCashierForShop,
  assertOwnerOwnsShop,
  removeCashierFromShop,
  ServiceError,
  updateCashierPasswordForShop,
} from '@/lib/coupon-service';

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
      phone?: unknown;
      name?: unknown;
      password?: unknown;
    };

    const targetShopId =
      body.shopId !== undefined && body.shopId !== null && body.shopId !== ''
        ? Number(body.shopId)
        : session.shop?.id;

    if (!targetShopId || !Number.isInteger(targetShopId) || targetShopId <= 0) {
      throw new ServiceError('Select a valid restaurant.', 400);
    }

    await assertOwnerOwnsShop(session.user.id, targetShopId);

    const password =
      typeof body.password === 'string' ? body.password.trim() : '';
    if (!password) {
      throw new ServiceError(
        'Counter password is required (minimum 8 characters).',
        400,
        'PASSWORD_REQUIRED'
      );
    }

    const staff = await addCashierForShop({
      shopId: targetShopId,
      phone: typeof body.phone === 'string' ? body.phone : '',
      name: typeof body.name === 'string' ? body.name : '',
      password,
    });

    return NextResponse.json(
      {
        ok: true,
        staff: {
          id: staff.id,
          name: staff.name,
          phone: staff.phone ?? staff.email ?? '',
          role: staff.role,
          shopId: staff.shop_id,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getPortalSession('OWNER');
    if (!session) {
      return NextResponse.json(
        { error: 'Owner authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const staffIdParam = request.nextUrl.searchParams.get('staffId');
    let staffUserId = staffIdParam ? Number(staffIdParam) : NaN;
    if (!Number.isInteger(staffUserId)) {
      const body = (await request.json().catch(() => ({}))) as {
        staffId?: unknown;
      };
      staffUserId = Number(body.staffId);
    }

    if (!Number.isInteger(staffUserId) || staffUserId <= 0) {
      throw new ServiceError('Valid staffId is required.', 400);
    }

    await removeCashierFromShop({
      ownerUserId: session.user.id,
      staffUserId,
    });

    return NextResponse.json({ ok: true });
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
      staffId?: unknown;
      password?: unknown;
    };

    const staffUserId = Number(body.staffId);
    if (!Number.isInteger(staffUserId) || staffUserId <= 0) {
      throw new ServiceError('Valid staffId is required.', 400);
    }

    await updateCashierPasswordForShop({
      ownerUserId: session.user.id,
      staffUserId,
      password: typeof body.password === 'string' ? body.password : '',
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
