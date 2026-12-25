import { NextRequest, NextResponse } from "next/server";
import { suppressEmail } from "@/lib/outreach/store";
import { verifyUnsubscribeToken } from "@/lib/outreach/sequence";

function renderHtml(title: string, message: string, statusCode = 200) {
  return new NextResponse(
    `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /><title>${title}</title></head>
<body style="margin:0;padding:40px 16px;background:#FFD700;font-family:Inter,Arial,sans-serif;color:#000;">
  <div style="max-width:520px;margin:0 auto;background:#fff;border:4px solid #000;box-shadow:10px 10px 0 #000;padding:28px;">
    <div style="font-size:22px;font-weight:900;margin-bottom:14px;">M<span style="color:#FF3B00;">4</span>Y · M4Y.WORLD</div>
    <h1 style="margin:0 0 12px;font-size:24px;font-weight:900;text-transform:uppercase;">${title}</h1>
    <p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#222;">${message}</p>
    <a href="https://www.m4y.world" style="display:inline-block;padding:10px 18px;background:#000;color:#FFD700;font-weight:800;font-size:12px;text-decoration:none;text-transform:uppercase;">Return to M4Y</a>
  </div>
</body>
</html>`,
    {
      status: statusCode,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }
  );
}

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email") || "";
  const sig = req.nextUrl.searchParams.get("sig") || "";

  if (!verifyUnsubscribeToken(email, sig)) {
    return renderHtml(
      "Invalid Unsubscribe Link",
      "This unsubscribe signature could not be verified. Reply directly to the email with STOP and we will remove you immediately.",
      400
    );
  }

  suppressEmail(email);
  return renderHtml(
    "You Have Been Unsubscribed",
    `We have permanently removed <strong>${email.replace(/[<>&"']/g, "")}</strong> from all M4Y outreach sequences.`
  );
}

export async function POST(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email") || "";
  const sig = req.nextUrl.searchParams.get("sig") || "";

  if (!verifyUnsubscribeToken(email, sig)) {
    return NextResponse.json({ error: "Invalid unsubscribe signature" }, { status: 400 });
  }

  suppressEmail(email);
  return NextResponse.json({ success: true });
}
