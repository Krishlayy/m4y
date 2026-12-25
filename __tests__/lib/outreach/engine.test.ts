/** @jest-environment node */
import fs from "fs";
import path from "path";
import {
  extractBusinessEmailsFromHtml,
  isSafePublicHttpUrl,
  scoreWebsiteAudit,
} from "@/lib/outreach/scanner";
import {
  buildOutreachSequenceEmail,
  signUnsubscribeToken,
  verifyUnsubscribeToken,
} from "@/lib/outreach/sequence";
import {
  deleteProspectById,
  getOutreachSnapshot,
  isEmailSuppressed,
  suppressEmail,
  upsertProspects,
} from "@/lib/outreach/store";
import { OutreachProspect } from "@/lib/outreach/types";

describe("International Outreach & Client Closing Engine", () => {
  const storeFile = path.join(process.cwd(), ".data", "outreach_store.json");
  let backupRaw: string | null = null;

  beforeAll(() => {
    if (fs.existsSync(storeFile)) {
      backupRaw = fs.readFileSync(storeFile, "utf8");
    }
  });

  afterAll(() => {
    if (backupRaw !== null) {
      fs.writeFileSync(storeFile, backupRaw, "utf8");
    } else if (fs.existsSync(storeFile)) {
      fs.unlinkSync(storeFile);
    }
  });

  it("enforces SSRF protection on target URLs", () => {
    expect(isSafePublicHttpUrl("clinic.co.uk")?.origin).toBe("https://clinic.co.uk");
    expect(isSafePublicHttpUrl("https://brand.ae/contact")?.origin).toBe("https://brand.ae");
    expect(isSafePublicHttpUrl("http://localhost:3000")).toBeNull();
    expect(isSafePublicHttpUrl("http://127.0.0.1/admin")).toBeNull();
    expect(isSafePublicHttpUrl("http://169.254.169.254/latest/meta-data")).toBeNull();
    expect(isSafePublicHttpUrl("http://192.168.1.10")).toBeNull();
    expect(isSafePublicHttpUrl("http://10.0.0.5")).toBeNull();
    expect(isSafePublicHttpUrl("ftp://example.com")).toBeNull();
  });

  it("extracts public business emails and prioritizes matching company domain", () => {
    const html = `
      <img src="hero@2x.png" />
      <a href="mailto:noreply@mailer.com">NoReply</a>
      <a href="mailto:support@thirdparty.io">Partner</a>
      <p>Contact us at founders@acmedental.co.uk or hello@acmedental.co.uk</p>
    `;
    const found = extractBusinessEmailsFromHtml(html, "www.acmedental.co.uk");
    expect(found).toContain("founders@acmedental.co.uk");
    expect(found).toContain("hello@acmedental.co.uk");
    expect(found[0].endsWith("@acmedental.co.uk")).toBe(true);
    expect(found.some((e) => e.includes("noreply") || e.includes(".png"))).toBe(false);
  });

  it("audits website conversion leaks accurately", () => {
    const weakUrl = new URL("http://slowclinic.co.uk");
    const weakHtml = "<html><head><title>Hi</title></head><body>Hello</body></html>";
    const audit = scoreWebsiteAudit(weakUrl, weakHtml, 2500);

    expect(audit.opportunityScore).toBeGreaterThanOrEqual(80);
    expect(audit.findings.length).toBeGreaterThanOrEqual(4);
    expect(audit.findings.join(" ")).toContain("HTTPS");
    expect(audit.findings.join(" ")).toContain("viewport");
    expect(audit.findings.join(" ")).toContain("WhatsApp");
  });

  it("signs and verifies HMAC unsubscribe tokens safely", () => {
    const email = "Director@GlobalBrand.ae";
    const sig = signUnsubscribeToken(email);
    expect(verifyUnsubscribeToken("director@globalbrand.ae", sig)).toBe(true);
    expect(verifyUnsubscribeToken("other@globalbrand.ae", sig)).toBe(false);
    expect(verifyUnsubscribeToken(email, "tampered")).toBe(false);
  });

  it("builds personalized 3-step closing emails citing actual audit findings", () => {
    const sample: OutreachProspect = {
      id: "test-prospect-1",
      company: "Aurora Dental Dubai",
      domain: "auroradental.ae",
      website: "https://auroradental.ae",
      country: "UAE",
      city: "Dubai",
      industry: "Dental Clinic",
      email: "hello@auroradental.ae",
      mxVerified: true,
      opportunityScore: 84,
      auditFindings: [
        "Slow page response (2400ms TTFB) hurting conversions",
        "No instant WhatsApp or live 1-click booking flow detected",
      ],
      responseTimeMs: 2400,
      status: "AUDITED",
      sequenceStep: 0,
      source: "Unit Test",
      lastEmailedAt: null,
      nextFollowUpAt: null,
      notes: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const step1 = buildOutreachSequenceEmail(sample, 1, "https://www.m4y.world");
    expect(step1.subject).toContain("Aurora Dental Dubai");
    expect(step1.text).toContain("2400ms TTFB");
    expect(step1.text).toContain("48-hour prototype");
    expect(step1.html).toContain("https://www.m4y.world/api/outreach/unsubscribe");

    const step3 = buildOutreachSequenceEmail(sample, 3, "https://www.m4y.world");
    expect(step3.subject).toContain("Closing the loop");
    expect(step3.html).toContain("https://www.m4y.world/pricing");
  });

  it("deduplicates prospects and enforces suppression opt-out list", () => {
    const p: OutreachProspect = {
      id: "unit-id-999",
      company: "Unit Brand",
      domain: "unitbrand.co.uk",
      website: "https://unitbrand.co.uk",
      country: "UK",
      city: "London",
      industry: "Agency",
      email: "team@unitbrand.co.uk",
      mxVerified: true,
      opportunityScore: 70,
      auditFindings: ["Missing SEO meta description on homepage"],
      responseTimeMs: 600,
      status: "AUDITED",
      sequenceStep: 0,
      source: "Test",
      lastEmailedAt: null,
      nextFollowUpAt: null,
      notes: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const firstInsert = upsertProspects([p]);
    expect(firstInsert.added).toBe(1);

    const dupInsert = upsertProspects([{ ...p, id: "unit-id-1000" }]);
    expect(dupInsert.added).toBe(0);
    expect(dupInsert.skipped).toBe(1);

    suppressEmail("team@unitbrand.co.uk");
    expect(isEmailSuppressed("TEAM@UNITBRAND.CO.UK")).toBe(true);

    const snap = getOutreachSnapshot();
    const updated = snap.prospects.find((item) => item.id === "unit-id-999");
    expect(updated?.status).toBe("UNSUBSCRIBED");

    expect(deleteProspectById("unit-id-999")).toBe(true);
  });
});
