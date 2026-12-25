import { submitCareerApplication } from "@/lib/public-actions";
import { prisma } from "@/lib/prisma";
import { careerRoles } from "@/data/careers";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    contactInquiry: {
      create: jest.fn(),
    },
    lead: {
      create: jest.fn(),
    },
  },
}));

describe("submitCareerApplication", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    (console.error as jest.Mock).mockRestore();
  });

  it("exposes valid career roles for the careers page", () => {
    expect(careerRoles.length).toBeGreaterThanOrEqual(4);
    for (const role of careerRoles) {
      expect(role.id).toBeTruthy();
      expect(role.title).toBeTruthy();
      expect(role.stack.length).toBeGreaterThan(0);
    }
  });

  it("stores valid career applications and builds a WhatsApp follow-up URL", async () => {
    const formData = new FormData();
    formData.append("name", "Aarav Verma");
    formData.append("email", "aarav@example.com");
    formData.append("phone", "+91 98765 43210");
    formData.append("role", "AI Automation & Agent Engineer");
    formData.append("experience", "1–2 Years");
    formData.append("portfolioUrl", "https://github.com/aarav-demo");
    formData.append("note", "Built 3 WhatsApp AI agents using Next.js and LangGraph.");

    (prisma.contactInquiry.create as jest.Mock).mockResolvedValue({ id: "career-1" });

    const result = await submitCareerApplication(formData);

    expect(result.success).toBe(true);
    expect(result.whatsappUrl).toContain("https://wa.me/919258735381?text=");
    expect(prisma.contactInquiry.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: "Aarav Verma",
          email: "aarav@example.com",
          subject: "Career Application — AI Automation & Agent Engineer",
        }),
      })
    );
  });

  it("rejects applications missing required fields or invalid emails", async () => {
    const formData = new FormData();
    formData.append("name", "Aarav");
    formData.append("email", "invalid-email");
    formData.append("phone", "+91 98765 43210");
    formData.append("role", "AI Automation & Agent Engineer");
    formData.append("portfolioUrl", "https://github.com/aarav");
    formData.append("note", "Short valid pitch text here.");

    const result = await submitCareerApplication(formData);

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/email/i);
    expect(prisma.contactInquiry.create).not.toHaveBeenCalled();
  });

  it("ignores spam honeypot submissions cleanly without DB writes", async () => {
    const formData = new FormData();
    formData.append("website_hp", "https://spam.example");

    const result = await submitCareerApplication(formData);

    expect(result.success).toBe(true);
    expect(prisma.contactInquiry.create).not.toHaveBeenCalled();
  });
});
