import { NextResponse } from 'next/server';
import type { PortalType } from './auth';
import { ServiceError } from './coupon-service';

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof ServiceError) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: err.status }
    );
  }
  console.error('[API Error]', err);
  return NextResponse.json(
    { error: 'An unexpected server error occurred.', code: 'INTERNAL_ERROR' },
    { status: 500 }
  );
}

export function parsePortalType(raw: unknown): PortalType {
  if (raw === 'OWNER' || raw === 'CASHIER' || raw === 'CUSTOMER') {
    return raw;
  }
  throw new ServiceError('Invalid portal type.', 400, 'INVALID_PORTAL');
}
