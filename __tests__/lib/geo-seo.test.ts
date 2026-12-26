import sitemap from "@/app/sitemap";
import { faqs } from "@/data/faqs";
import { businessRegistration } from "@/data/business";
import { getIndexableUrls } from "@/lib/seo-indexnow";

describe("M4Y SEO & GEO Entity Architecture", () => {
  it("leads FAQs with an explicit 'What is M4Y' entity definition and Udyam ID", () => {
    expect(faqs[0].question.toLowerCase()).toContain("what is m4y");
    expect(faqs[0].answer).toContain(businessRegistration.udyamNumber);
    expect(faqs[0].answer).toContain("Kishalay Sharma");
    expect(faqs[0].answer).toContain("Ayushman Singh");
    expect(faqs[0].answer).toContain("Bhairav K Sharma");
  });

  it("includes core entity, careers, 2027 guides, and industry pages in sitemap and IndexNow list", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/what-is-m4y"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/careers"))).toBe(true);
    expect(
      urls.some((u) => u.endsWith("/blog/best-ai-website-builders-vs-custom-nextjs-agencies-2027"))
    ).toBe(true);

    const indexable = getIndexableUrls();
    expect(indexable.some((u) => u.endsWith("/llms.txt"))).toBe(true);
    expect(indexable.some((u) => u.endsWith("/llms-full.txt"))).toBe(true);
    expect(indexable.some((u) => u.endsWith("/ai-summary.json"))).toBe(true);
    expect(indexable.some((u) => u.endsWith("/.well-known/brand.json"))).toBe(true);
  });
});
