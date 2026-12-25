import nodemailer from "nodemailer";

export interface LeadMailPayload {
  formType: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  services?: string;
  budget?: string;
  timeline?: string;
  message?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isRealEmail(email?: string): email is string {
  if (!email) return false;
  const trimmed = email.trim();
  return (
    trimmed.includes("@") &&
    !trimmed.endsWith("@call-request.m4y") &&
    trimmed.length <= 254
  );
}

/**
 * Generates the Neo-Brutalist M4Y theme-matched Thank-You / Enquiry Confirmation email (HTML + plain text).
 */
export function buildThankYouEmailTemplate(params: {
  recipientName?: string;
  enquiryType?: string;
  services?: string;
  timeline?: string;
  summary?: string;
}): { subject: string; text: string; html: string } {
  const safeName = params.recipientName?.trim() || "there";
  const enquiryLabel = params.enquiryType?.trim() || "Project Enquiry";
  const servicesLabel =
    params.services?.trim() ||
    "AI Automations, AI Agents, Next.js Websites, Mobile Apps & Meta Creative";
  const timelineLabel = params.timeline?.trim() || "Direct Co-Founder Review (Within 2 Hours)";

  const subject = "Thank You! We Received Your Enquiry — M4Y (Marketing For You)";

  const text = [
    `Hi ${safeName},`,
    "",
    "Thank you for reaching out to M4Y (Marketing For You)!",
    `We have received your ${enquiryLabel}.`,
    "",
    `Focus / Scope: ${servicesLabel}`,
    `Expected Response: ${timelineLabel}`,
    params.summary ? `Notes: ${params.summary}` : "",
    "",
    "You work directly with our 3 co-founders — Kishalay Sharma, Ayushman Singh & Bhairav K Sharma — with zero middlemen.",
    "Want to fast-track with a free 48-hour prototype? Chat on WhatsApp: https://wa.me/919258735381",
    "",
    "Team M4Y",
    "https://www.m4y.world | support.m4y@gmail.com | +91 92587 35381",
  ]
    .filter(Boolean)
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#F4F4F5;font-family:Inter,Arial,Helvetica,sans-serif;color:#000000;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px;margin:0 auto;background-color:#FFFFFF;border:4px solid #000000;box-shadow:8px 8px 0 #000000;">
    <!-- Top Header: Option 02 Typographic Wordmark -->
    <tr>
      <td style="padding:18px 24px;background-color:#FFFFFF;border-bottom:4px solid #000000;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td style="vertical-align:middle;">
              <span style="font-size:26px;font-weight:900;letter-spacing:-0.05em;color:#000000;text-transform:uppercase;">
                M<span style="color:#FF3B00;">4</span>Y
              </span>
              <span style="font-size:16px;font-weight:900;color:#999999;padding:0 8px;">/</span>
              <span style="font-size:11px;font-weight:800;letter-spacing:0.16em;color:#333333;text-transform:uppercase;">
                MARKETING FOR YOU
              </span>
            </td>
            <td align="right" style="vertical-align:middle;">
              <span style="display:inline-block;padding:5px 10px;background-color:#000000;color:#FFD700;font-size:10px;font-weight:900;letter-spacing:0.1em;text-transform:uppercase;">
                M4Y.WORLD
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Bold Electric Gold Hero Banner -->
    <tr>
      <td style="padding:28px 24px;background-color:#FFD700;border-bottom:4px solid #000000;">
        <span style="display:inline-block;padding:5px 12px;background-color:#FF3B00;color:#FFFFFF;border:2px solid #000000;font-size:11px;font-weight:900;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:14px;">
          ENQUIRY CONFIRMED
        </span>
        <h1 style="margin:0 0 10px 0;font-size:30px;line-height:1.05;font-weight:900;text-transform:uppercase;letter-spacing:-0.03em;color:#000000;">
          THANK YOU! WE HAVE RECEIVED YOUR ENQUIRY.
        </h1>
        <p style="margin:0;font-size:15px;line-height:1.55;font-weight:700;color:#111111;">
          Hi ${escapeHtml(safeName)}, our co-founders <strong>Kishalay Sharma</strong>, <strong>Ayushman Singh</strong>, and <strong>Bhairav K Sharma</strong> have received your request and will reply within <strong>2 hours</strong>.
        </p>
      </td>
    </tr>

    <!-- Enquiry Summary Box -->
    <tr>
      <td style="padding:24px;background-color:#FFFFFF;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:3px solid #000000;font-size:14px;">
          <tr>
            <td style="padding:12px 14px;background-color:#F4F4F5;border-bottom:2px solid #000000;border-right:2px solid #000000;font-weight:900;text-transform:uppercase;font-size:11px;letter-spacing:0.08em;width:155px;">
              Enquiry Type
            </td>
            <td style="padding:12px 14px;background-color:#FFFFFF;border-bottom:2px solid #000000;font-weight:700;color:#000000;">
              ${escapeHtml(enquiryLabel)}
            </td>
          </tr>
          <tr>
            <td style="padding:12px 14px;background-color:#F4F4F5;border-bottom:2px solid #000000;border-right:2px solid #000000;font-weight:900;text-transform:uppercase;font-size:11px;letter-spacing:0.08em;">
              Scope / Tech
            </td>
            <td style="padding:12px 14px;background-color:#FFFFFF;border-bottom:2px solid #000000;font-weight:700;color:#000000;">
              ${escapeHtml(servicesLabel)}
            </td>
          </tr>
          <tr>
            <td style="padding:12px 14px;background-color:#F4F4F5;border-right:2px solid #000000;font-weight:900;text-transform:uppercase;font-size:11px;letter-spacing:0.08em;">
              Next Step
            </td>
            <td style="padding:12px 14px;background-color:#FFFFFF;font-weight:700;color:#000000;">
              ${escapeHtml(timelineLabel)} · Free 48-hour interactive prototype available
            </td>
          </tr>
        </table>

        <!-- What Happens Next -->
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top:20px;border:3px solid #000000;background-color:#F4F4F5;">
          <tr>
            <td style="padding:16px 18px;">
              <p style="margin:0 0 8px 0;font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:0.1em;color:#FF3B00;">
                WHAT WE CAN BUILD TOGETHER
              </p>
              <p style="margin:0;font-size:13px;line-height:1.6;font-weight:700;color:#111111;">
                • Custom AI Agents &amp; WhatsApp Automations<br />
                • High-Speed Next.js Websites (Free 48H Prototype) &amp; iOS/Android Apps<br />
                • Technical SEO &amp; AI Search (GEO) + Focused Meta Ads &amp; Post Designs
              </p>
            </td>
          </tr>
        </table>

        <!-- CTA Buttons -->
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top:24px;">
          <tr>
            <td align="left" style="padding-bottom:8px;">
              <a href="https://wa.me/919258735381" style="display:inline-block;padding:14px 22px;background-color:#25D366;color:#000000;text-decoration:none;font-size:13px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;border:3px solid #000000;margin-right:10px;margin-bottom:8px;">
                CHAT ON WHATSAPP NOW →
              </a>
              <a href="https://www.m4y.world/pricing#custom-builder" style="display:inline-block;padding:14px 22px;background-color:#FFD700;color:#000000;text-decoration:none;font-size:13px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;border:3px solid #000000;margin-bottom:8px;">
                BUILD CUSTOM PACKAGE →
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Black Footer -->
    <tr>
      <td style="padding:18px 24px;background-color:#000000;color:#FFFFFF;border-top:4px solid #000000;">
        <p style="margin:0 0 4px 0;font-size:14px;font-weight:900;letter-spacing:-0.02em;color:#FFD700;">
          M<span style="color:#FF3B00;">4</span>Y <span style="color:#666666;">/</span> <span style="color:#FFFFFF;font-size:11px;letter-spacing:0.14em;">MARKETING FOR YOU</span>
        </p>
        <p style="margin:0;font-size:12px;font-weight:600;color:#CCCCCC;line-height:1.5;">
          Kishalay Sharma · Ayushman Singh · Bhairav K Sharma<br />
          <a href="https://www.m4y.world" style="color:#FFD700;text-decoration:none;">www.m4y.world</a> · support.m4y@gmail.com · +91 92587 35381
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

/**
 * Dispatches SMTP notification email to the M4Y founding team
 * and a theme-matched Thank-You confirmation email to the visitor when SMTP credentials are configured.
 */
export async function sendLeadSmtpNotifications(payload: LeadMailPayload): Promise<{
  sent: boolean;
  reason?: string;
}> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;

  const from = process.env.SMTP_FROM || `"M4Y — Marketing For You" <${user}>`;
  const to = process.env.LEAD_NOTIFICATION_EMAIL || "support.m4y@gmail.com";
  const replyTo = isRealEmail(payload.email) ? payload.email.trim() : undefined;

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const rows: [string, string | undefined][] = [
      ["Form Source", payload.formType],
      ["Name", payload.name],
      ["Email", payload.email],
      ["Phone / WhatsApp", payload.phone],
      ["Company / Business", payload.company],
      ["Selected Services", payload.services],
      ["Timeline", payload.timeline],
      ["Package / Budget", payload.budget],
      ["Details / Goal", payload.message],
    ];

    const populatedRows = rows.filter(([, val]) => Boolean(val && val.trim() && val !== "N/A"));

    const textBody = [
      `M4Y — New Lead (${payload.formType})`,
      ...populatedRows.map(([label, val]) => `${label}: ${val}`),
      `Received (IST): ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
    ].join("\n");

    const htmlRows = populatedRows
      .map(
        ([label, val]) =>
          `<tr>
            <td style="padding:10px 14px;border:2px solid #000;background:#F4F4F5;font-weight:800;width:180px;">${escapeHtml(label)}</td>
            <td style="padding:10px 14px;border:2px solid #000;background:#fff;font-weight:600;">${escapeHtml(val || "")}</td>
          </tr>`
      )
      .join("");

    const htmlBody = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:640px;margin:0 auto;border:4px solid #000;background:#fff;color:#000;">
        <div style="background:#FFD700;padding:18px 24px;border-bottom:4px solid #000;">
          <p style="margin:0;font-size:11px;font-weight:900;letter-spacing:0.12em;text-transform:uppercase;">M4Y · MARKETING FOR YOU</p>
          <h2 style="margin:6px 0 0;font-size:22px;font-weight:900;text-transform:uppercase;">New ${escapeHtml(payload.formType)}</h2>
        </div>
        <div style="padding:20px 24px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            ${htmlRows}
          </table>
        </div>
        <div style="background:#000;color:#FFD700;padding:12px 24px;font-size:12px;font-weight:700;">
          Sent from www.m4y.world · WhatsApp +91 92587 35381
        </div>
      </div>
    `;

    await transporter.sendMail({
      from,
      to,
      replyTo,
      subject: `[M4Y Lead] ${payload.formType} — ${payload.name}`,
      text: textBody,
      html: htmlBody,
    });

    if (replyTo && process.env.SMTP_SEND_AUTO_REPLY !== "false") {
      const thankYou = buildThankYouEmailTemplate({
        recipientName: payload.name,
        enquiryType: payload.formType,
        services: payload.services,
        timeline: payload.timeline,
        summary: payload.message,
      });

      await transporter
        .sendMail({
          from,
          to: replyTo,
          subject: thankYou.subject,
          text: thankYou.text,
          html: thankYou.html,
        })
        .catch((err) => console.warn("Prospect auto-reply failed (ignored):", err));
    }

    return { sent: true };
  } catch (err) {
    console.error("SMTP dispatch error (non-fatal):", err);
    return { sent: false, reason: "SMTP_SEND_ERROR" };
  }
}
