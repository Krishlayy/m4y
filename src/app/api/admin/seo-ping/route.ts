import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { getIndexableUrls, submitAllUrlsToIndexNow } from "@/lib/seo-indexnow";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const urls = getIndexableUrls();
  return NextResponse.json({
    totalUrls: urls.length,
    urls,
  });
}

export async function POST() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await submitAllUrlsToIndexNow();
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
