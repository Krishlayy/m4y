import sitemap from "@/app/sitemap";
import { faqs } from "@/data/faqs";
import { businessRegistration } from "@/data/business";
import { services } from "@/data/services";
import { getIndexableUrls } from "@/lib/seo-indexnow";

describe("M4Y Pure-Tech Pivot, SEO & GEO Architecture", () => {
  it("leads FAQs with a clear 'What is M4Y' pure-tech entity definition and Udyam ID", () => {
    expect(faqs[0].question.toLowerCase()).toContain("what is m4y");
    expect(faqs[0].answer).toContain(businessRegistration.udyamNumber);
    expect(faqs[0].answer).toContain("Marketing For You");
    expect(faqs[0].answer.toLowerCase()).toContain("custom software");
    expect(faqs[0].answer.toLowerCase()).toContain("ai agents");
  });

  it("excludes retired marketing services from the service catalog", () => {
    const slugs = services.map((s) => s.slug);
    expect(slugs).not.toContain("meta-ads");
    expect(slugs).not.toContain("post-designs");
    expect(services.length).toBe(10);
  });

  it("includes core entity, /our-team, careers, and 2027 guides while retiring /founders and /solutions/meta-ads from sitemap", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/what-is-m4y"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/our-team"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/careers"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/founders"))).toBe(false);
    expect(urls.some((u) => u.endsWith("/solutions/meta-ads"))).toBe(false);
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
