import crypto from "crypto";
import { OutreachProspect } from "./types";

function getHmacSecret(): string {
  return process.env.AUTH_SECRET || process.env.OUTREACH_HMAC_SECRET || "m4y-dev-outreach-secret-key";
}

export function signUnsubscribeToken(email: string): string {
  const normalized = email.trim().toLowerCase();
  return crypto
    .createHmac("sha256", getHmacSecret())
    .update(normalized)
    .digest("hex")
    .slice(0, 32);
}

export function verifyUnsubscribeToken(email: string, sig: string): boolean {
  if (!email || !sig) return false;
  const expected = signUnsubscribeToken(email);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(sig.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Generates value-first, audit-backed 3-step international client closing emails.
 * Never generic spam: cites real automated findings from the target company's live website
 * and provides direct booking + prototype offer + 1-click compliant opt-out.
 */
export function buildOutreachSequenceEmail(
  prospect: OutreachProspect,
  step: 1 | 2 | 3,
  baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.m4y.world"
): { subject: string; text: string; html: string; unsubscribeUrl: string } {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const unsubSig = signUnsubscribeToken(prospect.email);
  const unsubscribeUrl = `${cleanBase}/api/outreach/unsubscribe?email=${encodeURIComponent(
    prospect.email
  )}&sig=${encodeURIComponent(unsubSig)}`;

  const bookUrl = `${cleanBase}/book-call`;
  const company = prospect.company || prospect.domain;
  const topFindings =
    prospect.auditFindings.length > 0
      ? prospect.auditFindings.slice(0, 3)
      : ["No instant WhatsApp / interactive lead-capture flow detected"];

  let subject = "";
  let headline = "";
  let bodyLines: string[] = [];
  let ctaText = "Claim 48H Free Redesign Preview →";
  let ctaHref = bookUrl;

  if (step === 1) {
    subject = `Quick ${company} website audit — spotted ${topFindings.length} conversion leaks`;
    headline = `We audited ${company} (${prospect.domain})`;
    bodyLines = [
      `Hi ${company} team,`,
      "",
      `We ran an automated conversion & speed scan on ${prospect.website} and noticed a few high-impact fixes that typically lift buyer inquiries by 2.5x–3.8x for ${prospect.industry} brands in ${prospect.country}:`,
      ...topFindings.map((f, i) => `  ${i + 1}. ${f}`),
      "",
      "Instead of pitching a long contract, our co-founders (Kishalay & Ayushman) can build a working interactive 48-hour prototype for your business at $0 upfront cost — so you see the exact upgrade live before paying a dollar.",
      "",
      `Book a quick 15-min review here: ${bookUrl}`,
      "Or simply reply \"PREVIEW\" and we will send over a custom concept for your site.",
    ];
  } else if (step === 2) {
    subject = `Re: Quick ${company} website audit — custom 48H preview ready?`;
    headline = `Turning ${company}'s visitors into booked buyers`;
    ctaText = "Book 15-Min Strategy Slot →";
    bodyLines = [
      `Hi ${company} team,`,
      "",
      `Following up briefly on the ${topFindings[0]?.toLowerCase() || "conversion audit"} we flagged for ${prospect.domain}.`,
      "",
      "Most international agencies charge $3,500+ and take 6 weeks before showing anything tangible. At M4Y (www.m4y.world), we combine Next.js + Three.js interactive web design with 24/7 WhatsApp/AI lead booking — delivered with full source-code ownership.",
      "",
      "Would you like us to put together a quick free preview link for you this week?",
      `Pick a time here: ${bookUrl}`,
    ];
  } else {
    subject = `Closing the loop for ${company} — 48H prototype offer`;
    headline = `Should we close this file for ${company}?`;
    ctaText = "Start With Growth Plan →";
    ctaHref = `${cleanBase}/pricing`;
    bodyLines = [
      `Hi ${company} team,`,
      "",
      "I won't flood your inbox further — just wanted to leave our direct link in case fixing your site's conversion flow comes onto your radar this quarter.",
      "",
      `Book a quick chat anytime (${bookUrl}) or message us directly on WhatsApp (+91 92587 35381).`,
      "",
      "Wishing your team a strong quarter ahead!",
    ];
  }

  const text = [
    ...bodyLines,
    "",
    "--",
    "Kishalay Sharma & Ayushman Singh · Co-Founders, M4Y (Marketing For You)",
    `${cleanBase} | support.m4y@gmail.com | +91 92587 35381`,
    `Don't want future audits? Unsubscribe in 1 click: ${unsubscribeUrl}`,
  ].join("\n");

  const findingsHtml =
    step === 1
      ? `<div style="margin:18px 0;padding:14px 16px;background:#FFF8E7;border:3px solid #000;">
           <p style="margin:0 0 8px;font-size:11px;font-weight:900;letter-spacing:0.1em;text-transform:uppercase;color:#FF3B00;">Automated Site Audit Findings</p>
           ${topFindings
             .map(
               (f) =>
                 `<p style="margin:4px 0;font-size:13px;font-weight:700;color:#000;">• ${escapeHtml(
                   f
                 )}</p>`
             )
             .join("")}
         </div>`
      : "";

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:24px 12px;background:#F4F4F5;font-family:Inter,Arial,sans-serif;color:#000;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background:#fff;border:4px solid #000;box-shadow:8px 8px 0 #000;">
    <tr>
      <td style="padding:18px 24px;border-bottom:4px solid #000;background:#FFD700;">
        <span style="font-size:22px;font-weight:900;letter-spacing:-0.04em;">M<span style="color:#FF3B00;">4</span>Y</span>
        <span style="font-size:11px;font-weight:800;letter-spacing:0.12em;margin-left:10px;text-transform:uppercase;">M4Y.WORLD · B2B GROWTH AUDIT</span>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        <h2 style="margin:0 0 14px;font-size:20px;font-weight:900;line-height:1.25;">${escapeHtml(
          headline
        )}</h2>
        ${bodyLines
          .filter((l) => l !== "" && !l.startsWith("  "))
          .map(
            (l) =>
              `<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#111;">${escapeHtml(
                l
              )}</p>`
          )
          .join("")}
        ${findingsHtml}
        <div style="margin:22px 0 8px;">
          <a href="${escapeHtml(
            ctaHref
          )}" style="display:inline-block;padding:12px 22px;background:#FF3B00;color:#fff;font-weight:900;font-size:13px;text-decoration:none;border:3px solid #000;box-shadow:4px 4px 0 #000;text-transform:uppercase;">${escapeHtml(
    ctaText
  )}</a>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 24px;background:#000;color:#fff;font-size:11px;line-height:1.5;">
        <div>Kishalay Sharma &amp; Ayushman Singh · M4Y Studio (${escapeHtml(cleanBase)})</div>
        <div style="margin-top:4px;color:#94A3B8;">
          Prefer not to receive outreach? <a href="${escapeHtml(
            unsubscribeUrl
          )}" style="color:#FFD700;">Unsubscribe cleanly</a>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html, unsubscribeUrl };
}
