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
 * Dispatches SMTP notification email to the M4Y founding team
 * and an optional confirmation email to the visitor when SMTP credentials are configured.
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
          Sent from m4y.world · WhatsApp +91 92587 35381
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

    // Optional clean prospect confirmation when a valid email was entered
    if (replyTo && process.env.SMTP_SEND_AUTO_REPLY !== "false") {
      await transporter
        .sendMail({
          from,
          to: replyTo,
          subject: "We received your inquiry — M4Y (Marketing For You)",
          text: `Hi ${payload.name},\n\nThanks for reaching out to M4Y (Kishalay Sharma, Ayushman Singh & Bhairav K Sharma).\n\nWe received your ${payload.formType} and will reply within 2 hours.\n\nNeed a faster chat? Message us on WhatsApp: https://wa.me/919258735381\n\n— Team M4Y (m4y.world)`,
        })
        .catch((err) => console.warn("Prospect auto-reply failed (ignored):", err));
    }

    return { sent: true };
  } catch (err) {
    console.error("SMTP dispatch error (non-fatal):", err);
    return { sent: false, reason: "SMTP_SEND_ERROR" };
  }
}
