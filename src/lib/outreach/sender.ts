import nodemailer from "nodemailer";
import { buildOutreachSequenceEmail } from "./sequence";
import {
  getOutreachSnapshot,
  incrementSentToday,
  isEmailSuppressed,
  updateProspectById,
} from "./store";

export interface SendBatchSummary {
  attempted: number;
  sent: number;
  skipped: number;
  reason?: string;
  logs: { email: string; company: string; step: number; status: "SENT" | "SKIPPED" | "ERROR"; detail?: string }[];
}

function getSmtpTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;

  return {
    from: process.env.SMTP_FROM || `"M4Y — Marketing For You" <${user}>`,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    }),
  };
}

/**
 * Dispatches verified, throttled, CAN-SPAM compliant outreach emails (Step 1 -> 2 -> 3)
 * to due international prospects. Never exceeds OUTREACH_DAILY_LIMIT (default 25/day).
 */
export async function sendDueOutreachBatch(options?: {
  prospectIds?: string[];
  maxSend?: number;
}): Promise<SendBatchSummary> {
  const smtp = getSmtpTransporter();
  if (!smtp) {
    return {
      attempted: 0,
      sent: 0,
      skipped: 0,
      reason: "SMTP_NOT_CONFIGURED",
      logs: [],
    };
  }

  const dailyLimit = Number(process.env.OUTREACH_DAILY_LIMIT || 25);
  const { prospects, sentToday } = getOutreachSnapshot();
  const remainingQuota = Math.max(0, dailyLimit - sentToday);

  if (remainingQuota === 0) {
    return {
      attempted: 0,
      sent: 0,
      skipped: 0,
      reason: `DAILY_CAP_REACHED (${dailyLimit})`,
      logs: [],
    };
  }

  const nowMs = Date.now();
  const due = prospects.filter((p) => {
    if (options?.prospectIds?.length && !options.prospectIds.includes(p.id)) {
      return false;
    }
    if (!p.email || !p.mxVerified) return false;
    if (
      p.status === "UNSUBSCRIBED" ||
      p.status === "BOUNCED" ||
      p.status === "REPLIED" ||
      p.status === "CUSTOMER_WON"
    ) {
      return false;
    }
    if (p.sequenceStep >= 3) return false;
    if (p.nextFollowUpAt && new Date(p.nextFollowUpAt).getTime() > nowMs && !options?.prospectIds?.length) {
      return false;
    }
    return true;
  });

  const cap = Math.min(remainingQuota, options?.maxSend || 10, due.length);
  const targets = due.slice(0, cap);

  const logs: SendBatchSummary["logs"] = [];
  let sentCount = 0;
  let skippedCount = 0;

  for (const prospect of targets) {
    if (isEmailSuppressed(prospect.email)) {
      skippedCount += 1;
      logs.push({
        email: prospect.email,
        company: prospect.company,
        step: prospect.sequenceStep + 1,
        status: "SKIPPED",
        detail: "Email is on suppression list",
      });
      continue;
    }

    const nextStep = Math.min(3, prospect.sequenceStep + 1) as 1 | 2 | 3;
    const mail = buildOutreachSequenceEmail(prospect, nextStep);

    try {
      await smtp.transporter.sendMail({
        from: smtp.from,
        to: prospect.email,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        headers: {
          "List-Unsubscribe": `<${mail.unsubscribeUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      });

      const followUpDays = nextStep === 1 ? 3 : nextStep === 2 ? 4 : null;
      const nextFollowUpAt = followUpDays
        ? new Date(Date.now() + followUpDays * 86400_000).toISOString()
        : null;

      updateProspectById(prospect.id, {
        status: "EMAILED",
        sequenceStep: nextStep,
        lastEmailedAt: new Date().toISOString(),
        nextFollowUpAt,
      });

      incrementSentToday(1);
      sentCount += 1;
      logs.push({
        email: prospect.email,
        company: prospect.company,
        step: nextStep,
        status: "SENT",
      });

      // Gentle jitter delay between batch sends
      if (targets.length > 1) {
        await new Promise((r) => setTimeout(r, 900));
      }
    } catch (err) {
      logs.push({
        email: prospect.email,
        company: prospect.company,
        step: nextStep,
        status: "ERROR",
        detail: err instanceof Error ? err.message : "SMTP send failure",
      });
    }
  }

  return {
    attempted: targets.length,
    sent: sentCount,
    skipped: skippedCount,
    logs,
  };
}
