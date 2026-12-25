import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import {
  deleteProspectById,
  getOutreachSnapshot,
  suppressEmail,
  updateProspectById,
  upsertProspects,
} from "@/lib/outreach/store";
import {
  auditAndExtractProspect,
  discoverInternationalProspects,
} from "@/lib/outreach/scanner";
import { sendDueOutreachBatch } from "@/lib/outreach/sender";
import { buildOutreachSequenceEmail } from "@/lib/outreach/sequence";
import { OutreachStatus } from "@/lib/outreach/types";

function getSystemReadiness() {
  const smtpConfigured = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
  const googlePlacesConfigured = Boolean(process.env.GOOGLE_PLACES_API_KEY);
  const hunterConfigured = Boolean(process.env.HUNTER_API_KEY);
  const dailyLimit = Number(process.env.OUTREACH_DAILY_LIMIT || 25);

  return {
    smtpConfigured,
    googlePlacesConfigured,
    hunterConfigured,
    osmDiscoveryReady: true,
    dailyLimit,
  };
}

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const snapshot = getOutreachSnapshot();
  return NextResponse.json({
    ...snapshot,
    readiness: getSystemReadiness(),
  });
}

const ActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("discover"),
    city: z.string().min(2).max(80),
    country: z.string().min(2).max(80),
    industry: z.string().min(2).max(80),
    limit: z.number().int().min(1).max(20).optional(),
  }),
  z.object({
    action: z.literal("audit_urls"),
    urls: z.array(z.string().min(4)).min(1).max(15),
    country: z.string().max(80).optional(),
    industry: z.string().max(80).optional(),
  }),
  z.object({
    action: z.literal("preview_email"),
    id: z.string().min(1),
    step: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  }),
  z.object({
    action: z.literal("send_due"),
    prospectIds: z.array(z.string()).optional(),
    maxSend: z.number().int().min(1).max(25).optional(),
  }),
  z.object({
    action: z.literal("update_status"),
    id: z.string().min(1),
    status: z.enum([
      "DISCOVERED",
      "AUDITED",
      "EMAILED",
      "FOLLOWUP_DUE",
      "REPLIED",
      "CUSTOMER_WON",
      "UNSUBSCRIBED",
      "BOUNCED",
    ]),
    dealValueUsd: z.number().nonnegative().optional(),
  }),
  z.object({
    action: z.literal("delete"),
    id: z.string().min(1),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = ActionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const payload = parsed.data;

  if (payload.action === "discover") {
    const discovered = await discoverInternationalProspects({
      city: payload.city,
      country: payload.country,
      industry: payload.industry,
      limit: payload.limit,
    });
    const saved = upsertProspects(discovered.prospects);
    return NextResponse.json({
      success: true,
      scannedSites: discovered.scannedSites,
      sourceUsed: discovered.sourceUsed,
      ...saved,
      snapshot: getOutreachSnapshot(),
    });
  }

  if (payload.action === "audit_urls") {
    const auditedList = await Promise.all(
      payload.urls.map((website) =>
        auditAndExtractProspect({
          website,
          country: payload.country || "International",
          industry: payload.industry || "Business",
          source: "Batch URL Scanner",
        })
      )
    );
    const valid = auditedList.filter((item): item is NonNullable<typeof item> => Boolean(item));
    const saved = upsertProspects(valid);
    return NextResponse.json({
      success: true,
      scannedSites: payload.urls.length,
      emailsExtracted: valid.length,
      ...saved,
      snapshot: getOutreachSnapshot(),
    });
  }

  if (payload.action === "preview_email") {
    const { prospects } = getOutreachSnapshot();
    const target = prospects.find((p) => p.id === payload.id);
    if (!target) {
      return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
    }
    const mail = buildOutreachSequenceEmail(target, payload.step);
    return NextResponse.json({ success: true, mail });
  }

  if (payload.action === "send_due") {
    const summary = await sendDueOutreachBatch({
      prospectIds: payload.prospectIds,
      maxSend: payload.maxSend,
    });
    return NextResponse.json({
      success: true,
      summary,
      snapshot: getOutreachSnapshot(),
    });
  }

  if (payload.action === "update_status") {
    if (payload.status === "UNSUBSCRIBED") {
      const { prospects } = getOutreachSnapshot();
      const target = prospects.find((p) => p.id === payload.id);
      if (target?.email) suppressEmail(target.email);
    }

    const updated = updateProspectById(payload.id, {
      status: payload.status as OutreachStatus,
      dealValueUsd: payload.dealValueUsd,
      nextFollowUpAt:
        payload.status === "REPLIED" ||
        payload.status === "CUSTOMER_WON" ||
        payload.status === "UNSUBSCRIBED"
          ? null
          : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
    }

    // Sync winning or replied international prospects into main Prisma CRM Lead table when DB is live
    if (payload.status === "CUSTOMER_WON" || payload.status === "REPLIED") {
      try {
        await prisma.lead.create({
          data: {
            name: updated.company,
            email: updated.email,
            company: updated.domain,
            serviceInterest: `${updated.industry} (${updated.country})`,
            budget: payload.dealValueUsd ? `$${payload.dealValueUsd} USD` : "International Retainer",
            message: `Audit Findings: ${updated.auditFindings.join(" | ")}`,
            source: `Outreach Engine (${updated.source})`,
            status: payload.status === "CUSTOMER_WON" ? "WON" : "QUALIFIED",
          },
        });
      } catch {
        // DB may be offline in local dev — local JSON store remains authoritative
      }
    }

    return NextResponse.json({
      success: true,
      updated,
      snapshot: getOutreachSnapshot(),
    });
  }

  if (payload.action === "delete") {
    const removed = deleteProspectById(payload.id);
    if (!removed) {
      return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      snapshot: getOutreachSnapshot(),
    });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
